import { useState } from 'react';
import { DashboardLayout } from '../layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LayoutDashboard, Users, Calendar, FileText, CreditCard } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

interface StaffDashboardProps {
  user: User;
  onLogout: () => void;
}

export function StaffDashboard({ user, onLogout }: StaffDashboardProps) {
  const [activeView, setActiveView] = useState('overview');

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'overview' },
    { name: 'Patient Registration', icon: Users, path: 'registration' },
    { name: 'Appointments', icon: Calendar, path: 'appointments' },
    { name: 'Records', icon: FileText, path: 'records' },
    { name: 'Billing', icon: CreditCard, path: 'billing' },
  ];

  return (
    <DashboardLayout
      user={user}
      role="staff"
      navigation={navigation}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
    >
      <div className="space-y-6">
        <h1 className="text-3xl">Staff Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Today's Registrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">15</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Scheduled Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">42</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Pending Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">28</div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Recent Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Recent patient registrations will appear here</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
