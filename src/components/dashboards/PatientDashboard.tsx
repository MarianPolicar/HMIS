import { useState, useEffect } from 'react';
import { DashboardLayout } from '../layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LayoutDashboard, Calendar, FileText, Pill, FlaskConical, CreditCard, Loader2, Settings } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { MyAppointments } from '../modules/patient/MyAppointments';
import { MyMedicalRecords } from '../modules/patient/MyMedicalRecords';
import { MyPrescriptions } from '../modules/patient/MyPrescriptions';
import { MyLabResults } from '../modules/patient/MyLabResults';
import { MyBilling } from '../modules/patient/MyBilling';
import { AccountSettings } from '../modules/settings/AccountSettings';
import { appointmentAPI, medicationAPI, invoiceAPI, labTestAPI } from '../../utils/api';

interface PatientDashboardProps {
  user: User | any;
  onLogout: () => void;
}

export function PatientDashboard({ user: initialUser, onLogout }: PatientDashboardProps) {
  const [activeView, setActiveView] = useState('overview');
  const [user, setUser] = useState(initialUser);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    activePrescriptions: 0,
    pendingBills: 0,
    pendingLabTests: 0,
  });

  // Get patient info from user metadata
  const patientId = user?.user_metadata?.patientId || 'P2024-0001';
  const patientName = user?.user_metadata?.name || user?.email || 'Patient';

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const [appointmentsRes, medicationsRes, invoicesRes, labTestsRes] = await Promise.all([
        appointmentAPI.getAll(),
        medicationAPI.getAll(),
        invoiceAPI.getAll(),
        labTestAPI.getAll(),
      ]);

      const appointments = appointmentsRes.success ? appointmentsRes.data || [] : [];
      const medications = medicationsRes.success ? medicationsRes.data || [] : [];
      const invoices = invoicesRes.success ? invoicesRes.data || [] : [];
      const labTests = labTestsRes.success ? labTestsRes.data || [] : [];

      // Filter data for this patient
      const patientAppointments = appointments.filter(
        (apt: any) => apt.patientId === patientId || apt.patientName === patientName
      );
      const patientMedications = medications.filter(
        (med: any) => med.patientId === patientId || med.patientName === patientName
      );
      const patientInvoices = invoices.filter(
        (inv: any) => inv.patientId === patientId || inv.patientName === patientName
      );
      const patientLabTests = labTests.filter(
        (test: any) => test.patientId === patientId || test.patientName === patientName
      );

      const upcomingAppointments = patientAppointments.filter((apt: any) => {
        const aptDate = new Date(apt.date);
        const today = new Date();
        return aptDate >= today && apt.status === 'Scheduled';
      }).length;

      const activePrescriptions = patientMedications.filter(
        (med: any) => med.status === 'Active'
      ).length;

      const pendingBills = patientInvoices
        .filter((inv: any) => inv.status === 'Pending')
        .reduce((sum: number, inv: any) => sum + (parseFloat(inv.amount) || 0), 0);

      const pendingLabTests = patientLabTests.filter(
        (test: any) => test.status === 'Pending' || test.status === 'In Progress'
      ).length;

      setStats({
        upcomingAppointments,
        activePrescriptions,
        pendingBills,
        pendingLabTests,
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'overview' },
    { name: 'Appointments', icon: Calendar, path: 'appointments' },
    { name: 'Medical Records', icon: FileText, path: 'records' },
    { name: 'Prescriptions', icon: Pill, path: 'prescriptions' },
    { name: 'Lab Results', icon: FlaskConical, path: 'lab' },
    { name: 'Billing', icon: CreditCard, path: 'billing' },
    { name: 'Settings', icon: Settings, path: 'settings' },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'appointments':
        return <MyAppointments patientId={patientId} patientName={patientName} />;
      case 'records':
        return <MyMedicalRecords patientId={patientId} patientName={patientName} />;
      case 'prescriptions':
        return <MyPrescriptions patientId={patientId} patientName={patientName} />;
      case 'lab':
        return <MyLabResults patientId={patientId} patientName={patientName} />;
      case 'billing':
        return <MyBilling patientId={patientId} patientName={patientName} />;
      case 'settings':
        return <AccountSettings user={user} role="patient" onUserUpdate={setUser} />;
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl mb-2">Welcome, {patientName}</h1>
              <p className="text-muted-foreground">Patient ID: {patientId}</p>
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
                      <CardTitle className="text-sm">Upcoming Appointments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-blue-500">{stats.upcomingAppointments}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Active Prescriptions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-green-500">{stats.activePrescriptions}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Pending Bills</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-orange-500">${stats.pendingBills.toFixed(2)}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Pending Lab Tests</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl text-purple-500">{stats.pendingLabTests}</div>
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
                        onClick={() => setActiveView('appointments')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <Calendar className="size-6 mb-2 text-blue-500" />
                        <p className="font-medium">Book Appointment</p>
                        <p className="text-sm text-muted-foreground">Schedule a visit with a doctor</p>
                      </button>
                      <button
                        onClick={() => setActiveView('records')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <FileText className="size-6 mb-2 text-green-500" />
                        <p className="font-medium">Medical Records</p>
                        <p className="text-sm text-muted-foreground">View your health history</p>
                      </button>
                      <button
                        onClick={() => setActiveView('billing')}
                        className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <CreditCard className="size-6 mb-2 text-purple-500" />
                        <p className="font-medium">Pay Bills</p>
                        <p className="text-sm text-muted-foreground">Manage your payments</p>
                      </button>
                    </div>
                  </CardContent>
                </Card>

                {stats.upcomingAppointments > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Next Appointment</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">
                        You have {stats.upcomingAppointments} upcoming appointment{stats.upcomingAppointments > 1 ? 's' : ''}. 
                        Click "Appointments" to view details.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      user={user}
      role="patient"
      navigation={navigation}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}