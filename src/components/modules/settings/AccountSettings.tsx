import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Switch } from '../../ui/switch';
import { Badge } from '../../ui/badge';
import { User, Lock, Bell, Moon, Sun, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '../../../contexts/ThemeContext';
import { supabase } from '../../../utils/supabase/client';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface AccountSettingsProps {
  user: SupabaseUser | any;
  role: string;
  onUserUpdate?: (updatedUser: SupabaseUser) => void;
}

export function AccountSettings({ user, role, onUserUpdate }: AccountSettingsProps) {
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile settings
  const [profileData, setProfileData] = useState({
    name: user.user_metadata?.name || user.user_metadata?.full_name || '',
    email: user.email || '',
    phone: user.user_metadata?.phone || '',
  });

  // Password settings
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notification settings - Load from user metadata
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: user.user_metadata?.emailNotifications ?? true,
    appointmentReminders: user.user_metadata?.appointmentReminders ?? true,
    labResultsNotifications: user.user_metadata?.labResultsNotifications ?? true,
    billingAlerts: user.user_metadata?.billingAlerts ?? true,
    systemUpdates: user.user_metadata?.systemUpdates ?? false,
  });

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      // Validate inputs
      if (!profileData.name.trim()) {
        toast.error('Name cannot be empty');
        setLoading(false);
        return;
      }

      if (!profileData.email.trim()) {
        toast.error('Email cannot be empty');
        setLoading(false);
        return;
      }

      // Update user metadata (name, phone)
      const { data: metadataUpdate, error: metadataError } = await supabase.auth.updateUser({
        data: {
          name: profileData.name,
          full_name: profileData.name,
          phone: profileData.phone,
        }
      });

      if (metadataError) {
        console.error('Error updating user metadata:', metadataError);
        toast.error('Failed to update profile information');
        setLoading(false);
        return;
      }

      // Update email if changed
      if (profileData.email !== user.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: profileData.email
        });

        if (emailError) {
          console.error('Error updating email:', emailError);
          toast.error('Profile updated, but email change failed. Please check if the email is already in use.');
          setLoading(false);
          return;
        }
        
        toast.success(
          '✓ Profile updated successfully!\n✓ Email change confirmation sent to your new email address.',
          { duration: 5000 }
        );
      } else {
        toast.success('Profile updated successfully!');
      }

      // Refresh user session to get updated data
      const { data: { user: updatedUser } } = await supabase.auth.getUser();
      if (updatedUser && onUserUpdate) {
        onUserUpdate(updatedUser);
      }
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    try {
      // Update password in Supabase Auth
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) {
        console.error('Error changing password:', error);
        toast.error(error.message || 'Failed to change password');
        setLoading(false);
        return;
      }

      toast.success('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setLoading(true);
    try {
      // Save notification preferences to user metadata
      const { data, error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          emailNotifications: notificationSettings.emailNotifications,
          appointmentReminders: notificationSettings.appointmentReminders,
          labResultsNotifications: notificationSettings.labResultsNotifications,
          billingAlerts: notificationSettings.billingAlerts,
          systemUpdates: notificationSettings.systemUpdates,
        }
      });

      if (error) {
        console.error('Error saving notification preferences:', error);
        toast.error('Failed to save notification preferences');
        setLoading(false);
        return;
      }

      toast.success('Notification preferences saved successfully!');
      
      // Refresh user session
      const { data: { user: updatedUser } } = await supabase.auth.getUser();
      if (updatedUser && onUserUpdate) {
        onUserUpdate(updatedUser);
      }
    } catch (error: any) {
      console.error('Error saving notification preferences:', error);
      toast.error(error.message || 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Account Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences and security settings</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">
                <User className="size-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="security">
                <Lock className="size-4 mr-2" />
                Security
              </TabsTrigger>
              <TabsTrigger value="notifications">
                <Bell className="size-4 mr-2" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="appearance">
                {theme === 'dark' ? <Moon className="size-4 mr-2" /> : <Sun className="size-4 mr-2" />}
                Appearance
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your personal details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">User ID</Label>
                      <p className="font-mono text-sm mt-1">{user.id || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Role</Label>
                      <div className="mt-1">
                        <Badge className="capitalize">{role}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <Button onClick={handleSaveProfile} disabled={loading} className="w-full sm:w-auto">
                    {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Save className="size-4 mr-2" />}
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>Update your account password</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Enter new password"
                    />
                    <p className="text-xs text-muted-foreground">Must be at least 8 characters long</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                    />
                  </div>

                  <Button onClick={handleChangePassword} disabled={loading} className="w-full sm:w-auto">
                    {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Lock className="size-4 mr-2" />}
                    Change Password
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Manage how you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="emailNotifications">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                    </div>
                    <Switch
                      id="emailNotifications"
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) =>
                        setNotificationSettings({ ...notificationSettings, emailNotifications: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="appointmentReminders">Appointment Reminders</Label>
                      <p className="text-sm text-muted-foreground">Get reminded about upcoming appointments</p>
                    </div>
                    <Switch
                      id="appointmentReminders"
                      checked={notificationSettings.appointmentReminders}
                      onCheckedChange={(checked) =>
                        setNotificationSettings({ ...notificationSettings, appointmentReminders: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="labResultsNotifications">Lab Results Notifications</Label>
                      <p className="text-sm text-muted-foreground">Be notified when lab results are ready</p>
                    </div>
                    <Switch
                      id="labResultsNotifications"
                      checked={notificationSettings.labResultsNotifications}
                      onCheckedChange={(checked) =>
                        setNotificationSettings({ ...notificationSettings, labResultsNotifications: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="billingAlerts">Billing Alerts</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts about billing and payments</p>
                    </div>
                    <Switch
                      id="billingAlerts"
                      checked={notificationSettings.billingAlerts}
                      onCheckedChange={(checked) =>
                        setNotificationSettings({ ...notificationSettings, billingAlerts: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="systemUpdates">System Updates</Label>
                      <p className="text-sm text-muted-foreground">Get notified about system updates and maintenance</p>
                    </div>
                    <Switch
                      id="systemUpdates"
                      checked={notificationSettings.systemUpdates}
                      onCheckedChange={(checked) =>
                        setNotificationSettings({ ...notificationSettings, systemUpdates: checked })
                      }
                    />
                  </div>

                  <Button onClick={handleSaveNotifications} disabled={loading} className="w-full sm:w-auto">
                    {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Save className="size-4 mr-2" />}
                    Save Preferences
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appearance Tab */}
            <TabsContent value="appearance" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Theme Preferences</CardTitle>
                  <CardDescription>Customize the appearance of your dashboard</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <Label>Color Theme</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Card
                        className={`cursor-pointer transition-all ${
                          theme === 'light' ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => setTheme('light')}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <Sun className="size-8 text-yellow-500" />
                            {theme === 'light' && <Badge>Active</Badge>}
                          </div>
                          <h3 className="mb-2">Light Mode</h3>
                          <p className="text-sm text-muted-foreground">
                            Bright and clean interface for daytime use
                          </p>
                        </CardContent>
                      </Card>

                      <Card
                        className={`cursor-pointer transition-all ${
                          theme === 'dark' ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => setTheme('dark')}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <Moon className="size-8 text-blue-500" />
                            {theme === 'dark' && <Badge>Active</Badge>}
                          </div>
                          <h3 className="mb-2">Dark Mode</h3>
                          <p className="text-sm text-muted-foreground">
                            Easy on the eyes for low-light environments
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      <strong>Tip:</strong> Your theme preference will be saved automatically and applied across all sessions.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}