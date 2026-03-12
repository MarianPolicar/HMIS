import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import {
  Users,
  UserCheck,
  Bed,
  Activity,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Pill,
  FlaskConical,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { statisticsAPI, patientAPI, medicationAPI, invoiceAPI, labTestAPI } from '../../../utils/api';
import { toast } from 'sonner';
import { NotificationTester } from './NotificationTester';

export function AdminOverview({ user }: { user?: any }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: 0,
    admittedPatients: 0,
    todayAppointments: 0,
    totalRevenue: 0,
    lowStockMedications: 0,
    pendingLabTests: 0,
    criticalPatients: 0,
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [lowStockAlerts, setLowStockAlerts] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [statsResponse, patientsResponse, medsResponse, invoicesResponse, testsResponse] = await Promise.all([
        statisticsAPI.getDashboard(),
        patientAPI.getAll(),
        medicationAPI.getAll(),
        invoiceAPI.getAll(),
        labTestAPI.getAll(),
      ]);

      // Set statistics
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      // Build recent activity from real data
      const activities = [];
      
      // Add recent patients
      if (patientsResponse.success && patientsResponse.data) {
        const recentPatients = patientsResponse.data.slice(-3);
        recentPatients.forEach((patient: any) => {
          activities.push({
            patient: patient.name,
            action: patient.admissionStatus === 'Admitted' ? 'Admitted to hospital' : 'Registered as new patient',
            time: getTimeAgo(patient.createdAt),
            priority: patient.status === 'Critical' ? 'high' : 'normal',
          });
        });
      }

      // Add recent lab tests
      if (testsResponse.success && testsResponse.data) {
        const recentTests = testsResponse.data.slice(-2);
        recentTests.forEach((test: any) => {
          activities.push({
            patient: test.patientName,
            action: `Lab test ${test.status === 'Completed' ? 'completed' : 'requested'}: ${test.testType}`,
            time: getTimeAgo(test.createdAt),
            priority: test.priority === 'Critical' ? 'high' : 'normal',
          });
        });
      }

      // Sort by most recent
      activities.sort((a, b) => {
        const timeA = parseTimeAgo(a.time);
        const timeB = parseTimeAgo(b.time);
        return timeA - timeB;
      });

      setRecentActivity(activities.slice(0, 5));

      // Find low stock medications
      if (medsResponse.success && medsResponse.data) {
        const lowStock = medsResponse.data.filter((med: any) => 
          med.status === 'Low Stock' || med.status === 'Critical'
        );
        setLowStockAlerts(lowStock);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return 'Just now';
    
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) > 1 ? 's' : ''} ago`;
    return `${Math.floor(seconds / 86400)} day${Math.floor(seconds / 86400) > 1 ? 's' : ''} ago`;
  };

  const parseTimeAgo = (timeStr: string) => {
    if (timeStr === 'Just now') return 0;
    const match = timeStr.match(/(\d+)\s+(min|hour|day)/);
    if (!match) return 0;
    const value = parseInt(match[1]);
    const unit = match[2];
    if (unit === 'min') return value;
    if (unit === 'hour') return value * 60;
    if (unit === 'day') return value * 60 * 24;
    return 0;
  };

  const formatCurrency = (amount: number) => {
    // Handle undefined, null, or NaN values
    if (amount === undefined || amount === null || isNaN(amount)) {
      return '$0';
    }
    
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
  };

  const dashboardStats = [
    {
      title: 'Total Patients',
      value: stats.totalPatients.toString(),
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Admitted Patients',
      value: stats.admittedPatients.toString(),
      icon: Bed,
      color: 'green',
    },
    {
      title: 'Today\'s Appointments',
      value: stats.todayAppointments.toString(),
      icon: Calendar,
      color: 'purple',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'orange',
    },
  ];

  const quickStats = [
    {
      title: 'Pending Lab Tests',
      value: stats.pendingLabTests,
      icon: FlaskConical,
      color: 'orange',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockMedications || lowStockAlerts.length,
      icon: Pill,
      color: 'red',
    },
    {
      title: 'Critical Patients',
      value: stats.criticalPatients,
      icon: Activity,
      color: 'red',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening in your hospital today.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, idx) => {
          const Icon = stat.icon;
          
          return (
            <Card key={idx}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm">{stat.title}</CardTitle>
                <div className={`size-10 rounded-full bg-${stat.color}-100 flex items-center justify-center`}>
                  <Icon className={`size-5 text-${stat.color}-600`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl mb-1">{stat.value}</div>
                <div className="text-xs text-muted-foreground">
                  Real-time data
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>Real-time patient updates</CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="size-8 mx-auto mb-2 opacity-50" />
                <p>No recent activity</p>
                <p className="text-sm">Activity will appear here as you use the system</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, idx) => (
                  <div key={idx} className="flex items-start justify-between border-b last:border-0 pb-3 last:pb-0">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{activity.patient}</span>
                        {activity.priority === 'high' && (
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{activity.action}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5" />
              Quick Statistics
            </CardTitle>
            <CardDescription>Current system metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {quickStats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`size-10 rounded-full bg-${stat.color}-100 flex items-center justify-center`}>
                        <Icon className={`size-5 text-${stat.color}-600`} />
                      </div>
                      <span className="font-medium">{stat.title}</span>
                    </div>
                    <span className="text-2xl font-bold">{stat.value}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="size-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="size-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-sm">Register New Patient</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="size-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <UserCheck className="size-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-sm">Schedule Appointment</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="size-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Pill className="size-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-sm">Pharmacy Stock</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="size-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <FlaskConical className="size-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-sm">Lab Results</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(lowStockAlerts.length > 0 || stats.criticalPatients > 0) && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertCircle className="size-5" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockAlerts.length > 0 && (
                <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <AlertCircle className="size-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-red-900">Low Stock Alert - Pharmacy</div>
                    <div className="text-sm text-red-700">
                      {lowStockAlerts.length} medication{lowStockAlerts.length !== 1 ? 's' : ''} below minimum stock level
                    </div>
                    <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {lowStockAlerts.slice(0, 3).map(m => m.name).join(', ')}
                      {lowStockAlerts.length > 3 && ` and ${lowStockAlerts.length - 3} more`}
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              )}
              
              {stats.criticalPatients > 0 && (
                <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                  <AlertCircle className="size-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-orange-900">Critical Patients Alert</div>
                    <div className="text-sm text-orange-700">
                      {stats.criticalPatients} patient{stats.criticalPatients !== 1 ? 's' : ''} in critical condition
                    </div>
                  </div>
                  <Button size="sm" variant="outline">View</Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State for No Alerts */}
      {lowStockAlerts.length === 0 && stats.criticalPatients === 0 && (
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-green-700">
              <UserCheck className="size-5" />
              <div>
                <div className="font-medium">All Systems Normal</div>
                <div className="text-sm text-muted-foreground">No critical alerts at this time</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notification Tester - For Testing Real-Time Notifications */}
      {user && <NotificationTester user={user} />}
    </div>
  );
}