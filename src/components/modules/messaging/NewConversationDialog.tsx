import { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Plus, Search, Loader2, Stethoscope, Heart, Shield, UserCog } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';

interface Doctor {
  id: string;
  name: string;
  specialization?: string;
  department?: string;
}

interface Nurse {
  id: string;
  name: string;
  department?: string;
}

interface Admin {
  id: string;
  name: string;
  email: string;
}

interface NewConversationDialogProps {
  userId: string;
  userName: string;
  userRole: 'admin' | 'doctor' | 'nurse';
  onConversationCreated: (conversation: any) => void;
}

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7b5040f6`;

export function NewConversationDialog({ userId, userName, userRole, onConversationCreated }: NewConversationDialogProps) {
  const [open, setOpen] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState<string>('doctors');

  useEffect(() => {
    if (open) {
      loadContacts();
    }
  }, [open]);

  const loadContacts = async () => {
    try {
      setLoading(true);
      
      const requests = [];
      
      // Load doctors (if user is not a doctor, or if they want to message other doctors)
      if (userRole !== 'doctor' || userRole === 'doctor') {
        requests.push(
          fetch(`${API_BASE_URL}/doctors`, {
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          })
        );
      }
      
      // Load nurses (for admin and doctors)
      if (userRole === 'admin' || userRole === 'doctor') {
        requests.push(
          fetch(`${API_BASE_URL}/nurses`, {
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          })
        );
      }
      
      // Load admin (for doctors and nurses)
      if (userRole === 'doctor' || userRole === 'nurse') {
        requests.push(
          fetch(`${API_BASE_URL}/admins`, {
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          })
        );
      }

      const responses = await Promise.all(requests);
      const dataPromises = responses.map(r => r.json());
      const results = await Promise.all(dataPromises);

      let resultIndex = 0;
      
      if (userRole !== 'doctor' || userRole === 'doctor') {
        const doctorsData = results[resultIndex++];
        if (doctorsData.success) {
          // Filter out current user if they are a doctor
          const filteredDoctors = (doctorsData.data || []).filter((d: Doctor) => d.id !== userId);
          setDoctors(filteredDoctors);
        }
      }
      
      if (userRole === 'admin' || userRole === 'doctor') {
        const nursesData = results[resultIndex++];
        if (nursesData.success) {
          // Filter out current user if they are a nurse (shouldn't happen but just in case)
          const filteredNurses = (nursesData.data || []).filter((n: Nurse) => n.id !== userId);
          setNurses(filteredNurses);
        }
      }
      
      if (userRole === 'doctor' || userRole === 'nurse') {
        const adminsData = results[resultIndex++];
        if (adminsData.success) {
          setAdmins(adminsData.data || []);
        }
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleStartConversation = async (person: any, role: 'admin' | 'doctor' | 'nurse') => {
    try {
      // Use the Supabase Auth user ID (authUserId) instead of the doctor/nurse ID
      const personId = person.authUserId || person.id;
      
      console.log('🆕 Creating conversation with:', {
        personId,
        personName: person.name,
        personRole: role,
        currentUserId: userId
      });
      
      // Generate conversation ID (consistent regardless of who initiates)
      const sortedIds = [userId, personId].sort();
      const conversationId = `conv-${sortedIds[0]}-${sortedIds[1]}`;

      // Create conversation object
      const conversation = {
        id: conversationId,
        participantId: personId,
        participantName: person.name,
        participantRole: role,
        unreadCount: 0,
      };

      onConversationCreated(conversation);
      setOpen(false);
      toast.success(`Started conversation with ${person.name}`);
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast.error('Failed to start conversation');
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

  const filteredDoctors = doctors.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNurses = nurses.filter(nurse =>
    nurse.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Determine which tabs to show based on user role
  const showDoctorsTab = userRole === 'admin' || userRole === 'doctor' || userRole === 'nurse';
  const showNursesTab = userRole === 'admin' || userRole === 'doctor';
  const showAdminTab = userRole === 'doctor' || userRole === 'nurse';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
          <Plus className="size-4 mr-2" />
          New Chat
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Start New Conversation</DialogTitle>
          <DialogDescription>
            Select someone to start messaging
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${[showDoctorsTab, showNursesTab, showAdminTab].filter(Boolean).length}, 1fr)` }}>
              {showDoctorsTab && (
                <TabsTrigger value="doctors">
                  <Stethoscope className="size-4 mr-2" />
                  Doctors ({doctors.length})
                </TabsTrigger>
              )}
              {showNursesTab && (
                <TabsTrigger value="nurses">
                  <Heart className="size-4 mr-2" />
                  Nurses ({nurses.length})
                </TabsTrigger>
              )}
              {showAdminTab && (
                <TabsTrigger value="admin">
                  <Shield className="size-4 mr-2" />
                  Admin
                </TabsTrigger>
              )}
            </TabsList>

            {/* Doctors Tab */}
            {showDoctorsTab && (
              <TabsContent value="doctors">
                <ScrollArea className="h-[400px] pr-4">
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="size-8 animate-spin text-blue-500" />
                    </div>
                  ) : filteredDoctors.length === 0 ? (
                    <div className="text-center py-12 text-sm text-muted-foreground">
                      {searchQuery ? 'No doctors found' : 'No doctors available'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredDoctors.map((doctor) => (
                        <button
                          key={doctor.id}
                          onClick={() => handleStartConversation(doctor, 'doctor')}
                          className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-accent dark:hover:bg-gray-800 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarFallback className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                {getInitials(doctor.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                Dr. {doctor.name}
                              </p>
                              {doctor.specialization && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {doctor.specialization}
                                </p>
                              )}
                              {doctor.department && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {doctor.department}
                                </p>
                              )}
                            </div>
                            <Stethoscope className="size-4 text-purple-500 dark:text-purple-400 flex-shrink-0" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            )}

            {/* Nurses Tab */}
            {showNursesTab && (
              <TabsContent value="nurses">
                <ScrollArea className="h-[400px] pr-4">
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="size-8 animate-spin text-blue-500" />
                    </div>
                  ) : filteredNurses.length === 0 ? (
                    <div className="text-center py-12 text-sm text-muted-foreground">
                      {searchQuery ? 'No nurses found' : 'No nurses available'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredNurses.map((nurse) => (
                        <button
                          key={nurse.id}
                          onClick={() => handleStartConversation(nurse, 'nurse')}
                          className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-accent dark:hover:bg-gray-800 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarFallback className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                {getInitials(nurse.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                {nurse.name}
                              </p>
                              {nurse.department && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {nurse.department}
                                </p>
                              )}
                            </div>
                            <Heart className="size-4 text-green-500 dark:text-green-400 flex-shrink-0" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            )}

            {/* Admin Tab */}
            {showAdminTab && (
              <TabsContent value="admin">
                <ScrollArea className="h-[400px] pr-4">
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="size-8 animate-spin text-blue-500" />
                    </div>
                  ) : filteredAdmins.length === 0 ? (
                    <div className="text-center py-12 text-sm text-muted-foreground">
                      {searchQuery ? 'No admin found' : 'No admin available'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredAdmins.map((admin) => (
                        <button
                          key={admin.id}
                          onClick={() => handleStartConversation(admin, 'admin')}
                          className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-accent dark:hover:bg-gray-800 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarFallback className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                {getInitials(admin.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                {admin.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                Administrator
                              </p>
                              {admin.email && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {admin.email}
                                </p>
                              )}
                            </div>
                            <Shield className="size-4 text-blue-500 dark:text-blue-400 flex-shrink-0" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}