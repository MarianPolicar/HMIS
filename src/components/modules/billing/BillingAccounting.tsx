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
import { DollarSign, FileText, CreditCard, TrendingUp, Plus, Edit, Eye, Search, Loader2, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { toast } from 'sonner';
import { invoiceAPI, patientAPI, activityAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { formatPeso, formatPesoK, PESO_SYMBOL } from '../../../utils/currency';

export function BillingAccounting() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    patientEmail: '',
    amount: '',
    description: '',
    items: [] as Array<{ description: string; price: number }>,
    insurance: 'No',
    insuranceProvider: '',
    dueDate: '',
  });

  const [itemInput, setItemInput] = useState({ description: '', price: '' });

  useEffect(() => {
    loadInvoices();
    loadPatients();
    setupRealtimeSubscription();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceAPI.getAll();
      if (response.success) {
        setInvoices(response.data || []);
      }
    } catch (error) {
      console.error('Error loading invoices:', error);
      toast.error('Failed to load invoices');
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
      .channel('invoice-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.invoice:%'
      }, () => {
        loadInvoices();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const addItem = () => {
    if (itemInput.description && itemInput.price) {
      const newItems = [...formData.items, {
        description: itemInput.description,
        price: parseFloat(itemInput.price)
      }];
      setFormData({ ...formData, items: newItems });
      setItemInput({ description: '', price: '' });
    }
  };

  const removeItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.price, 0);
  };

  const handleCreateInvoice = async () => {
    if (!formData.patientId || formData.items.length === 0) {
      toast.error('Please select a patient and add at least one item');
      return;
    }

    try {
      setSubmitting(true);
      const totalAmount = calculateTotal();
      
      const invoiceData = {
        patientName: formData.patientName,
        patientId: formData.patientId,
        patientEmail: formData.patientEmail,
        amount: totalAmount,
        description: formData.description,
        items: formData.items,
        insurance: formData.insurance,
        insuranceProvider: formData.insuranceProvider,
        dueDate: formData.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
      };

      const response = await invoiceAPI.create(invoiceData);
      
      if (response.success) {
        // Create notification for the patient
        try {
          await activityAPI.create({
            type: 'invoice_created',
            title: 'New Invoice Created',
            message: `A new invoice of ${formatPeso(totalAmount)} has been generated for your account. Due date: ${invoiceData.dueDate}`,
            userId: formData.patientId,
            metadata: {
              invoiceId: response.data.id,
              amount: totalAmount,
              dueDate: invoiceData.dueDate,
              patientName: formData.patientName,
            },
          });
          console.log('✅ Patient notified about new invoice');
        } catch (notifError) {
          console.error('Error creating notification:', notifError);
          // Don't fail the whole operation if notification fails
        }
        
        toast.success('Invoice created successfully and patient notified!');
        setShowAddDialog(false);
        resetForm();
        loadInvoices();
      }
    } catch (error) {
      console.error('Error creating invoice:', error);
      toast.error('Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateInvoice = async () => {
    if (!selectedInvoice) return;

    try {
      setSubmitting(true);
      const totalAmount = calculateTotal();
      
      const updatedData = {
        patientName: formData.patientName,
        patientId: formData.patientId,
        patientEmail: formData.patientEmail,
        amount: totalAmount,
        description: formData.description,
        items: formData.items,
        insurance: formData.insurance,
        insuranceProvider: formData.insuranceProvider,
        dueDate: formData.dueDate,
        status: selectedInvoice.status,
      };

      const response = await invoiceAPI.update(selectedInvoice.id, updatedData);
      
      if (response.success) {
        toast.success('Invoice updated successfully!');
        setShowEditDialog(false);
        resetForm();
        loadInvoices();
      }
    } catch (error) {
      console.error('Error updating invoice:', error);
      toast.error('Failed to update invoice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsPaid = async (invoice: any) => {
    try {
      const response = await invoiceAPI.update(invoice.id, { ...invoice, status: 'Paid' });
      if (response.success) {
        toast.success('Invoice marked as paid!');
        loadInvoices();
      }
    } catch (error) {
      toast.error('Failed to update invoice status');
    }
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientId: '',
      patientEmail: '',
      amount: '',
      description: '',
      items: [],
      insurance: 'No',
      insuranceProvider: '',
      dueDate: '',
    });
    setItemInput({ description: '', price: '' });
    setSelectedInvoice(null);
  };

  const handleViewInvoice = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowViewDialog(true);
  };

  const handleEditInvoice = (invoice: any) => {
    setSelectedInvoice(invoice);
    setFormData({
      patientName: invoice.patientName || '',
      patientId: invoice.patientId || '',
      patientEmail: invoice.patientEmail || '',
      amount: invoice.amount?.toString() || '',
      description: invoice.description || '',
      items: invoice.items || [],
      insurance: invoice.insurance || 'No',
      insuranceProvider: invoice.insuranceProvider || '',
      dueDate: invoice.dueDate || '',
    });
    setShowEditDialog(true);
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRevenue = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + (inv.amount || 0), 0);
  
  const pendingCount = invoices.filter(inv => inv.status === 'Pending').length;
  const outstanding = invoices
    .filter(inv => inv.status !== 'Paid')
    .reduce((sum, inv) => sum + (inv.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Billing & Accounting</h1>
          <p className="text-muted-foreground">Automated billing, insurance claims, and payment tracking</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Create Invoice
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl">{formatPesoK(totalRevenue)}</p>
              </div>
              <DollarSign className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Bills</p>
                <p className="text-2xl">{pendingCount}</p>
              </div>
              <FileText className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Outstanding</p>
                <p className="text-2xl">{formatPesoK(outstanding)}</p>
              </div>
              <CreditCard className="size-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
                <p className="text-2xl">{invoices.length}</p>
              </div>
              <TrendingUp className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Invoices</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search invoices..."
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
                <TableHead>Invoice ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Insurance</TableHead>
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
              ) : filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No invoices found. Click "Create Invoice" to add your first invoice.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-sm">{invoice.id}</TableCell>
                    <TableCell className="font-medium">{invoice.patientName}</TableCell>
                    <TableCell>{invoice.date}</TableCell>
                    <TableCell>{formatPeso(invoice.amount)}</TableCell>
                    <TableCell>{invoice.insurance}</TableCell>
                    <TableCell>
                      <Badge variant={
                        invoice.status === 'Paid' ? 'default' :
                        invoice.status === 'Overdue' ? 'destructive' : 'secondary'
                      }>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleViewInvoice(invoice)}>
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditInvoice(invoice)}>
                          <Edit className="size-4" />
                        </Button>
                        {invoice.status === 'Pending' && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleMarkAsPaid(invoice)}
                          >
                            Mark Paid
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

      {/* Create Invoice Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Invoice</DialogTitle>
            <DialogDescription>Generate a new invoice for patient billing</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="patient">Select Patient *</Label>
              <Select
                value={formData.patientId}
                onValueChange={(value) => {
                  const selectedPatient = patients.find(p => p.id === value);
                  if (selectedPatient) {
                    setFormData({
                      ...formData,
                      patientId: selectedPatient.id,
                      patientName: selectedPatient.name || `${selectedPatient.firstName} ${selectedPatient.lastName}`,
                      patientEmail: selectedPatient.email || '',
                    });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a patient..." />
                </SelectTrigger>
                <SelectContent>
                  {patients.length === 0 ? (
                    <SelectItem value="no-patients" disabled>No patients available</SelectItem>
                  ) : (
                    patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name || `${patient.firstName} ${patient.lastName}`} - {patient.id}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {formData.patientName && (
                <p className="text-sm text-muted-foreground">
                  Selected: {formData.patientName} ({formData.patientId})
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Invoice Items *</Label>
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Item description"
                    value={itemInput.description}
                    onChange={(e) => setItemInput({ ...itemInput, description: e.target.value })}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={itemInput.price}
                    onChange={(e) => setItemInput({ ...itemInput, price: e.target.value })}
                    className="w-32"
                  />
                  <Button type="button" onClick={addItem}>Add</Button>
                </div>
                
                {formData.items.length > 0 && (
                  <div className="space-y-2">
                    {formData.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                        <span>{item.description}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{formatPeso(item.price)}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 border-t font-bold">
                      <span>Total:</span>
                      <span>{formatPeso(calculateTotal())}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Additional notes..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="insurance">Insurance</Label>
                <Select value={formData.insurance} onValueChange={(value) => setFormData({ ...formData, insurance: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="insuranceProvider">Insurance Provider</Label>
                <Input
                  id="insuranceProvider"
                  placeholder="Blue Cross"
                  value={formData.insuranceProvider}
                  onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                  disabled={formData.insurance === 'No'}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateInvoice} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Create Invoice'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Invoice Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Invoice</DialogTitle>
            <DialogDescription>Update invoice details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-patientName">Patient Name</Label>
                <Input
                  id="edit-patientName"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-patientId">Patient ID</Label>
                <Input
                  id="edit-patientId"
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Invoice Items</Label>
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Item description"
                    value={itemInput.description}
                    onChange={(e) => setItemInput({ ...itemInput, description: e.target.value })}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={itemInput.price}
                    onChange={(e) => setItemInput({ ...itemInput, price: e.target.value })}
                    className="w-32"
                  />
                  <Button type="button" onClick={addItem}>Add</Button>
                </div>
                
                {formData.items.length > 0 && (
                  <div className="space-y-2">
                    {formData.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                        <span>{item.description}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{formatPeso(item.price)}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 border-t font-bold">
                      <span>Total:</span>
                      <span>{formatPeso(calculateTotal())}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Insurance</Label>
                <Select value={formData.insurance} onValueChange={(value) => setFormData({ ...formData, insurance: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Insurance Provider</Label>
                <Input
                  value={formData.insuranceProvider}
                  onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                  disabled={formData.insurance === 'No'}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateInvoice} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Invoice Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>Invoice #{selectedInvoice?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedInvoice?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p>{selectedInvoice?.patientId || 'N/A'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Date</Label>
                <p>{selectedInvoice?.date}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Due Date</Label>
                <p>{selectedInvoice?.dueDate || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Items</Label>
              <div className="mt-2 space-y-2">
                {selectedInvoice?.items?.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between p-2 bg-muted rounded">
                    <span>{item.description}</span>
                    <span className="font-medium">{formatPeso(item.price)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t font-bold">
                  <span>Total:</span>
                  <span>{formatPeso(selectedInvoice?.amount)}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Insurance</Label>
                <p>{selectedInvoice?.insurance}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Provider</Label>
                <p>{selectedInvoice?.insuranceProvider || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <div className="mt-1">
                <Badge variant={
                  selectedInvoice?.status === 'Paid' ? 'default' :
                  selectedInvoice?.status === 'Overdue' ? 'destructive' : 'secondary'
                }>
                  {selectedInvoice?.status}
                </Badge>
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