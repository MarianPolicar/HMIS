import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Hospital, User, Lock, Mail, AlertCircle, UserPlus, Shield, Activity, FileText, Clock } from 'lucide-react';
import { supabase } from '../../utils/supabase/client';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [adminCreating, setAdminCreating] = useState(false);

  // Create default admin account on component mount
  useEffect(() => {
    const createDefaultAdmin = async () => {
      try {
        setAdminCreating(true);
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7b5040f6/admin/create`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({
              email: 'admin@hospital.com',
              password: 'admin123',
              name: 'Hospital Administrator',
            }),
          }
        );

        const data = await response.json();
        
        if (data.success) {
          console.log('✅ Default admin account ready');
          setSuccess('Default admin account ready: admin@hospital.com / admin123');
        } else {
          // If error is about user already existing, that's fine
          if (data.error?.includes('already') || data.error?.includes('exists')) {
            console.log('ℹ️ Admin account already exists');
          } else {
            console.warn('⚠️ Could not create default admin:', data.error);
          }
        }
      } catch (err) {
        console.warn('⚠️ Error creating default admin account:', err);
      } finally {
        setAdminCreating(false);
      }
    };

    createDefaultAdmin();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      console.log('Login successful:', data);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) throw signUpError;

      setSuccess('Account created! Please check your email to verify your account.');
      setEmail('');
      setPassword('');
      setFullName('');
    } catch (err: any) {
      setError(err.message || 'Signup failed. Please try again.');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: string) => {
    setLoading(true);
    setError('');

    try {
      // For demo mode, use localStorage to simulate authentication
      const demoUser = {
        id: `demo-${role}-${Date.now()}`,
        email: `${role}@hospital.com`,
        role: role,
        full_name: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
        created_at: new Date().toISOString(),
      };

      // Store demo user in localStorage
      localStorage.setItem('demo_user', JSON.stringify(demoUser));
      localStorage.setItem('demo_mode', 'true');

      // Dispatch custom event to notify App component
      window.dispatchEvent(new CustomEvent('demo-login', { detail: demoUser }));

      console.log('Demo login successful:', demoUser);
    } catch (err: any) {
      setError(`Demo login failed: ${err.message}`);
      console.error('Demo login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10 dark:opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Animated Background Shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 size-72 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 size-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-6xl relative z-10 grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="text-white space-y-8 hidden md:block">
          {/* Logo and Title */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="size-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-2xl">
                <Hospital className="size-10 text-white" />
              </div>
              <div>
                <h1 className="text-5xl tracking-tight">MediCare Plus</h1>
                <p className="text-blue-100 text-lg mt-1">Hospital Management System</p>
              </div>
            </div>
            <p className="text-blue-50/90 text-base max-w-md">
              Streamline your healthcare operations with our comprehensive hospital management solution
            </p>
          </div>

          {/* Features */}
          <div className="space-y-5">
            <div className="flex items-start gap-4 group">
              <div className="size-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/20 transition-colors duration-300 shadow-lg">
                <Shield className="size-6" />
              </div>
              <div>
                <h3 className="text-xl mb-1.5">Secure & Compliant</h3>
                <p className="text-blue-100 text-sm leading-relaxed">Enterprise-grade security with role-based access control and encrypted data storage</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="size-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/20 transition-colors duration-300 shadow-lg">
                <Activity className="size-6" />
              </div>
              <div>
                <h3 className="text-xl mb-1.5">Real-Time Updates</h3>
                <p className="text-blue-100 text-sm leading-relaxed">Instant notifications and live data synchronization across all departments</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="size-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/20 transition-colors duration-300 shadow-lg">
                <FileText className="size-6" />
              </div>
              <div>
                <h3 className="text-xl mb-1.5">Comprehensive EMR</h3>
                <p className="text-blue-100 text-sm leading-relaxed">Complete electronic medical records with integrated pharmacy, lab, and billing</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="size-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/20 transition-colors duration-300 shadow-lg">
                <Clock className="size-6" />
              </div>
              <div>
                <h3 className="text-xl mb-1.5">24/7 Accessibility</h3>
                <p className="text-blue-100 text-sm leading-relaxed">Access patient records, schedules, and reports anytime, anywhere</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <Card className="shadow-2xl border-0 overflow-hidden">
          <CardHeader className="space-y-1 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 pb-8">
            <div className="flex items-center gap-3 md:hidden mb-4">
              <div className="size-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Hospital className="size-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl">MediCare Plus</h2>
                <p className="text-sm text-muted-foreground">Hospital Management</p>
              </div>
            </div>
            <CardTitle className="text-3xl text-gray-900 dark:text-gray-100">Welcome Back</CardTitle>
            <CardDescription className="text-base">Sign in to access the Hospital Management System</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  {adminCreating && (
                    <Alert className="bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-900/20 dark:text-blue-100 dark:border-blue-800">
                      <AlertDescription>Setting up admin account...</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="bg-green-50 text-green-900 border-green-200 dark:bg-green-900/20 dark:text-green-100 dark:border-green-800">
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {!adminCreating && !success && !error && (
                    <Alert className="bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-900/20 dark:text-blue-100 dark:border-blue-800">
                      <AlertDescription>
                        <strong>Quick Start:</strong> Use demo accounts below or login with: <br />
                        <span className="font-mono text-sm">admin@hospital.com</span> / <span className="font-mono text-sm">admin123</span>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>

                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Or try demo accounts</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin('admin')}
                      disabled={loading}
                      className="hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                      Admin Demo
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin('doctor')}
                      disabled={loading}
                      className="hover:bg-purple-50 dark:hover:bg-purple-900/20"
                    >
                      Doctor Demo
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin('nurse')}
                      disabled={loading}
                      className="hover:bg-green-50 dark:hover:bg-green-900/20"
                    >
                      Nurse Demo
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin('patient')}
                      disabled={loading}
                      className="hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                    >
                      Patient Demo
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="bg-green-50 text-green-900 border-green-200 dark:bg-green-900/20 dark:text-green-100 dark:border-green-800">
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <div className="relative">
                      <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                        required
                        minLength={6}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" disabled={loading}>
                    {loading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}