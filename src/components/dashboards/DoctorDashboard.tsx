import { useState, useEffect } from 'react';
import { DashboardLayout } from '../layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LayoutDashboard, Users, Calendar, FileText, Pill, FlaskConical, Settings, MessageSquare } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { MyPatients } from '../modules/doctor/MyPatients';
import { DoctorAppointments } from '../modules/doctor/DoctorAppointments';
import { MedicalRecords } from '../modules/doctor/MedicalRecords';
import { Prescriptions } from '../modules/doctor/Prescriptions';
import { LabResults } from '../modules/doctor/LabResults';
import { AccountSettings } from '../modules/settings/AccountSettings';
import { MessagingSystem } from '../modules/messaging/MessagingSystem';
import { patientAPI, appointmentAPI, emrAPI, labTestAPI } from '../../utils/api';
import { Loader2 } from 'lucide-react';

interface DoctorDashboardProps {
  user: User | any;
  onLogout: () => void;
}

export function DoctorDashboard({ user: initialUser, onLogout }: DoctorDashboardProps) {
  const [activeView, setActiveView] = useState('overview');
  const [user, setUser] = useState(initialUser);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedToday: 0,
  });

  // Get doctor info from user metadata
  const doctorId = user?.user_metadata?.doctorId || 'D0001';
  const doctorName = user?.user_metadata?.name || user?.email || 'Doctor';

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const [patientsRes, appointmentsRes] = await Promise.all([
        patientAPI.getAll(),
        appointmentAPI.getAll(),
      ]);

      const patients = patientsRes.success ? patientsRes.data || [] : [];
      const appointments = appointmentsRes.success ? appointmentsRes.data || [] : [];

      // Filter appointments for this doctor
      const doctorAppointments = appointments.filter(
        (apt: any) => apt.doctor === doctorName || apt.doctorId === doctorId
      );

      const today = new Date();
      const todayAppointments = doctorAppointments.filter((apt: any) => {
        const aptDate = new Date(apt.date);
        return aptDate.toDateString() === today.toDateString();
      });

      const pendingAppointments = doctorAppointments.filter(
        (apt: any) => apt.status === 'Scheduled'
      );

      const completedToday = todayAppointments.filter(
        (apt: any) => apt.status === 'Completed'
      );

      setStats({
        totalPatients: patients.length,
        todayAppointments: todayAppointments.length,
        pendingAppointments: pendingAppointments.length,
        completedToday: completedToday.length,
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'overview' },
    { name: 'My Patients', icon: Users, path: 'patients' },
    { name: 'Appointments', icon: Calendar, path: 'appointments' },
    { name: 'Medical Records', icon: FileText, path: 'records' },
    { name: 'Prescriptions', icon: Pill, path: 'prescriptions' },
    { name: 'Lab Results', icon: FlaskConical, path: 'lab' },
    { name: 'Settings', icon: Settings, path: 'settings' },
    { name: 'Messaging', icon: MessageSquare, path: 'messaging' },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'patients':
        return <MyPatients />;
      case 'appointments':
        return <DoctorAppointments doctorId={doctorId} doctorName={doctorName} />;
      case 'records':
        return <MedicalRecords doctorId={doctorId} doctorName={doctorName} />;
      case 'prescriptions':
        return <Prescriptions doctorId={doctorId} doctorName={doctorName} />;
      case 'lab':
        return <LabResults doctorId={doctorId} doctorName={doctorName} />;
      case 'settings':
        return <AccountSettings user={user} role="doctor" onUserUpdate={setUser} />;
      case 'messaging':
        return <MessagingSystem user={user} userRole="doctor" />;
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl mb-2">Welcome, {doctorName}</h1>
              <p className="text-muted-foreground">Doctor ID: {doctorId}</p>
            </div>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-8 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Total Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl">{stats.totalPatients}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Today's Appointments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-blue-500">{stats.todayAppointments}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Pending Appointments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-orange-500">{stats.pendingAppointments}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Completed Today</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-green-500">{stats.completedToday}</div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => setActiveView('patients')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <Users className="size-6 mb-2 text-blue-500" />
                        <p className="font-medium">View Patients</p>
                        <p className="text-sm text-muted-foreground">Manage patient list</p>
                      </button>
                      <button
                        onClick={() => setActiveView('appointments')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <Calendar className="size-6 mb-2 text-green-500" />
                        <p className="font-medium">Appointments</p>
                        <p className="text-sm text-muted-foreground">View your schedule</p>
                      </button>
                      <button
                        onClick={() => setActiveView('records')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <FileText className="size-6 mb-2 text-purple-500" />
                        <p className="font-medium">Medical Records</p>
                        <p className="text-sm text-muted-foreground">Create new records</p>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      user={user}
      role="doctor"
      navigation={navigation}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}