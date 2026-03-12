import { useState, useEffect, forwardRef } from 'react';
import { Bell, Check, Clock, CheckCircle, Info, Loader2, Pill, FileText, UserPlus, Activity, FlaskConical, CreditCard, Stethoscope, ClipboardList } from 'lucide-react';
import { Button } from './button';
import { Badge } from './badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './popover';
import { notificationService, type ActivityLog } from '../../utils/notificationService';
import { supabase } from '../../utils/supabase/client';
import { toast } from 'sonner';

interface NotificationsProps {
  userId: string;
  userRole?: string;
}

export function Notifications({ userId, userRole }: NotificationsProps) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      loadActivities();
      setupRealtimeSubscription();
    }
  }, [userId, userRole]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      console.log('Loading activities for user:', userId, 'role:', userRole);
      const userActivities = await notificationService.getUserActivities(userId, userRole);
      console.log('Loaded activities:', userActivities.length);
      setActivities(userActivities.slice(0, 50)); // Limit to 50 most recent
      const unread = userActivities.filter(a => !a.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('activity-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.activity:%'
      }, () => {
        console.log('Activity change detected, reloading...');
        loadActivities();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleMarkAsRead = async (activityId: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await notificationService.markAsRead(activityId);
      toast.success('Marked as read');
      loadActivities();
    } catch (error) {
      console.error('Error marking activity as read:', error);
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await notificationService.markAllAsRead(userId);
      toast.success('All notifications marked as read');
      loadActivities();
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'patient_registered':
        return <UserPlus className="size-4 text-green-500 dark:text-green-400" />;
      case 'doctor_added':
      case 'nurse_added':
        return <Stethoscope className="size-4 text-purple-500 dark:text-purple-400" />;
      case 'appointment_created':
      case 'appointment_updated':
        return <Clock className="size-4 text-blue-500 dark:text-blue-400" />;
      case 'appointment_cancelled':
        return <Clock className="size-4 text-red-500 dark:text-red-400" />;
      case 'prescription_created':
        return <Pill className="size-4 text-indigo-500 dark:text-indigo-400" />;
      case 'medication_administered':
        return <Pill className="size-4 text-green-500 dark:text-green-400" />;
      case 'vital_signs_recorded':
        return <Activity className="size-4 text-pink-500 dark:text-pink-400" />;
      case 'medical_record_created':
      case 'medical_record_updated':
        return <FileText className="size-4 text-blue-500 dark:text-blue-400" />;
      case 'nursing_note_added':
        return <ClipboardList className="size-4 text-teal-500 dark:text-teal-400" />;
      case 'lab_test_ordered':
        return <FlaskConical className="size-4 text-orange-500 dark:text-orange-400" />;
      case 'lab_test_completed':
        return <CheckCircle className="size-4 text-green-500 dark:text-green-400" />;
      case 'invoice_created':
        return <CreditCard className="size-4 text-yellow-600 dark:text-yellow-500" />;
      case 'invoice_paid':
        return <CheckCircle className="size-4 text-green-500 dark:text-green-400" />;
      case 'user_login':
        return <Info className="size-4 text-blue-500 dark:text-blue-400" />;
      default:
        return <Bell className="size-4 text-gray-500 dark:text-gray-400" />;
    }
  };

  const getRelativeTime = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return time.toLocaleDateString();
  };

  const handleOpenChange = (newOpen: boolean) => {
    console.log('Popover open state changing to:', newOpen);
    setOpen(newOpen);
    if (newOpen) {
      loadActivities();
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger>
        <button 
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground size-10 relative"
          onClick={() => console.log('Notification button clicked!')}
        >
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 size-5 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center font-semibold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[420px] p-0 shadow-xl border-2" sideOffset={8}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 dark:border-gray-700">
          <div>
            <h3 className="font-semibold text-base text-gray-900 dark:text-gray-100">Notifications</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="text-xs h-7 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30"
            >
              Mark all read
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="max-h-[500px] overflow-y-auto bg-white dark:bg-gray-900">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <Loader2 className="size-8 animate-spin text-blue-500 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Loading notifications...</p>
              </div>
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
              <div className="size-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                <Bell className="size-8 text-blue-500 dark:text-blue-400" />
              </div>
              <p className="font-medium text-sm mb-1 text-gray-900 dark:text-gray-100">No notifications yet</p>
              <p className="text-xs text-muted-foreground max-w-[280px]">
                Activity logs and system notifications will appear here when available
              </p>
            </div>
          ) : (
            <div className="divide-y dark:divide-gray-700">
              {activities.map((activity, index) => (
                <div
                  key={activity.id || index}
                  className={`p-4 hover:bg-accent/30 dark:hover:bg-gray-800/50 transition-all ${
                    !activity.read ? 'bg-blue-50/70 dark:bg-blue-950/30 border-l-4 border-l-blue-500 dark:border-l-blue-400' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.activityType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-snug text-gray-900 dark:text-gray-100">
                            {activity.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300 leading-snug">
                            {activity.description}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-xs text-muted-foreground">
                              {getRelativeTime(activity.timestamp)}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 capitalize border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300">
                              {activity.userRole}
                            </Badge>
                          </div>
                        </div>
                        {!activity.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 flex-shrink-0 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                            onClick={(e) => handleMarkAsRead(activity.id!, e)}
                            title="Mark as read"
                          >
                            <Check className="size-4 text-blue-600 dark:text-blue-400" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {activities.length > 0 && (
          <div className="p-3 border-t dark:border-gray-700 bg-muted/30 dark:bg-gray-800/50 text-center">
            <p className="text-xs text-muted-foreground">
              Showing {activities.length} most recent activities
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}