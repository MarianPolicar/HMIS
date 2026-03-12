import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Textarea } from '../../ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Pill, Plus, Search, Check, Clock, AlertTriangle, Loader2, Package } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { medicationAdminAPI, patientAPI, medicationAPI, invoiceAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { toast } from 'sonner';

export function MedicationAdmin() {
  const [administrations, setAdministrations] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);

  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    medicineId: '',
    medicationName: '',
    dosage: '',
    quantity: '1',
    route: '',
    frequency: '',
    scheduledTime: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
    setupRealtimeSubscription();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [adminResponse, patientsResponse, medicinesResponse] = await Promise.all([
        medicationAdminAPI.getAll(),
        patientAPI.getAll(),
        medicationAPI.getAll()
      ]);
      
      if (adminResponse.success) {
        setAdministrations(adminResponse.data || []);
      }
      if (patientsResponse.success) {
        // Show ALL patients in the dropdown (not just admitted)
        setPatients(patientsResponse.data || []);
      }
      if (medicinesResponse.success) {
        // Load all medicines from pharmacy
        setMedicines(medicinesResponse.data || []);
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
      .channel('medadmin-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.medadmin:%'
      }, () => {
        loadData();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.medication:%'
      }, () => {
        // Reload medicines when pharmacy inventory changes
        medicationAPI.getAll().then(response => {
          if (response.success) {
            setMedicines(response.data || []);
          }
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddMedication = async () => {
    if (!formData.patientId || !formData.medicineId || !formData.dosage) {
      toast.error('Please select a patient, medicine, and dosage');
      return;
    }

    try {
      setSubmitting(true);
      
      // First, get the medicine details (including price)
      const medicine = medicines.find(m => m.id === formData.medicineId);
      if (!medicine) {
        toast.error('Medicine not found');
        return;
      }
      
      // Second, decrease the stock in pharmacy
      const quantity = parseInt(formData.quantity) || 1;
      const stockResponse = await medicationAPI.decreaseStock(formData.medicineId, quantity);
      
      if (!stockResponse.success) {
        toast.error(stockResponse.error || 'Failed to update stock');
        return;
      }

      // Third, record the medication administration
      const medData = {
        patientId: formData.patientId,
        patientName: formData.patientName,
        medicineId: formData.medicineId,
        medicationName: formData.medicationName,
        dosage: formData.dosage,
        quantity: formData.quantity,
        route: formData.route,
        frequency: formData.frequency,
        scheduledTime: formData.scheduledTime,
        notes: formData.notes,
        administeredDate: new Date().toLocaleDateString(),
        administeredTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        status: 'Administered',
        administeredBy: 'Current Nurse', // In production, use actual nurse name
      };

      const response = await medicationAdminAPI.create(medData);
      
      if (response.success) {
        // Fourth, create automatic billing invoice for the medication
        try {
          const medicationPrice = parseFloat(medicine.price) || 0;
          const totalPrice = medicationPrice * quantity;
          
          if (totalPrice > 0) {
            const invoiceData = {
              patientName: formData.patientName,
              patientId: formData.patientId,
              patientEmail: '', // Email can be added if available
              amount: totalPrice,
              description: `Medication: ${formData.medicationName}`,
              items: [
                {
                  description: `${formData.medicationName} - ${formData.dosage} (Qty: ${quantity})`,
                  price: totalPrice
                }
              ],
              insurance: 'No',
              insuranceProvider: '',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              date: new Date().toISOString().split('T')[0],
              status: 'Pending',
              generatedBy: 'Nurse - Medication Administration',
              linkedToMedication: response.data?.id || '',
            };
            
            const billingResponse = await invoiceAPI.create(invoiceData);
            
            if (billingResponse.success) {
              toast.success(
                `✓ Medication administered!\n✓ Pharmacy stock updated!\n✓ Billing invoice created: ₱${totalPrice.toFixed(2)}`,
                { duration: 5000 }
              );
            } else {
              toast.success(`Medication administered! Note: Billing invoice creation failed.`);
              console.error('Failed to create billing invoice:', billingResponse.error);
            }
          } else {
            toast.success(`Medication administered! ${stockResponse.message || ''}\nNote: No price set for billing.`);
          }
        } catch (billingError) {
          console.error('Error creating billing invoice:', billingError);
          toast.success(`Medication administered! Note: Billing invoice creation failed.`);
        }
        
        setShowAddDialog(false);
        resetForm();
        loadData();
      }
    } catch (error: any) {
      console.error('Error recording medication:', error);
      toast.error(error.message || 'Failed to record medication administration');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      patientName: '',
      medicineId: '',
      medicationName: '',
      dosage: '',
      quantity: '1',
      route: '',
      frequency: '',
      scheduledTime: '',
      notes: '',
    });
    setSelectedMedicine(null);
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

  const handleMedicineSelect = (medicineId: string) => {
    const medicine = medicines.find(m => m.id === medicineId);
    if (medicine) {
      setSelectedMedicine(medicine);
      setFormData({
        ...formData,
        medicineId: medicine.id,
        medicationName: medicine.name,
      });
    }
  };

  const filteredAdministrations = administrations.filter(a =>
    a.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.medicationName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayCount = administrations.filter(a => 
    a.administeredDate === new Date().toLocaleDateString()
  ).length;
  const totalAdministered = administrations.filter(a => a.status === 'Administered').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Medication Administration</h1>
          <p className="text-muted-foreground">Record and track medication administration</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Record Administration
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-2xl">{administrations.length}</p>
              </div>
              <Pill className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Meds</p>
                <p className="text-2xl">{todayCount}</p>
              </div>
              <Clock className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Administered</p>
                <p className="text-2xl">{totalAdministered}</p>
              </div>
              <Check className="size-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pharmacy Stock</p>
                <p className="text-2xl">{medicines.length}</p>
              </div>
              <Package className="size-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Medication Administration Records</CardTitle>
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
                <TableHead>Medication</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Date/Time</TableHead>
                <TableHead>Administered By</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center">
                    <Loader2 className="size-6 animate-spin inline-block" />
                  </TableCell>
                </TableRow>
              ) : filteredAdministrations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    <Pill className="size-8 mx-auto mb-2 opacity-50" />
                    <p>No medication records</p>
                    <p className="text-sm">Click "Record Administration" to add your first entry</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAdministrations.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="font-medium">{admin.patientName}</TableCell>
                    <TableCell>{admin.medicationName}</TableCell>
                    <TableCell>{admin.dosage}</TableCell>
                    <TableCell>{admin.quantity || 1}</TableCell>
                    <TableCell>{admin.route}</TableCell>
                    <TableCell>
                      {admin.administeredDate}<br/>
                      <span className="text-xs text-muted-foreground">{admin.administeredTime}</span>
                    </TableCell>
                    <TableCell>{admin.administeredBy}</TableCell>
                    <TableCell>
                      <Badge variant="default">
                        {admin.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Medication Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Record Medication Administration</DialogTitle>
            <DialogDescription>Enter medication administration details</DialogDescription>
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
            <div className="space-y-2">
              <Label htmlFor="medicine">Select Medicine from Pharmacy *</Label>
              <Select value={formData.medicineId} onValueChange={handleMedicineSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select medicine from inventory" />
                </SelectTrigger>
                <SelectContent>
                  {medicines.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No medicines in pharmacy inventory
                    </div>
                  ) : (
                    medicines.map((med) => (
                      <SelectItem 
                        key={med.id} 
                        value={med.id}
                        disabled={med.stock <= 0}
                      >
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span>{med.name}</span>
                          <span className={`text-xs ${
                            med.stock <= 0 ? 'text-red-600' : 
                            med.stock <= 50 ? 'text-orange-600' : 
                            'text-green-600'
                          }`}>
                            Stock: {med.stock}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {selectedMedicine && (
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="size-4 text-blue-600 dark:text-blue-400" />
                    <div className="flex-1">
                      <p className="font-medium text-blue-900 dark:text-blue-100">
                        {selectedMedicine.name} - {selectedMedicine.category}
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        Available: {selectedMedicine.stock} units | 
                        Manufacturer: {selectedMedicine.manufacturer || 'N/A'}
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                        <strong>Price per unit: ₱{parseFloat(selectedMedicine.price || 0).toFixed(2)}</strong>
                        {formData.quantity && parseInt(formData.quantity) > 0 && (
                          <span className="ml-2">
                            | Total Bill: ₱{(parseFloat(selectedMedicine.price || 0) * parseInt(formData.quantity)).toFixed(2)}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage *</Label>
                <Input
                  id="dosage"
                  placeholder="e.g., 500mg"
                  value={formData.dosage}
                  onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="route">Route</Label>
                <Select value={formData.route} onValueChange={(value) => setFormData({ ...formData, route: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select route" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Oral">Oral</SelectItem>
                    <SelectItem value="IV">Intravenous (IV)</SelectItem>
                    <SelectItem value="IM">Intramuscular (IM)</SelectItem>
                    <SelectItem value="SC">Subcutaneous (SC)</SelectItem>
                    <SelectItem value="Topical">Topical</SelectItem>
                    <SelectItem value="Inhalation">Inhalation</SelectItem>
                    <SelectItem value="Rectal">Rectal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Select value={formData.frequency} onValueChange={(value) => setFormData({ ...formData, frequency: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Once">Once</SelectItem>
                    <SelectItem value="BID">BID (Twice daily)</SelectItem>
                    <SelectItem value="TID">TID (Three times daily)</SelectItem>
                    <SelectItem value="QID">QID (Four times daily)</SelectItem>
                    <SelectItem value="PRN">PRN (As needed)</SelectItem>
                    <SelectItem value="STAT">STAT (Immediately)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledTime">Scheduled Time</Label>
                <Input
                  id="scheduledTime"
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any reactions, observations, or additional notes..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddMedication} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Record Administration'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}