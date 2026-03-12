import { useState, useEffect } from 'react';
import { DashboardLayout } from '../layout/DashboardLayout';
import { PatientCare } from '../modules/nurse/PatientCare';
import { VitalsMonitoring } from '../modules/nurse/VitalsMonitoring';
import { MedicationAdmin } from '../modules/nurse/MedicationAdmin';
import { NursingNotes } from '../modules/nurse/NursingNotes';
import { ShiftSchedule } from '../modules/nurse/ShiftSchedule';
import { AccountSettings } from '../modules/settings/AccountSettings';
import { MessagingSystem } from '../modules/messaging/MessagingSystem';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { LayoutDashboard, Users, Activity, Pill, FileText, Calendar, Clock, CheckCircle, AlertCircle, Settings, Loader2, MessageSquare } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { patientAPI, vitalAPI, medicationAdminAPI, nursingNoteAPI } from '../../utils/api';
import { supabase } from '../../utils/supabase/client';
import { toast } from 'sonner';

interface NurseDashboardProps {
  user: User;
  onLogout: () => void;
}

export function NurseDashboard({ user: initialUser, onLogout }: NurseDashboardProps) {
  const [activeView, setActiveView] = useState('overview');
  const [user, setUser] = useState(initialUser);

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'overview' },
    { name: 'Patient Care', icon: Users, path: 'patients' },
    { name: 'Vitals Monitoring', icon: Activity, path: 'vitals' },
    { name: 'Medication Admin', icon: Pill, path: 'medication' },
    { name: 'Nursing Notes', icon: FileText, path: 'notes' },
    { name: 'Shift Schedule', icon: Calendar, path: 'schedule' },
    { name: 'Settings', icon: Settings, path: 'settings' },
    { name: 'Messaging', icon: MessageSquare, path: 'messaging' },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return <NurseOverview onNavigate={setActiveView} />;
      case 'patients':
        return <PatientCare />;
      case 'vitals':
        return <VitalsMonitoring />;
      case 'medication':
        return <MedicationAdmin />;
      case 'notes':
        return <NursingNotes />;
      case 'schedule':
        return <ShiftSchedule />;
      case 'settings':
        return <AccountSettings user={user} role="nurse" onUserUpdate={setUser} />;
      case 'messaging':
        return <MessagingSystem user={user} userRole="nurse" />;
      default:
        return <NurseOverview onNavigate={setActiveView} />;
    }
  };

  return (
    <DashboardLayout
      user={user}
      role="nurse"
      navigation={navigation}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}

interface NurseOverviewProps {
  onNavigate: (view: string) => void;
}

