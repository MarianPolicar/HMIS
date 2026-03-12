import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Activity, Plus, Search, Eye, Loader2, Heart, Thermometer, Droplet } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { vitalAPI, patientAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { toast } from 'sonner';

export function VitalsMonitoring() {
  const [vitals, setVitals] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedVital, setSelectedVital] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    bloodPressure: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
    setupRealtimeSubscription();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vitalsResponse, patientsResponse] = await Promise.all([
        vitalAPI.getAll(),
        patientAPI.getAll()
      ]);
      
      if (vitalsResponse.success) {
        setVitals(vitalsResponse.data || []);
      }
      if (patientsResponse.success) {
        // Show ALL patients in the dropdown (not just admitted)
        setPatients(patientsResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('vitals-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.vital:%'
      }, () => {
        loadData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddVitals = async () => {
    if (!formData.patientId || !formData.bloodPressure || !formData.heartRate || !formData.temperature) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const vitalData = {
        patientId: formData.patientId,
        patientName: formData.patientName,
        bloodPressure: formData.bloodPressure,
        heartRate: parseInt(formData.heartRate),
        temperature: parseFloat(formData.temperature),
        respiratoryRate: parseInt(formData.respiratoryRate) || 0,
        oxygenSaturation: parseInt(formData.oxygenSaturation) || 0,
        notes: formData.notes,
        recordedAt: new Date().toISOString(),
        recordedDate: new Date().toLocaleDateString(),
        recordedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        status: getVitalStatus(
          parseInt(formData.heartRate),
          parseFloat(formData.temperature),
          parseInt(formData.oxygenSaturation)
        ),
      };

      const response = await vitalAPI.create(vitalData);
      
      if (response.success) {
        toast.success('Vitals recorded successfully!');
        setShowAddDialog(false);
        resetForm();
        loadData();
      }
    } catch (error) {
      console.error('Error recording vitals:', error);
      toast.error('Failed to record vitals');
    } finally {
      setSubmitting(false);
    }
  };

  const getVitalStatus = (heartRate: number, temperature: number, oxygenSat: number) => {
    // Simple logic to determine if vitals are concerning
    if (heartRate > 100 || heartRate < 60 || temperature > 100.4 || oxygenSat < 95) {
      return 'Abnormal';
    }
    return 'Normal';
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      patientName: '',
      bloodPressure: '',
      heartRate: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      notes: '',
    });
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

  const handleViewVital = (vital: any) => {
    setSelectedVital(vital);
    setShowViewDialog(true);
  };

  const filteredVitals = vitals.filter(v =>
    v.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.patientId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayCount = vitals.filter(v => v.recordedDate === new Date().toLocaleDateString()).length;
  const abnormalCount = vitals.filter(v => v.status === 'Abnormal').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Vitals Monitoring</h1>
          <p className="text-muted-foreground">Record and track patient vital signs</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Record Vitals
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-2xl">{vitals.length}</p>
              </div>
              <Activity className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Records</p>
                <p className="text-2xl">{todayCount}</p>
              </div>
              <Heart className="size-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Abnormal Vitals</p>
                <p className="text-2xl">{abnormalCount}</p>
              </div>
              <Thermometer className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Patients Monitored</p>
                <p className="text-2xl">{patients.length}</p>
              </div>
              <Droplet className="size-8 text-cyan-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Vital Signs Records</CardTitle>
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
                <TableHead>Patient</TableHead>
                <TableHead>Date/Time</TableHead>
                <TableHead>BP</TableHead>
                <TableHead>HR</TableHead>
                <TableHead>Temp</TableHead>
                <TableHead>SpO2</TableHead>
                <TableHead>Status</TableHead>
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
              ) : filteredVitals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    <Activity className="size-8 mx-auto mb-2 opacity-50" />
                    <p>No vital signs recorded</p>
                    <p className="text-sm">Click "Record Vitals" to add your first entry</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredVitals.map((vital) => (
                  <TableRow key={vital.id}>
                    <TableCell className="font-medium">{vital.patientName}</TableCell>
                    <TableCell>
                      {vital.recordedDate}<br/>
                      <span className="text-xs text-muted-foreground">{vital.recordedTime}</span>
                    </TableCell>
                    <TableCell>{vital.bloodPressure}</TableCell>
                    <TableCell>{vital.heartRate} bpm</TableCell>
                    <TableCell>{vital.temperature}°F</TableCell>
                    <TableCell>{vital.oxygenSaturation}%</TableCell>
                    <TableCell>
                      <Badge variant={vital.status === 'Abnormal' ? 'destructive' : 'default'}>
                        {vital.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleViewVital(vital)}>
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

      {/* Add Vitals Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Record Vital Signs</DialogTitle>
            <DialogDescription>Enter patient vital signs measurements</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="patient">Select Patient *</Label>
              <Select value={formData.patientId} onValueChange={handlePatientSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} ({patient.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bp">Blood Pressure *</Label>
                <Input
                  id="bp"
                  placeholder="120/80"
                  value={formData.bloodPressure}
                  onChange={(e) => setFormData({ ...formData, bloodPressure: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hr">Heart Rate (bpm) *</Label>
                <Input
                  id="hr"
                  type="number"
                  placeholder="72"
                  value={formData.heartRate}
                  onChange={(e) => setFormData({ ...formData, heartRate: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="temp">Temperature (°F) *</Label>
                <Input
                  id="temp"
                  type="number"
                  step="0.1"
                  placeholder="98.6"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rr">Respiratory Rate</Label>
                <Input
                  id="rr"
                  type="number"
                  placeholder="16"
                  value={formData.respiratoryRate}
                  onChange={(e) => setFormData({ ...formData, respiratoryRate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="spo2">Oxygen Saturation (%)</Label>
              <Input
                id="spo2"
                type="number"
                placeholder="98"
                value={formData.oxygenSaturation}
                onChange={(e) => setFormData({ ...formData, oxygenSaturation: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes</Label>
              <Input
                id="notes"
                placeholder="Additional observations..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddVitals} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Record Vitals'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Vitals Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Vital Signs Details</DialogTitle>
            <DialogDescription>{selectedVital?.patientName}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono">{selectedVital?.patientId}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Recorded</Label>
                <p>{selectedVital?.recordedDate} {selectedVital?.recordedTime}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Blood Pressure</Label>
                <p className="text-lg font-semibold">{selectedVital?.bloodPressure}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Heart Rate</Label>
                <p className="text-lg font-semibold">{selectedVital?.heartRate} bpm</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Temperature</Label>
                <p className="text-lg font-semibold">{selectedVital?.temperature}°F</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Respiratory Rate</Label>
                <p className="text-lg font-semibold">{selectedVital?.respiratoryRate || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Oxygen Saturation</Label>
              <p className="text-lg font-semibold">{selectedVital?.oxygenSaturation}%</p>
            </div>
            {selectedVital?.notes && (
              <div>
                <Label className="text-muted-foreground">Clinical Notes</Label>
                <p className="text-sm">{selectedVital?.notes}</p>
              </div>
            )}
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <Badge variant={selectedVital?.status === 'Abnormal' ? 'destructive' : 'default'}>
                {selectedVital?.status}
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