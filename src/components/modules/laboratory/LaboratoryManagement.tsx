import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Textarea } from '../../ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { FlaskConical, Clock, CheckCircle, AlertCircle, Plus, Eye, Edit, Search, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { toast } from 'sonner';
import { labTestAPI, patientAPI, doctorAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function LaboratoryManagement() {
  const [tests, setTests] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    testType: '',
    priority: 'Normal',
    notes: '',
    results: '',
    technician: '',
    doctorId: '',
  });

  useEffect(() => {
    loadTests();
    loadPatients();
    loadDoctors();
    setupRealtimeSubscription();
  }, []);

  const loadTests = async () => {
    try {
      setLoading(true);
      const response = await labTestAPI.getAll();
      if (response.success) {
        setTests(response.data || []);
      }
    } catch (error) {
      console.error('Error loading lab tests:', error);
      toast.error('Failed to load lab tests');
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const response = await patientAPI.getAll();
      if (response.success) {
        setPatients(response.data || []);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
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
      .channel('labtest-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.labtest:%'
      }, () => {
        loadTests();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleCreateTest = async () => {
    if (!formData.patientName || !formData.testType) {
      toast.error('Please fill in patient name and test type');
      return;
    }

    try {
      setSubmitting(true);
      const testData = {
        patientName: formData.patientName,
        patientId: formData.patientId,
        testType: formData.testType,
        priority: formData.priority,
        notes: formData.notes,
        results: formData.results,
        technician: formData.technician,
        doctorId: formData.doctorId,
        requestedDate: new Date().toISOString().split('T')[0],
        requestedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      };

      const response = await labTestAPI.create(testData);
      
      if (response.success) {
        toast.success('Lab test created successfully!');
        setShowAddDialog(false);
        resetForm();
        loadTests();
      }
    } catch (error) {
      console.error('Error creating lab test:', error);
      toast.error('Failed to create lab test');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTest = async () => {
    if (!selectedTest) return;

    try {
      setSubmitting(true);
      const updatedData = {
        patientName: formData.patientName,
        patientId: formData.patientId,
        testType: formData.testType,
        priority: formData.priority,
        notes: formData.notes,
        results: formData.results,
        technician: formData.technician,
        doctorId: formData.doctorId,
        status: formData.results ? 'Completed' : selectedTest.status,
      };

      const response = await labTestAPI.update(selectedTest.id, updatedData);
      
      if (response.success) {
        toast.success('Lab test updated successfully!');
        setShowEditDialog(false);
        resetForm();
        loadTests();
      }
    } catch (error) {
      console.error('Error updating lab test:', error);
      toast.error('Failed to update lab test');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (test: any, newStatus: string) => {
    try {
      const response = await labTestAPI.update(test.id, { ...test, status: newStatus });
      if (response.success) {
        toast.success(`Test status updated to ${newStatus}!`);
        loadTests();
      }
    } catch (error) {
      toast.error('Failed to update test status');
    }
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientId: '',
      testType: '',
      priority: 'Normal',
      notes: '',
      results: '',
      technician: '',
      doctorId: '',
    });
    setSelectedTest(null);
  };

  const handleViewTest = (test: any) => {
    setSelectedTest(test);
    setShowViewDialog(true);
  };

  const handleEditTest = (test: any) => {
    setSelectedTest(test);
    setFormData({
      patientName: test.patientName || '',
      patientId: test.patientId || '',
      testType: test.testType || '',
      priority: test.priority || 'Normal',
      notes: test.notes || '',
      results: test.results || '',
      technician: test.technician || '',
      doctorId: test.doctorId || '',
    });
    setShowEditDialog(true);
  };

  const filteredTests = tests.filter(test => 
    test.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.testType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayTests = tests.length;
  const pendingTests = tests.filter(t => t.status === 'Pending').length;
  const completedTests = tests.filter(t => t.status === 'Completed').length;
  const criticalTests = tests.filter(t => t.priority === 'Critical').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Laboratory Management</h1>
          <p className="text-muted-foreground">Test requests, diagnostic results, and report generation</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          New Test Request
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tests</p>
                <p className="text-2xl">{todayTests}</p>
              </div>
              <FlaskConical className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl">{pendingTests}</p>
              </div>
              <Clock className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl">{completedTests}</p>
              </div>
              <CheckCircle className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-2xl">{criticalTests}</p>
              </div>
              <AlertCircle className="size-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lab Test Queue</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search tests..."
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
                <TableHead>Test ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Test Type</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Priority</TableHead>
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
              ) : filteredTests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No lab tests found. Click "New Test Request" to create your first test.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-mono text-sm">{test.id}</TableCell>
                    <TableCell className="font-medium">{test.patientName}</TableCell>
                    <TableCell>{test.testType}</TableCell>
                    <TableCell>
                      {test.requestedDate} {test.requestedTime}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        test.priority === 'Critical' ? 'destructive' :
                        test.priority === 'Urgent' ? 'secondary' : 'outline'
                      }>
                        {test.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        test.status === 'Completed' ? 'default' :
                        test.status === 'In Progress' ? 'secondary' : 'outline'
                      }>
                        {test.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleViewTest(test)}>
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditTest(test)}>
                          <Edit className="size-4" />
                        </Button>
                        {test.status === 'Pending' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleUpdateStatus(test, 'In Progress')}
                          >
                            Start
                          </Button>
                        )}
                        {test.status === 'In Progress' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleUpdateStatus(test, 'Completed')}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Test Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>New Lab Test Request</DialogTitle>
            <DialogDescription>Create a new laboratory test request</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patientName">Patient Name *</Label>
                <Select 
                  value={formData.patientName} 
                  onValueChange={(value) => {
                    const selectedPatient = patients.find(p => `${p.firstName} ${p.lastName}` === value);
                    setFormData({ 
                      ...formData, 
                      patientName: value,
                      patientId: selectedPatient?.id || formData.patientId
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.length === 0 ? (
                      <SelectItem value="no-patients" disabled>No patients available</SelectItem>
                    ) : (
                      patients.map((patient) => (
                        <SelectItem key={patient.id} value={`${patient.firstName} ${patient.lastName}`}>
                          {patient.firstName} {patient.lastName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientId">Patient ID</Label>
                <Input
                  id="patientId"
                  placeholder="P2024-0001"
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="testType">Test Type *</Label>
              <Select value={formData.testType} onValueChange={(value) => setFormData({ ...formData, testType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select test type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Complete Blood Count">Complete Blood Count (CBC)</SelectItem>
                  <SelectItem value="Blood Glucose">Blood Glucose</SelectItem>
                  <SelectItem value="Urinalysis">Urinalysis</SelectItem>
                  <SelectItem value="Lipid Panel">Lipid Panel</SelectItem>
                  <SelectItem value="Liver Function">Liver Function Test</SelectItem>
                  <SelectItem value="Kidney Function">Kidney Function Test</SelectItem>
                  <SelectItem value="Thyroid">Thyroid Function Test</SelectItem>
                  <SelectItem value="X-Ray">X-Ray</SelectItem>
                  <SelectItem value="CT Scan">CT Scan</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="Ultrasound">Ultrasound</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="technician">Technician</Label>
                <Select 
                  value={formData.doctorId} 
                  onValueChange={(value) => {
                    const selectedDoctor = doctors.find(d => d.id === value);
                    setFormData({ 
                      ...formData, 
                      doctorId: value,
                      technician: selectedDoctor ? `Dr. ${selectedDoctor.firstName} ${selectedDoctor.lastName}` : ''
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.length === 0 ? (
                      <SelectItem value="no-doctors" disabled>No doctors available</SelectItem>
                    ) : (
                      doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes or symptoms..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateTest} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Create Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Test Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Lab Test</DialogTitle>
            <DialogDescription>Update test details and results</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Patient Name</Label>
                <Select 
                  value={formData.patientName} 
                  onValueChange={(value) => {
                    const selectedPatient = patients.find(p => `${p.firstName} ${p.lastName}` === value);
                    setFormData({ 
                      ...formData, 
                      patientName: value,
                      patientId: selectedPatient?.id || formData.patientId
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.length === 0 ? (
                      <SelectItem value="no-patients" disabled>No patients available</SelectItem>
                    ) : (
                      patients.map((patient) => (
                        <SelectItem key={patient.id} value={`${patient.firstName} ${patient.lastName}`}>
                          {patient.firstName} {patient.lastName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Patient ID</Label>
                <Input
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Test Type</Label>
              <Input
                value={formData.testType}
                onChange={(e) => setFormData({ ...formData, testType: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Technician</Label>
              <Select 
                value={formData.doctorId} 
                onValueChange={(value) => {
                  const selectedDoctor = doctors.find(d => d.id === value);
                  setFormData({ 
                    ...formData, 
                    doctorId: value,
                    technician: selectedDoctor ? `Dr. ${selectedDoctor.firstName} ${selectedDoctor.lastName}` : ''
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.length === 0 ? (
                    <SelectItem value="no-doctors" disabled>No doctors available</SelectItem>
                  ) : (
                    doctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Results</Label>
              <Textarea
                placeholder="Enter test results..."
                value={formData.results}
                onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateTest} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Test Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Lab Test Details</DialogTitle>
            <DialogDescription>Test ID: {selectedTest?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedTest?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p>{selectedTest?.patientId || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Test Type</Label>
              <p className="font-medium">{selectedTest?.testType}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Priority</Label>
                <Badge variant={
                  selectedTest?.priority === 'Critical' ? 'destructive' :
                  selectedTest?.priority === 'Urgent' ? 'secondary' : 'outline'
                }>
                  {selectedTest?.priority}
                </Badge>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Badge variant={
                  selectedTest?.status === 'Completed' ? 'default' :
                  selectedTest?.status === 'In Progress' ? 'secondary' : 'outline'
                }>
                  {selectedTest?.status}
                </Badge>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Requested Date/Time</Label>
              <p>{selectedTest?.requestedDate} {selectedTest?.requestedTime}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Technician</Label>
              <p>{selectedTest?.technician || 'Not assigned'}</p>
            </div>
            {selectedTest?.notes && (
              <div>
                <Label className="text-muted-foreground">Clinical Notes</Label>
                <p className="text-sm">{selectedTest?.notes}</p>
              </div>
            )}
            {selectedTest?.results && (
              <div>
                <Label className="text-muted-foreground">Test Results</Label>
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{selectedTest?.results}</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowViewDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
