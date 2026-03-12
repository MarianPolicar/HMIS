import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { FileText, Heart, Activity, Pill, FlaskConical, Search, Eye, Loader2, User } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { toast } from 'sonner';
import { patientAPI, emrAPI, appointmentAPI, labTestAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function EMRModule() {
  const [patients, setPatients] = useState<any[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [labTests, setLabTests] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    loadAllData();
    setupRealtimeSubscriptions();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [patientsRes, recordsRes, labRes, appointmentsRes] = await Promise.all([
        patientAPI.getAll(),
        emrAPI.getAll(),
        labTestAPI.getAll(),
        appointmentAPI.getAll(),
      ]);

      setPatients(patientsRes.success ? patientsRes.data || [] : []);
      setMedicalRecords(recordsRes.success ? recordsRes.data || [] : []);
      setLabTests(labRes.success ? labRes.data || [] : []);
      setAppointments(appointmentsRes.success ? appointmentsRes.data || [] : []);
    } catch (error) {
      console.error('Error loading EMR data:', error);
      toast.error('Failed to load EMR data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscriptions = () => {
    const channel = supabase
      .channel('emr-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
      }, () => {
        loadAllData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleViewPatient = (patient: any) => {
    setSelectedPatient(patient);
    setSelectedTab('overview');
    setShowViewDialog(true);
  };

  const getPatientRecords = (patientId: string) => {
    return medicalRecords.filter(r => r.patientId === patientId || r.patientName === selectedPatient?.name);
  };

  const getPatientLabTests = (patientId: string) => {
    return labTests.filter(t => t.patientId === patientId || t.patientName === selectedPatient?.name);
  };

  const getPatientAppointments = (patientId: string) => {
    return appointments.filter(a => a.patientId === patientId || a.patientName === selectedPatient?.name);
  };

  const getTodayRecords = () => {
    const today = new Date();
    return medicalRecords.filter(r => {
      const recordDate = new Date(r.recordDate);
      return recordDate.toDateString() === today.toDateString();
    });
  };

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayRecords = getTodayRecords();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Electronic Medical Records (EMR)</h1>
        <p className="text-muted-foreground">Complete patient medical history, lab results, and treatments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl">{patients.length}</p>
              </div>
              <User className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Medical Records</p>
                <p className="text-2xl">{medicalRecords.length}</p>
              </div>
              <FileText className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Updated Today</p>
              <p className="text-2xl">{todayRecords.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Lab Reports</p>
              <p className="text-2xl">{labTests.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Patient Medical Records</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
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
                <TableHead>Patient ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Medical Records</TableHead>
                <TableHead>Lab Tests</TableHead>
                <TableHead>Last Visit</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center">
                    <Loader2 className="size-6 animate-spin inline-block" />
                  </TableCell>
                </TableRow>
              ) : filteredPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No patients found. Add patients to see their medical records here.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPatients.map((patient) => {
                  const patientRecords = medicalRecords.filter(
                    r => r.patientId === patient.id || r.patientName === patient.name
                  );
                  const patientLabs = labTests.filter(
                    t => t.patientId === patient.id || t.patientName === patient.name
                  );
                  const lastRecord = patientRecords.length > 0 
                    ? new Date(patientRecords[0].recordDate).toLocaleDateString()
                    : 'No visits';

                  return (
                    <TableRow key={patient.id}>
                      <TableCell className="font-mono text-sm">{patient.id}</TableCell>
                      <TableCell className="font-medium">{patient.name}</TableCell>
                      <TableCell>{patient.age || 'N/A'}</TableCell>
                      <TableCell>{patient.gender || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{patientRecords.length}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{patientLabs.length}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{lastRecord}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewPatient(patient)}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Patient EMR Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Complete Medical Record - {selectedPatient?.name}</DialogTitle>
            <DialogDescription>Patient ID: {selectedPatient?.id}</DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto">
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="records">Medical Records</TabsTrigger>
                <TabsTrigger value="lab">Lab Results</TabsTrigger>
                <TabsTrigger value="appointments">Appointments</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Full Name</Label>
                    <p className="font-medium">{selectedPatient?.name}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Patient ID</Label>
                    <p className="font-mono text-sm">{selectedPatient?.id}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Age</Label>
                    <p>{selectedPatient?.age || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Gender</Label>
                    <p>{selectedPatient?.gender || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Blood Type</Label>
                    <p>{selectedPatient?.bloodType || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Contact</Label>
                    <p>{selectedPatient?.contact || 'N/A'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <FileText className="size-8 text-blue-500" />
                        <div>
                          <p className="text-sm text-muted-foreground">Medical Records</p>
                          <p className="text-2xl">{getPatientRecords(selectedPatient?.id || '').length}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <FlaskConical className="size-8 text-green-500" />
                        <div>
                          <p className="text-sm text-muted-foreground">Lab Tests</p>
                          <p className="text-2xl">{getPatientLabTests(selectedPatient?.id || '').length}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <Activity className="size-8 text-purple-500" />
                        <div>
                          <p className="text-sm text-muted-foreground">Appointments</p>
                          <p className="text-2xl">{getPatientAppointments(selectedPatient?.id || '').length}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="records" className="space-y-3 mt-4">
                {getPatientRecords(selectedPatient?.id || '').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No medical records found for this patient.
                  </div>
                ) : (
                  getPatientRecords(selectedPatient?.id || '').map((record) => (
                    <div key={record.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{record.diagnosis}</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(record.recordDate).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">Doctor: {record.doctor}</p>
                      
                      {record.symptoms && (
                        <div className="mb-2">
                          <Label className="text-xs text-muted-foreground">Symptoms:</Label>
                          <p className="text-sm">{record.symptoms}</p>
                        </div>
                      )}
                      
                      {record.treatment && (
                        <div className="mb-2">
                          <Label className="text-xs text-muted-foreground">Treatment:</Label>
                          <p className="text-sm">{record.treatment}</p>
                        </div>
                      )}
                      
                      {record.medications && (
                        <div className="mb-2">
                          <Label className="text-xs text-muted-foreground">Medications:</Label>
                          <p className="text-sm">{record.medications}</p>
                        </div>
                      )}
                      
                      {record.notes && (
                        <div className="mb-2">
                          <Label className="text-xs text-muted-foreground">Notes:</Label>
                          <p className="text-sm">{record.notes}</p>
                        </div>
                      )}
                      
                      {record.followUpDate && (
                        <div className="mt-2 text-sm">
                          <span className="text-muted-foreground">Follow-up: </span>
                          <span>{new Date(record.followUpDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="lab" className="space-y-3 mt-4">
                {getPatientLabTests(selectedPatient?.id || '').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No lab results found for this patient.
                  </div>
                ) : (
                  getPatientLabTests(selectedPatient?.id || '').map((test) => (
                    <div key={test.id} className="p-4 border rounded-lg flex items-start gap-3">
                      <FlaskConical className="size-5 text-green-500 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{test.testType}</span>
                          <Badge variant={test.status === 'Completed' ? 'default' : 'secondary'}>
                            {test.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Requested: {test.requestedDate} at {test.requestedTime}
                        </p>
                        {test.technician && (
                          <p className="text-sm text-muted-foreground">Technician: {test.technician}</p>
                        )}
                        {test.results && (
                          <div className="mt-2">
                            <Label className="text-xs text-muted-foreground">Results:</Label>
                            <p className="text-sm">{test.results}</p>
                          </div>
                        )}
                        {test.notes && (
                          <div className="mt-2">
                            <Label className="text-xs text-muted-foreground">Notes:</Label>
                            <p className="text-sm">{test.notes}</p>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          Priority: <Badge variant={test.priority === 'Critical' ? 'destructive' : 'outline'} className="ml-1">
                            {test.priority}
                          </Badge>
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="appointments" className="space-y-3 mt-4">
                {getPatientAppointments(selectedPatient?.id || '').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No appointments found for this patient.
                  </div>
                ) : (
                  getPatientAppointments(selectedPatient?.id || '').map((appointment) => (
                    <div key={appointment.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{appointment.type || 'Consultation'}</span>
                        <Badge variant={
                          appointment.status === 'Completed' ? 'default' :
                          appointment.status === 'Cancelled' ? 'destructive' :
                          'secondary'
                        }>
                          {appointment.status}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p className="text-muted-foreground">
                          Date: {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                        </p>
                        <p className="text-muted-foreground">Doctor: {appointment.doctor}</p>
                        {appointment.department && (
                          <p className="text-muted-foreground">Department: {appointment.department}</p>
                        )}
                        {appointment.reason && (
                          <div className="mt-2">
                            <Label className="text-xs text-muted-foreground">Reason:</Label>
                            <p>{appointment.reason}</p>
                          </div>
                        )}
                        {appointment.notes && (
                          <div className="mt-2">
                            <Label className="text-xs text-muted-foreground">Notes:</Label>
                            <p>{appointment.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter className="mt-4">
            <Button onClick={() => setShowViewDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