function NurseOverview({ onNavigate }: NurseOverviewProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: 0,
    admittedPatients: 0,
    todayVitals: 0,
    todayMedications: 0,
    pendingNotes: 0,
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
    setupRealtimeSubscription();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [patientsRes, vitalsRes, medicationsRes, notesRes] = await Promise.all([
        patientAPI.getAll(),
        vitalAPI.getAll(),
        medicationAdminAPI.getAll(),
        nursingNoteAPI.getAll(),
      ]);

      const patients = patientsRes.success ? patientsRes.data : [];
      const vitals = vitalsRes.success ? vitalsRes.data : [];
      const medications = medicationsRes.success ? medicationsRes.data : [];
      const notes = notesRes.success ? notesRes.data : [];

      const today = new Date().toLocaleDateString();
      
      setStats({
        totalPatients: patients.length,
        admittedPatients: patients.filter((p: any) => p.admissionStatus === 'Admitted').length,
        todayVitals: vitals.filter((v: any) => v.recordDate === today).length,
        todayMedications: medications.filter((m: any) => m.administeredDate === today).length,
        pendingNotes: notes.filter((n: any) => n.status === 'Draft').length,
      });

      // Build recent activities
      const activities: any[] = [];
      
      // Recent medications
      medications.slice(0, 3).forEach((med: any) => {
        activities.push({
          type: 'medication',
          patient: med.patientName,
          action: `Administered ${med.medicationName} (${med.dosage})`,
          time: med.administeredTime || 'Recently',
          priority: 'normal',
          icon: Pill,
        });
      });

      // Recent vitals
      vitals.slice(0, 2).forEach((vital: any) => {
        activities.push({
          type: 'vital',
          patient: vital.patientName,
          action: `Vitals recorded - BP: ${vital.bloodPressure}, Temp: ${vital.temperature}°F`,
          time: vital.recordTime || 'Recently',
          priority: 'normal',
          icon: Activity,
        });
      });

      setRecentActivities(activities.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('nurse-dashboard')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
      }, () => {
        loadDashboardData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const currentHour = new Date().getHours();
  let shiftName = 'Day Shift';
  if (currentHour >= 16) shiftName = 'Evening Shift';
  if (currentHour < 8) shiftName = 'Night Shift';

  const quickStats = [
    { title: 'Total Patients', value: stats.totalPatients.toString(), icon: Users, color: 'blue' },
    { title: 'Admitted Patients', value: stats.admittedPatients.toString(), icon: Users, color: 'green' },
    { title: 'Today\'s Medications', value: stats.todayMedications.toString(), icon: Pill, color: 'orange' },
    { title: 'Pending Notes', value: stats.pendingNotes.toString(), icon: FileText, color: 'purple' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Nurse Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Current shift: <span className="font-semibold">{shiftName}</span>
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, idx) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
            green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
            orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
            purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
          };
          return (
            <Card key={idx}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl">{stat.value}</p>
                  </div>
                  <div className={`size-10 rounded-full flex items-center justify-center ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                    <Icon className="size-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-5" />
              Recent Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivities.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Activity className="size-8 mx-auto mb-2 opacity-50" />
                <p>No recent activities</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((activity, idx) => {
                  const Icon = activity.icon;
                  return (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-muted dark:bg-muted/50 rounded-lg">
                      <Icon className="size-5 flex-shrink-0 mt-0.5 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{activity.patient}</span> - {activity.action}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="size-5" />
              Today's Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Pill className="size-5 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium">Medications</span>
                </div>
                <p className="text-2xl text-blue-600 dark:text-blue-400">{stats.todayMedications}</p>
                <p className="text-xs text-muted-foreground mt-1">Administered today</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="size-5 text-green-600 dark:text-green-400" />
                  <span className="font-medium">Vitals</span>
                </div>
                <p className="text-2xl text-green-600 dark:text-green-400">{stats.todayVitals}</p>
                <p className="text-xs text-muted-foreground mt-1">Recorded today</p>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="size-5 text-purple-600 dark:text-purple-400" />
                  <span className="font-medium">Nursing Notes</span>
                </div>
                <p className="text-2xl text-purple-600 dark:text-purple-400">{stats.pendingNotes}</p>
                <p className="text-xs text-muted-foreground mt-1">Pending completion</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Shift Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="size-5" />
            Current Shift Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Shift Type</p>
              <p className="font-semibold">{shiftName}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {currentHour < 8 ? '11:00 PM - 7:00 AM' : 
                 currentHour < 16 ? '7:00 AM - 3:00 PM' : 
                 '3:00 PM - 11:00 PM'}
              </p>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Patients Assigned</p>
              <p className="font-semibold">{stats.admittedPatients} Admitted</p>
              <p className="text-xs text-muted-foreground mt-1">{stats.totalPatients} total in system</p>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Tasks Today</p>
              <p className="font-semibold">{stats.todayMedications + stats.todayVitals}</p>
              <p className="text-xs text-muted-foreground mt-1">Medications & Vitals</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-auto py-6 flex flex-col items-center gap-2"
              onClick={() => onNavigate('vitals')}
            >
              <div className="size-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Activity className="size-6 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-sm font-medium">Record Vitals</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-auto py-6 flex flex-col items-center gap-2"
              onClick={() => onNavigate('medication')}
            >
              <div className="size-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Pill className="size-6 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-sm font-medium">Give Medication</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-auto py-6 flex flex-col items-center gap-2"
              onClick={() => onNavigate('notes')}
            >
              <div className="size-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <FileText className="size-6 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-sm font-medium">Add Note</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-auto py-6 flex flex-col items-center gap-2"
              onClick={() => onNavigate('patients')}
            >
              <div className="size-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Users className="size-6 text-orange-600 dark:text-orange-400" />
              </div>
              <span className="text-sm font-medium">View Patients</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}