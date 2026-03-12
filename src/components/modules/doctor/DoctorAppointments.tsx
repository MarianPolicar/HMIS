import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Calendar, Clock, Search, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { toast } from 'sonner';
import { appointmentAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function DoctorAppointments({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  useEffect(() => {
    loadAppointments();
    setupRealtimeSubscription();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentAPI.getAll();
      
      if (response.success) {
        // Filter appointments for this doctor
        const doctorAppointments = (response.data || []).filter(
          (apt: any) => apt.doctor === doctorName || apt.doctorId === doctorId
        );
        setAppointments(doctorAppointments);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('doctor-appointments-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.appointment:%'
      }, () => {
        loadAppointments();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleUpdateStatus = async (appointmentId: string, newStatus: string) => {
    try {
      setSubmitting(true);
      const response = await appointmentAPI.update(appointmentId, { status: newStatus });
      
      if (response.success) {
        toast.success(`Appointment ${newStatus.toLowerCase()}`);
        loadAppointments();
        setShowDetailsDialog(false);
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast.error('Failed to update appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowDetailsDialog(true);
  };

  const filteredAppointments = appointments.filter(apt =>
    apt.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.date);
    const today = new Date();
    return aptDate.toDateString() === today.toDateString();
  });

  const pendingCount = appointments.filter(apt => apt.status === 'Scheduled').length;
  const completedCount = appointments.filter(apt => apt.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">My Appointments</h1>
          <p className="text-muted-foreground">Manage your patient appointments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Appointments</p>
              <p className="text-2xl">{appointments.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Today's Appointments</p>
              <p className="text-2xl text-blue-500">{todayAppointments.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl text-orange-500">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl text-green-500">{completedCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Appointment Schedule</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search appointments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-[300px]"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Appointment ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    <Loader2 className="size-6 animate-spin inline-block" />
                  </TableCell>
                </TableRow>
              ) : filteredAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No appointments found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAppointments.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-mono text-sm">{appointment.id}</TableCell>
                    <TableCell className="font-medium">{appointment.patientName}</TableCell>
                    <TableCell>{new Date(appointment.date).toLocaleDateString()}</TableCell>
                    <TableCell>{appointment.time}</TableCell>
                    <TableCell>{appointment.type}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          appointment.status === 'Completed' ? 'default' :
                          appointment.status === 'Cancelled' ? 'destructive' :
                          'secondary'
                        }
                      >
                        {appointment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(appointment)}
                        >
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Appointment Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
            <DialogDescription>{selectedAppointment?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedAppointment?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono text-sm">{selectedAppointment?.patientId}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Date</Label>
                <p>{selectedAppointment?.date ? new Date(selectedAppointment.date).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Time</Label>
                <p>{selectedAppointment?.time}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Type</Label>
              <p>{selectedAppointment?.type}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Reason</Label>
              <p>{selectedAppointment?.reason || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Current Status</Label>
              <Badge
                variant={
                  selectedAppointment?.status === 'Completed' ? 'default' :
                  selectedAppointment?.status === 'Cancelled' ? 'destructive' :
                  'secondary'
                }
              >
                {selectedAppointment?.status}
              </Badge>
            </div>
            {selectedAppointment?.status === 'Scheduled' && (
              <div className="space-y-2">
                <Label>Update Status</Label>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleUpdateStatus(selectedAppointment.id, 'Completed')}
                    disabled={submitting}
                    className="flex-1"
                  >
                    <CheckCircle2 className="size-4 mr-2" />
                    Mark Complete
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleUpdateStatus(selectedAppointment.id, 'Cancelled')}
                    disabled={submitting}
                    className="flex-1"
                  >
                    <XCircle className="size-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
