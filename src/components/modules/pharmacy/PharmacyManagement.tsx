import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '../../ui/dialog';
import { Pill, Package, AlertTriangle, Plus, Edit, Eye, Search, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { toast } from 'sonner';
import { medicationAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { formatPeso, PESO_SYMBOL } from '../../../utils/currency';

export function PharmacyManagement() {
  const [medications, setMedications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    stock: '',
    minStock: '',
    price: '',
    manufacturer: '',
    expiryDate: '',
    batchNumber: '',
  });

  useEffect(() => {
    loadMedications();
    setupRealtimeSubscription();
  }, []);

  const loadMedications = async () => {
    try {
      setLoading(true);
      const response = await medicationAPI.getAll();
      if (response.success) {
        setMedications(response.data || []);
      }
    } catch (error) {
      console.error('Error loading medications:', error);
      toast.error('Failed to load medications');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('medication-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.medication:%'
      }, () => {
        loadMedications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddMedication = async () => {
    if (!formData.name || !formData.category || !formData.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const medicationData = {
        name: formData.name,
        category: formData.category,
        stock: parseInt(formData.stock),
        minStock: parseInt(formData.minStock) || 100,
        price: parseFloat(formData.price) || 0,
        manufacturer: formData.manufacturer,
        expiryDate: formData.expiryDate,
        batchNumber: formData.batchNumber,
        status: parseInt(formData.stock) > parseInt(formData.minStock || '100') ? 'In Stock' : 
                parseInt(formData.stock) > 50 ? 'Low Stock' : 'Critical',
      };

      const response = await medicationAPI.create(medicationData);
      
      if (response.success) {
        toast.success('Medication added successfully!');
        setShowAddDialog(false);
        resetForm();
        loadMedications();
      }
    } catch (error) {
      console.error('Error adding medication:', error);
      toast.error('Failed to add medication');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateMedication = async () => {
    if (!selectedMedication) return;

    try {
      setSubmitting(true);
      const updatedData = {
        name: formData.name,
        category: formData.category,
        stock: parseInt(formData.stock),
        minStock: parseInt(formData.minStock) || 100,
        price: parseFloat(formData.price) || 0,
        manufacturer: formData.manufacturer,
        expiryDate: formData.expiryDate,
        batchNumber: formData.batchNumber,
        status: parseInt(formData.stock) > parseInt(formData.minStock || '100') ? 'In Stock' : 
                parseInt(formData.stock) > 50 ? 'Low Stock' : 'Critical',
      };

      const response = await medicationAPI.update(selectedMedication.id, updatedData);
      
      if (response.success) {
        toast.success('Medication updated successfully!');
        setShowEditDialog(false);
        resetForm();
        loadMedications();
      }
    } catch (error) {
      console.error('Error updating medication:', error);
      toast.error('Failed to update medication');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      stock: '',
      minStock: '',
      price: '',
      manufacturer: '',
      expiryDate: '',
      batchNumber: '',
    });
    setSelectedMedication(null);
  };

  const handleViewMedication = (medication: any) => {
    setSelectedMedication(medication);
    setShowViewDialog(true);
  };

  const handleEditMedication = (medication: any) => {
    setSelectedMedication(medication);
    setFormData({
      name: medication.name || '',
      category: medication.category || '',
      stock: medication.stock?.toString() || '',
      minStock: medication.minStock?.toString() || '',
      price: medication.price?.toString() || '',
      manufacturer: medication.manufacturer || '',
      expiryDate: medication.expiryDate || '',
      batchNumber: medication.batchNumber || '',
    });
    setShowEditDialog(true);
  };

  const filteredMedications = medications.filter(med => 
    med.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalMedications = medications.length;
  const inStock = medications.filter(m => m.status === 'In Stock').length;
  const lowStock = medications.filter(m => m.status === 'Low Stock' || m.status === 'Critical').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Pharmacy Management</h1>
          <p className="text-muted-foreground">Inventory tracking, dispensing, and prescription verification</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Add Medication
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Medications</p>
                <p className="text-2xl">{totalMedications}</p>
              </div>
              <Pill className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Stock</p>
                <p className="text-2xl">{inStock}</p>
              </div>
              <Package className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-2xl">{lowStock}</p>
              </div>
              <AlertTriangle className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Today's Dispensed</p>
              <p className="text-2xl">145</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Medication Inventory</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search medications..."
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
                <TableHead>Code</TableHead>
                <TableHead>Medication Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Min Stock</TableHead>
                <TableHead>Price</TableHead>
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
              ) : filteredMedications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No medications found. Click "Add Medication" to add your first item.
                  </TableCell>
                </TableRow>
              ) : (
                filteredMedications.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-sm">{item.id}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>{item.stock}</TableCell>
                    <TableCell>{item.minStock}</TableCell>
                    <TableCell>{formatPeso(item.price || 0)}</TableCell>
                    <TableCell>
                      <Badge variant={
                        item.status === 'Critical' ? 'destructive' :
                        item.status === 'Low Stock' ? 'secondary' : 'default'
                      }>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleViewMedication(item)}>
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditMedication(item)}>
                          <Edit className="size-4" />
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

      {/* Add Medication Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Medication</DialogTitle>
            <DialogDescription>Enter medication details to add to inventory</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Medication Name *</Label>
                <Input
                  id="name"
                  placeholder="Paracetamol 500mg"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Analgesic">Analgesic</SelectItem>
                    <SelectItem value="Antibiotic">Antibiotic</SelectItem>
                    <SelectItem value="Antiviral">Antiviral</SelectItem>
                    <SelectItem value="NSAID">NSAID</SelectItem>
                    <SelectItem value="Antihistamine">Antihistamine</SelectItem>
                    <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Qty *</Label>
                <Input
                  id="stock"
                  type="number"
                  placeholder="500"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock">Min Stock</Label>
                <Input
                  id="minStock"
                  type="number"
                  placeholder="100"
                  value={formData.minStock}
                  onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="2.50"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manufacturer">Manufacturer</Label>
              <Input
                id="manufacturer"
                placeholder="Pharma Corp"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="batchNumber">Batch Number</Label>
                <Input
                  id="batchNumber"
                  placeholder="BATCH-2024-001"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddMedication} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Add Medication'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Medication Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Medication</DialogTitle>
            <DialogDescription>Update medication details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Medication Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Analgesic">Analgesic</SelectItem>
                    <SelectItem value="Antibiotic">Antibiotic</SelectItem>
                    <SelectItem value="Antiviral">Antiviral</SelectItem>
                    <SelectItem value="NSAID">NSAID</SelectItem>
                    <SelectItem value="Antihistamine">Antihistamine</SelectItem>
                    <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-stock">Stock Qty</Label>
                <Input
                  id="edit-stock"
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-minStock">Min Stock</Label>
                <Input
                  id="edit-minStock"
                  type="number"
                  value={formData.minStock}
                  onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-price">Price ($)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-manufacturer">Manufacturer</Label>
              <Input
                id="edit-manufacturer"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-expiryDate">Expiry Date</Label>
                <Input
                  id="edit-expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-batchNumber">Batch Number</Label>
                <Input
                  id="edit-batchNumber"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateMedication} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Medication Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Medication Details</DialogTitle>
            <DialogDescription>{selectedMedication?.name}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Medication ID</Label>
                <p className="font-mono">{selectedMedication?.id}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Category</Label>
                <p>{selectedMedication?.category}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-muted-foreground">Stock</Label>
                <p>{selectedMedication?.stock}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Min Stock</Label>
                <p>{selectedMedication?.minStock}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Price</Label>
                <p>{formatPeso(selectedMedication?.price || 0)}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Manufacturer</Label>
              <p>{selectedMedication?.manufacturer || 'N/A'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Expiry Date</Label>
                <p>{selectedMedication?.expiryDate || 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Batch Number</Label>
                <p>{selectedMedication?.batchNumber || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <Badge variant={
                selectedMedication?.status === 'Critical' ? 'destructive' :
                selectedMedication?.status === 'Low Stock' ? 'secondary' : 'default'
              }>
                {selectedMedication?.status}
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