import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Badge } from '../../ui/badge';
import { Search, Plus, Eye, FileText, Loader2 } from 'lucide-react';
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
import { emrAPI, patientAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function MedicalRecords({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const [records, setRecords] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    diagnosis: '',
    symptoms: '',
    treatment: '',
    medications: '',
    notes: '',
    followUpDate: '',
  });

  useEffect(() => {
    loadRecords();
    loadPatients();
    setupRealtimeSubscription();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const response = await emrAPI.getAll();
      
      if (response.success) {
        // Filter records created by this doctor
        const doctorRecords = (response.data || []).filter(
          (record: any) => record.doctorId === doctorId || record.doctor === doctorName
        );
        setRecords(doctorRecords);
      }
    } catch (error) {
      console.error('Error loading medical records:', error);
      toast.error('Failed to load medical records');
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

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('doctor-records-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.medical-record:%'
      }, () => {
        loadRecords();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddRecord = async () => {
    if (!formData.patientId || !formData.diagnosis) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const recordData = {
        ...formData,
        doctorId: doctorId,
        doctor: doctorName,
        recordDate: new Date().toISOString(),
      };

      const response = await emrAPI.create(recordData);
      
      if (response.success) {
        toast.success('Medical record created successfully!');
        setShowAddDialog(false);
        resetForm();
        loadRecords();
      }
    } catch (error) {
      console.error('Error creating medical record:', error);
      toast.error('Failed to create medical record');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setFormData({
        ...formData,
        patientId: patient.id,
        patientName: patient.name,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      patientName: '',
      diagnosis: '',
      symptoms: '',
      treatment: '',
      medications: '',
      notes: '',
      followUpDate: '',
    });
  };

  const handleViewRecord = (record: any) => {
    setSelectedRecord(record);
    setShowViewDialog(true);
  };

  const filteredRecords = records.filter(record =>
    record.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Medical Records</h1>
          <p className="text-muted-foreground">Create and manage patient medical records</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          New Record
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="text-2xl">{records.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl text-blue-500">
                {records.filter(r => {
                  const recordDate = new Date(r.recordDate);
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return recordDate >= weekAgo;
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Today</p>
              <p className="text-2xl text-green-500">
                {records.filter(r => {
                  const recordDate = new Date(r.recordDate);
                  const today = new Date();
                  return recordDate.toDateString() === today.toDateString();
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Records</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search records..."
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
                <TableHead>Record ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Diagnosis</TableHead>
                <TableHead>Record Date</TableHead>
                <TableHead>Follow-up</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <Loader2 className="size-6 animate-spin inline-block" />
                  </TableCell>
                </TableRow>
              ) : filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No records found. Click "New Record" to create your first medical record.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-sm">{record.id}</TableCell>
                    <TableCell className="font-medium">{record.patientName}</TableCell>
                    <TableCell>{record.diagnosis}</TableCell>
                    <TableCell>{new Date(record.recordDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {record.followUpDate ? new Date(record.followUpDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewRecord(record)}
                      >
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Record Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create Medical Record</DialogTitle>
            <DialogDescription>Enter patient medical information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="patient">Patient *</Label>
              <Select value={formData.patientId} onValueChange={handlePatientSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map(patient => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} ({patient.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="diagnosis">Diagnosis *</Label>
              <Input
                id="diagnosis"
                placeholder="Enter diagnosis"
                value={formData.diagnosis}
                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="symptoms">Symptoms</Label>
              <Textarea
                id="symptoms"
                placeholder="Describe symptoms"
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="treatment">Treatment Plan</Label>
              <Textarea
                id="treatment"
                placeholder="Describe treatment plan"
                value={formData.treatment}
                onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="medications">Medications Prescribed</Label>
              <Textarea
                id="medications"
                placeholder="List medications"
                value={formData.medications}
                onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any additional notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="followUpDate">Follow-up Date</Label>
              <Input
                id="followUpDate"
                type="date"
                value={formData.followUpDate}
                onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddRecord} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Create Record'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Record Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Medical Record Details</DialogTitle>
            <DialogDescription>{selectedRecord?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedRecord?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono text-sm">{selectedRecord?.patientId}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Diagnosis</Label>
              <p>{selectedRecord?.diagnosis}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Symptoms</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.symptoms || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Treatment Plan</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.treatment || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Medications</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.medications || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Additional Notes</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.notes || 'N/A'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Record Date</Label>
                <p>{selectedRecord?.recordDate ? new Date(selectedRecord.recordDate).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Follow-up Date</Label>
                <p>{selectedRecord?.followUpDate ? new Date(selectedRecord.followUpDate).toLocaleDateString() : 'N/A'}</p>
              </div>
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
