import { useState } from 'react';
import { DashboardLayout } from '../layout/DashboardLayout';
import { AdminOverview } from '../modules/admin/AdminOverview';
import { PatientManagement } from '../modules/patient/PatientManagement';
import { DoctorNurseManagement } from '../modules/staff/DoctorNurseManagement';
import { PharmacyManagement } from '../modules/pharmacy/PharmacyManagement';
import { BillingAccounting } from '../modules/billing/BillingAccounting';
import { LaboratoryManagement } from '../modules/laboratory/LaboratoryManagement';
import { EMRModule } from '../modules/emr/EMRModule';
import { HRAdministration } from '../modules/hr/HRAdministration';
import { AccountSettings } from '../modules/settings/AccountSettings';
import { MessagingSystem } from '../modules/messaging/MessagingSystem';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Pill,
  CreditCard,
  FlaskConical,
  FileText,
  UserCog,
  Settings,
  MessageSquare,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

export function AdminDashboard({ user: initialUser, onLogout }: AdminDashboardProps) {
  const [activeView, setActiveView] = useState('overview');
  const [user, setUser] = useState(initialUser);

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'overview' },
    { name: 'Patient Management', icon: Users, path: 'patients' },
    { name: 'Doctors & Nurses', icon: Stethoscope, path: 'doctors' },
    { name: 'Pharmacy', icon: Pill, path: 'pharmacy' },
    { name: 'Billing & Accounting', icon: CreditCard, path: 'billing' },
    { name: 'Laboratory', icon: FlaskConical, path: 'laboratory' },
    { name: 'EMR', icon: FileText, path: 'emr' },
    { name: 'HR & Administration', icon: UserCog, path: 'hr' },
    { name: 'Messages', icon: MessageSquare, path: 'messaging' },
    { name: 'Settings', icon: Settings, path: 'settings' },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return <AdminOverview user={user} />;
      case 'patients':
        return <PatientManagement user={user} />;
      case 'doctors':
        return <DoctorNurseManagement />;
      case 'pharmacy':
        return <PharmacyManagement />;
      case 'billing':
        return <BillingAccounting />;
      case 'laboratory':
        return <LaboratoryManagement />;
      case 'emr':
        return <EMRModule />;
      case 'hr':
        return <HRAdministration />;
      case 'settings':
        return <AccountSettings user={user} role="admin" onUserUpdate={setUser} />;
      case 'messaging':
        return <MessagingSystem user={user} userRole="admin" />;
      default:
        return <AdminOverview user={user} />;
    }
  };

  return (
    <DashboardLayout
      user={user}
      role="admin"
      navigation={navigation}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}