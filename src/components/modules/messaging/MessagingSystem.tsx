import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { MessageSquare, Send, Search, User, Stethoscope, Heart, Loader2, MessageCircle, Plus, X, Shield } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { supabase } from '../../../utils/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../ui/dialog';
import { ScrollArea } from '../../ui/scroll-area';
import { NewConversationDialog } from './NewConversationDialog';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  receiverId: string;
  receiverName: string;
  receiverRole: string;
  content: string;
  timestamp: string;
  read: boolean;
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: 'doctor' | 'nurse';
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}

interface MessagingSystemProps {
  user: any;
  userRole: string;
}

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7b5040f6`;

export function MessagingSystem({ user, userRole }: MessagingSystemProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userId = user?.id || user?.user_metadata?.userId || 'unknown';
  const userName = user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  // Debug logging
  useEffect(() => {
    console.log('🔍 MessagingSystem Debug Info:');
    console.log('User object:', user);
    console.log('Extracted userId:', userId);
    console.log('Extracted userName:', userName);
    console.log('User role:', userRole);
  }, []);

  useEffect(() => {
    loadConversations();
    setupRealtimeSubscription();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      loadMessages(activeConversation.id);
    }
  }, [activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const setupRealtimeSubscription = () => {
    console.log('Setting up real-time subscription for user:', userId);
    
    const channel = supabase
      .channel('kv-store-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
      }, (payload) => {
        console.log('Database change detected:', payload);
        
        // Check if this is a message-related change
        if (payload.new && typeof payload.new === 'object') {
          const record = payload.new as any;
          
          // Check if the key contains 'message:' or 'activity:'
          if (record.key && (record.key.includes('message:') || record.key.includes('activity:'))) {
            console.log('Message or notification change detected, reloading conversations...');
            loadConversations();
            
            if (activeConversation) {
              console.log('Active conversation exists, reloading messages...');
              loadMessages(activeConversation.id);
            }
          }
        }
      })
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    return () => {
      console.log('Cleaning up real-time subscription');
      supabase.removeChannel(channel);
    };
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/messages/conversations/${userId}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch conversations');

      const data = await response.json();
      if (data.success) {
        setConversations(data.data || []);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/conversation/${conversationId}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch messages');

      const data = await response.json();
      if (data.success) {
        setMessages(data.data || []);
        // Mark messages as read
        await markMessagesAsRead(conversationId);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    }
  };

  const markMessagesAsRead = async (conversationId: string) => {
    try {
      await fetch(`${API_BASE_URL}/messages/conversation/${conversationId}/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ userId }),
      });
      // Reload conversations to update unread count
      loadConversations();
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !activeConversation) return;

    try {
      setSending(true);
      
      const messageData = {
        conversationId: activeConversation.id,
        senderId: userId,
        senderName: userName,
        senderRole: userRole,
        receiverId: activeConversation.participantId,
        receiverName: activeConversation.participantName,
        receiverRole: activeConversation.participantRole,
        content: newMessage.trim(),
      };

      const response = await fetch(`${API_BASE_URL}/messages/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      if (data.success) {
        setNewMessage('');
        loadMessages(activeConversation.id);
        loadConversations();
        toast.success('Message sent!');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Messages</h1>
        <p className="text-muted-foreground">
          Communicate with doctors and nurses in real-time
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-240px)]">
        {/* Conversations List */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="size-5" />
                Conversations
              </CardTitle>
              <NewConversationDialog
                userId={userId}
                userName={userName}
                userRole={userRole}
                onConversationCreated={(newConv) => {
                  setActiveConversation(newConv);
                  loadConversations();
                }}
              />
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-8 animate-spin text-blue-500" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                <MessageCircle className="size-12 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {searchQuery ? 'Try a different search term' : 'Start a conversation with a doctor or nurse'}
                </p>
              </div>
            ) : (
              <div className="divide-y dark:divide-gray-700">
                {filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setActiveConversation(conversation)}
                    className={`w-full p-4 text-left hover:bg-accent/50 dark:hover:bg-gray-800/50 transition-colors ${
                      activeConversation?.id === conversation.id
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-l-4 border-l-blue-500'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="size-10 flex-shrink-0">
                        <AvatarFallback className={`${
                          conversation.participantRole === 'doctor'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                        }`}>
                          {getInitials(conversation.participantName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-medium text-sm truncate text-gray-900 dark:text-gray-100">
                            {conversation.participantName}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <Badge variant="destructive" className="text-xs px-1.5 py-0 h-5">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mb-1">
                          {conversation.participantRole === 'doctor' ? (
                            <Stethoscope className="size-3 text-purple-500 dark:text-purple-400" />
                          ) : (
                            <Heart className="size-3 text-green-500 dark:text-green-400" />
                          )}
                          <span className="text-xs text-muted-foreground capitalize">
                            {conversation.participantRole}
                          </span>
                        </div>
                        {conversation.lastMessage && (
                          <p className="text-xs text-muted-foreground truncate">
                            {conversation.lastMessage}
                          </p>
                        )}
                        {conversation.lastMessageTime && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTime(conversation.lastMessageTime)}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Messages Area */}
        <Card className="lg:col-span-2 flex flex-col">
          {activeConversation ? (
            <>
              {/* Header */}
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarFallback className={`${
                      activeConversation.participantRole === 'doctor'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    }`}>
                      {getInitials(activeConversation.participantName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {activeConversation.participantName}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      {activeConversation.participantRole === 'doctor' ? (
                        <Stethoscope className="size-3 text-purple-500 dark:text-purple-400" />
                      ) : (
                        <Heart className="size-3 text-green-500 dark:text-green-400" />
                      )}
                      <span className="text-sm text-muted-foreground capitalize">
                        {activeConversation.participantRole}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-gray-900/50">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <MessageCircle className="size-16 text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">No messages yet</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Start the conversation by sending a message
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isCurrentUser = message.senderId === userId;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-start gap-2 max-w-[70%] ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}>
                          <Avatar className="size-8 flex-shrink-0">
                            <AvatarFallback className={`text-xs ${
                              isCurrentUser
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                : message.senderRole === 'doctor'
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                                : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            }`}>
                              {getInitials(message.senderName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                            <div
                              className={`rounded-2xl px-4 py-2 ${
                                isCurrentUser
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
                              }`}
                            >
                              <p className="text-sm break-words">{message.content}</p>
                            </div>
                            <span className="text-xs text-muted-foreground mt-1 px-1">
                              {formatTime(message.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </CardContent>

              {/* Input */}
              <div className="border-t p-4 bg-white dark:bg-gray-900">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={sending}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {sending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="size-20 text-muted-foreground mb-4" />
              <h3 className="text-xl mb-2 text-gray-900 dark:text-gray-100">Select a conversation</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Choose a conversation from the list to start messaging with doctors and nurses
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}