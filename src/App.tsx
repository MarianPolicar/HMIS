import { useState, useEffect } from 'react';
import { LoginPage } from './components/auth/LoginPage';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { DoctorDashboard } from './components/dashboards/DoctorDashboard';
import { NurseDashboard } from './components/dashboards/NurseDashboard';
import { PatientDashboard } from './components/dashboards/PatientDashboard';
import { StaffDashboard } from './components/dashboards/StaffDashboard';
import { supabase } from './utils/supabase/client';
import type { User } from '@supabase/supabase-js';
import { Toaster } from './components/ui/sonner';
import { ThemeProvider } from './contexts/ThemeContext';

interface DemoUser {
  id: string;
  email: string;
  role: string;
  full_name: string;
  created_at: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [demoUser, setDemoUser] = useState<DemoUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    // Check for demo mode first
    const demoMode = localStorage.getItem('demo_mode') === 'true';
    const storedDemoUser = localStorage.getItem('demo_user');
    
    if (demoMode && storedDemoUser) {
      const parsedDemoUser = JSON.parse(storedDemoUser);
      setDemoUser(parsedDemoUser);
      setUserRole(parsedDemoUser.role);
      setIsDemoMode(true);
      setLoading(false);
    } else {
      // Check active session for real auth
      checkUser();
    }

    // Listen for demo login events
    const handleDemoLogin = (event: any) => {
      const demoUserData = event.detail;
      setDemoUser(demoUserData);
      setUserRole(demoUserData.role);
      setIsDemoMode(true);
    };

    window.addEventListener('demo-login', handleDemoLogin);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isDemoMode) {
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchUserRole(session.user.id);
        } else {
          setUserRole(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('demo-login', handleDemoLogin);
    };
  }, [isDemoMode]);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchUserRole(session.user.id);
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRole = async (userId: string) => {
    try {
      // First, try to get role from user metadata (for doctors and nurses)
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user && user.user_metadata && user.user_metadata.role) {
        console.log('✅ Role found in user_metadata:', user.user_metadata.role);
        setUserRole(user.user_metadata.role);
        
        // Log user login activity
        logLoginActivity(user);
        return;
      }

      // For this system, all users should have roles in metadata
      // The users table doesn't exist since we're using KV store
      console.warn('⚠️ No role found in user metadata. Setting to null.');
      setUserRole(null);
      
      // Still log user login activity
      if (user) {
        logLoginActivity(user);
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
      setUserRole(null);
    }
  };

  const logLoginActivity = async (user: User) => {
    try {
      const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'User';
      const userRole = user.user_metadata?.role || 'user';
      
      // Import dynamically to avoid circular dependencies
      const { logActivity } = await import('./utils/notificationService');
      await logActivity.userLogin(user.id, userName, userRole);
    } catch (error) {
      console.error('Error logging login activity:', error);
    }
  };

  const handleLogout = async () => {
    if (isDemoMode) {
      // Clear demo mode
      localStorage.removeItem('demo_mode');
      localStorage.removeItem('demo_user');
      setDemoUser(null);
      setIsDemoMode(false);
    } else {
      // Clear real auth
      await supabase.auth.signOut();
      setUser(null);
    }
    setUserRole(null);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <div className="text-center">
            <div className="size-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading Hospital Management System...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  // If not logged in, show login page
  if (!user && !demoUser) {
    return (
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>
    );
  }

  // Render dashboard based on role
  switch (userRole) {
    case 'admin':
      return (
        <ThemeProvider>
          <AdminDashboard user={user || demoUser} onLogout={handleLogout} />
          <Toaster />
        </ThemeProvider>
      );
    case 'doctor':
      return (
        <ThemeProvider>
          <DoctorDashboard user={user || demoUser} onLogout={handleLogout} />
          <Toaster />
        </ThemeProvider>
      );
    case 'nurse':
      return (
        <ThemeProvider>
          <NurseDashboard user={user || demoUser} onLogout={handleLogout} />
          <Toaster />
        </ThemeProvider>
      );
    case 'patient':
      return (
        <ThemeProvider>
          <PatientDashboard user={user || demoUser} onLogout={handleLogout} />
          <Toaster />
        </ThemeProvider>
      );
    case 'staff':
      return (
        <ThemeProvider>
          <StaffDashboard user={user || demoUser} onLogout={handleLogout} />
          <Toaster />
        </ThemeProvider>
      );
    default:
      return (
        <ThemeProvider>
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">No role assigned. Please contact administrator.</p>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Logout
              </button>
            </div>
          </div>
        </ThemeProvider>
      );
  }
}