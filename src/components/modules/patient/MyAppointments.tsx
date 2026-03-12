import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Calendar, Clock, Search, Plus, Eye, Loader2 } from 'lucide-react';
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
import { Textarea } from '../../ui/textarea';
import { toast } from 'sonner';
import { appointmentAPI, doctorAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function MyAppointments({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBookDialog, setShowBookDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const [formData, setFormData] = useState({
    doctorId: '',
    doctor: '',
    date: '',
    time: '',
    type: 'Consultation',
    reason: '',
  });

  useEffect(() => {
    loadAppointments();
    loadDoctors();
    setupRealtimeSubscription();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentAPI.getAll();
      
      if (response.success) {
        // Filter appointments for this patient
        const patientAppointments = (response.data || []).filter(
          (apt: any) => apt.patientId === patientId || apt.patientName === patientName
        );
        setAppointments(patientAppointments);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const loadDoctors = async () => {
    try {
      const response = await doctorAPI.getAll();
      if (response.success) {
        setDoctors(response.data || []);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('patient-appointments-changes')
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

  const handleBookAppointment = async () => {
    if (!formData.doctorId || !formData.date || !formData.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const appointmentData = {
        patientId,
        patientName,
        doctorId: formData.doctorId,
        doctor: formData.doctor,
        date: formData.date,
        time: formData.time,
        type: formData.type,
        reason: formData.reason,
        status: 'Scheduled',
      };

      const response = await appointmentAPI.create(appointmentData);
      
      if (response.success) {
        toast.success('Appointment booked successfully!');
        setShowBookDialog(false);
        resetForm();
        loadAppointments();
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast.error('Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDoctorSelect = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
      setFormData({
        ...formData,
        doctorId: doctor.id,
        doctor: doctor.name,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      doctorId: '',
      doctor: '',
      date: '',
      time: '',
      type: 'Consultation',
      reason: '',
    });
  };

  const handleViewAppointment = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowViewDialog(true);
  };

  const filteredAppointments = appointments.filter(apt =>
    apt.doctor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.date);
    const today = new Date();
    return aptDate >= today && apt.status === 'Scheduled';
  });

  const completedAppointments = appointments.filter(apt => apt.status === 'Completed');
  const cancelledAppointments = appointments.filter(apt => apt.status === 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">My Appointments</h1>
          <p className="text-muted-foreground">View and manage your medical appointments</p>
        </div>
        <Button className="gap-2" onClick={() => setShowBookDialog(true)}>
          <Plus className="size-4" />
          Book Appointment
        </Button>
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
              <p className="text-sm text-muted-foreground">Upcoming</p>
              <p className="text-2xl text-blue-500">{upcomingAppointments.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl text-green-500">{completedAppointments.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Cancelled</p>
              <p className="text-2xl text-red-500">{cancelledAppointments.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>My Appointment History</CardTitle>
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
                <TableHead>Doctor</TableHead>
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
                    No appointments found. Click "Book Appointment" to schedule your first visit.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAppointments.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-mono text-sm">{appointment.id}</TableCell>
                    <TableCell className="font-medium">{appointment.doctor}</TableCell>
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
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewAppointment(appointment)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Book Appointment Dialog */}
      <Dialog open={showBookDialog} onOpenChange={setShowBookDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Book New Appointment</DialogTitle>
            <DialogDescription>Schedule an appointment with a doctor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="doctor">Select Doctor *</Label>
              <Select value={formData.doctorId} onValueChange={handleDoctorSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map(doctor => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization || doctor.department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Appointment Type</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Consultation">Consultation</SelectItem>
                  <SelectItem value="Follow-up">Follow-up</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                  <SelectItem value="Routine Check-up">Routine Check-up</SelectItem>
                  <SelectItem value="Specialist Visit">Specialist Visit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Visit</Label>
              <Textarea
                id="reason"
                placeholder="Describe your symptoms or reason for appointment"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBookDialog(false)}>Cancel</Button>
            <Button onClick={handleBookAppointment} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Book Appointment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Appointment Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
            <DialogDescription>{selectedAppointment?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Doctor</Label>
                <p className="font-medium">{selectedAppointment?.doctor}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Type</Label>
                <p>{selectedAppointment?.type}</p>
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
              <Label className="text-muted-foreground">Reason</Label>
              <p className="whitespace-pre-wrap">{selectedAppointment?.reason || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Status</Label>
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
          </div>
          <DialogFooter>
            <Button onClick={() => setShowViewDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
