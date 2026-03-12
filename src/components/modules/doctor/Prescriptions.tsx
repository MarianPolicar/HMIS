import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Badge } from '../../ui/badge';
import { Search, Plus, Eye, Pill, Loader2, Package } from 'lucide-react';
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
import { medicationAPI, patientAPI, invoiceAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function Prescriptions({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);

  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    medicineId: '',
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
    quantity: '1',
  });

  useEffect(() => {
    loadPrescriptions();
    loadPatients();
    loadMedicines();
    setupRealtimeSubscription();
  }, []);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await medicationAPI.getAll();
      
      if (response.success) {
        // Filter prescriptions created by this doctor
        const doctorPrescriptions = (response.data || []).filter(
          (med: any) => med.prescribedBy === doctorName || med.doctorId === doctorId
        );
        setPrescriptions(doctorPrescriptions);
      }
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      toast.error('Failed to load prescriptions');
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

  const loadMedicines = async () => {
    try {
      const response = await medicationAPI.getAll();
      if (response.success) {
        // Filter to get only actual medicines (not prescriptions)
        // Prescriptions have 'prescribedBy' field, medicines don't
        const actualMedicines = (response.data || []).filter(
          (item: any) => !item.prescribedBy && !item.doctorId
        );
        setMedicines(actualMedicines);
      }
    } catch (error) {
      console.error('Error loading medicines:', error);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('doctor-prescriptions-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.medication:%'
      }, () => {
        loadPrescriptions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddPrescription = async () => {
    if (!formData.patientId || !formData.medicationName || !formData.dosage) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.medicineId || !selectedMedicine) {
      toast.error('Please select a valid medication from pharmacy');
      return;
    }

    try {
      setSubmitting(true);
      
      // Step 1: Decrease pharmacy stock
      const quantity = parseInt(formData.quantity) || 1;
      const stockResponse = await medicationAPI.decreaseStock(formData.medicineId, quantity);
      
      if (!stockResponse.success) {
        toast.error(stockResponse.error || 'Failed to update pharmacy stock');
        return;
      }

      // Step 2: Create prescription record
      const prescriptionData = {
        ...formData,
        doctorId: doctorId,
        prescribedBy: doctorName,
        prescriptionDate: new Date().toISOString(),
        status: 'Active',
      };

      const response = await medicationAPI.create(prescriptionData);
      
      if (response.success) {
        // Step 3: Create automatic billing invoice
        try {
          const medicationPrice = parseFloat(selectedMedicine.price) || 0;
          const totalPrice = medicationPrice * quantity;
          
          if (totalPrice > 0) {
            const invoiceData = {
              patientName: formData.patientName,
              patientId: formData.patientId,
              patientEmail: '',
              amount: totalPrice,
              description: `Prescription: ${formData.medicationName}`,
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
              generatedBy: `Doctor - Prescription by ${doctorName}`,
              linkedToPrescription: response.data?.id || '',
            };
            
            const billingResponse = await invoiceAPI.create(invoiceData);
            
            if (billingResponse.success) {
              toast.success(
                `✓ Prescription created!\n✓ Pharmacy stock updated!\n✓ Billing invoice created: ₱${totalPrice.toFixed(2)}`,
                { duration: 5000 }
              );
            } else {
              toast.success(`Prescription created! Note: Billing invoice creation failed.`);
              console.error('Failed to create billing invoice:', billingResponse.error);
            }
          } else {
            toast.success(`Prescription created! ${stockResponse.message || ''}\nNote: No price set for billing.`);
          }
        } catch (billingError) {
          console.error('Error creating billing invoice:', billingError);
          toast.success(`Prescription created! Note: Billing invoice creation failed.`);
        }
        
        setShowAddDialog(false);
        resetForm();
        loadPrescriptions();
      }
    } catch (error: any) {
      console.error('Error creating prescription:', error);
      toast.error(error.message || 'Failed to create prescription');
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

  const resetForm = () => {
    setFormData({
      patientId: '',
      patientName: '',
      medicineId: '',
      medicationName: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
      quantity: '1',
    });
    setSelectedMedicine(null);
  };

  const handleViewPrescription = (prescription: any) => {
    setSelectedPrescription(prescription);
    setShowViewDialog(true);
  };

  const filteredPrescriptions = prescriptions.filter(prescription =>
    prescription.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prescription.medicationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prescription.id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Prescriptions</h1>
          <p className="text-muted-foreground">Create and manage patient prescriptions</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          New Prescription
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Prescriptions</p>
              <p className="text-2xl">{prescriptions.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Active</p>
              <p className="text-2xl text-green-500">
                {prescriptions.filter(p => p.status === 'Active').length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl text-blue-500">
                {prescriptions.filter(p => {
                  const prescDate = new Date(p.prescriptionDate);
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return prescDate >= weekAgo;
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Prescription History</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search prescriptions..."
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
                <TableHead>Prescription ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Medication</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Date Prescribed</TableHead>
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
              ) : filteredPrescriptions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No prescriptions found. Click "New Prescription" to create your first prescription.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPrescriptions.map((prescription) => (
                  <TableRow key={prescription.id}>
                    <TableCell className="font-mono text-sm">{prescription.id}</TableCell>
                    <TableCell className="font-medium">{prescription.patientName}</TableCell>
                    <TableCell>{prescription.medicationName}</TableCell>
                    <TableCell>{prescription.dosage}</TableCell>
                    <TableCell>
                      {prescription.prescriptionDate ? new Date(prescription.prescriptionDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={prescription.status === 'Active' ? 'default' : 'secondary'}>
                        {prescription.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewPrescription(prescription)}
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

      {/* Add Prescription Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create Prescription</DialogTitle>
            <DialogDescription>Enter prescription details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="medicationName">Medication Name *</Label>
                <Select value={formData.medicineId} onValueChange={handleMedicineSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select medication" />
                  </SelectTrigger>
                  <SelectContent>
                    {medicines.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        No medicines in pharmacy inventory
                      </div>
                    ) : (
                      medicines.map(medicine => (
                        <SelectItem 
                          key={medicine.id} 
                          value={medicine.id}
                          disabled={medicine.stock <= 0}
                        >
                          <div className="flex items-center justify-between gap-3 w-full">
                            <span>{medicine.name}</span>
                            <span className={`text-xs ${
                              medicine.stock <= 0 ? 'text-red-600' : 
                              medicine.stock <= 50 ? 'text-orange-600' : 
                              'text-green-600'
                            }`}>
                              Stock: {medicine.stock}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {selectedMedicine && (
                  <div className="mt-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                    <div className="flex items-center gap-2 text-sm">
                      <Package className="size-4 text-green-600 dark:text-green-400" />
                      <div className="flex-1">
                        <p className="font-medium text-green-900 dark:text-green-100">
                          {selectedMedicine.name} - {selectedMedicine.category}
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-300">
                          Available: {selectedMedicine.stock} units | 
                          Manufacturer: {selectedMedicine.manufacturer || 'N/A'}
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-300 mt-1">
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
              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage *</Label>
                <Input
                  id="dosage"
                  placeholder="e.g., 500mg"
                  value={formData.dosage}
                  onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                />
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
                    <SelectItem value="Once daily">Once daily</SelectItem>
                    <SelectItem value="Twice daily">Twice daily</SelectItem>
                    <SelectItem value="Three times daily">Three times daily</SelectItem>
                    <SelectItem value="Four times daily">Four times daily</SelectItem>
                    <SelectItem value="Every 4 hours">Every 4 hours</SelectItem>
                    <SelectItem value="Every 6 hours">Every 6 hours</SelectItem>
                    <SelectItem value="As needed">As needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  placeholder="e.g., 7 days"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                placeholder="e.g., 30 tablets"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="Special instructions for the patient"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddPrescription} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Create Prescription'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Prescription Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Prescription Details</DialogTitle>
            <DialogDescription>{selectedPrescription?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedPrescription?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono text-sm">{selectedPrescription?.patientId}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Medication</Label>
              <p className="font-medium">{selectedPrescription?.medicationName}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Dosage</Label>
                <p>{selectedPrescription?.dosage}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Frequency</Label>
                <p>{selectedPrescription?.frequency || 'N/A'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Duration</Label>
                <p>{selectedPrescription?.duration || 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Quantity</Label>
                <p>{selectedPrescription?.quantity || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Instructions</Label>
              <p className="whitespace-pre-wrap">{selectedPrescription?.instructions || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Prescribed Date</Label>
              <p>
                {selectedPrescription?.prescriptionDate 
                  ? new Date(selectedPrescription.prescriptionDate).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <Badge variant={selectedPrescription?.status === 'Active' ? 'default' : 'secondary'}>
                {selectedPrescription?.status || 'Active'}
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