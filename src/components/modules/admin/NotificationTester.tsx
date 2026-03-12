import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Bell, Loader2 } from 'lucide-react';
import { logActivity } from '../../../utils/notificationService';
import { toast } from 'sonner';

interface NotificationTesterProps {
  user: any;
}

export function NotificationTester({ user }: NotificationTesterProps) {
  const [creating, setCreating] = useState(false);

  const createTestNotification = async () => {
    if (!user) {
      toast.error('User not found');
      return;
    }

    try {
      setCreating(true);
      const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'Admin';
      const userRole = user.user_metadata?.role || 'admin';
      const userId = user.id;

      console.log('Creating test notification for:', { userId, userName, userRole });

      // Create a test notification
      await logActivity.patientRegistered(
        userId,
        userName,
        userRole,
        `Test Patient ${Date.now()}`
      );

      toast.success('Test notification created! Check the bell icon.');
    } catch (error) {
      console.error('Error creating test notification:', error);
      toast.error('Failed to create test notification');
    } finally {
      setCreating(false);
    }
  };

  return (
    <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-900/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="size-5 text-blue-600 dark:text-blue-400" />
          Notification System Test
        </CardTitle>
        <CardDescription>
          Test the real-time notification system by creating a sample notification
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={createTestNotification} 
          disabled={creating}
          className="w-full"
        >
          {creating ? (
            <>
              <Loader2 className="size-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Bell className="size-4 mr-2" />
              Create Test Notification
            </>
          )}
        </Button>
        <p className="text-xs text-muted-foreground mt-3">
          Click the button above to create a test notification. You'll see it appear in the notification bell icon at the top right.
        </p>
      </CardContent>
    </Card>
  );
}
