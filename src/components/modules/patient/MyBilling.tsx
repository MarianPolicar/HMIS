import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { DollarSign, Search, Loader2, Eye, CreditCard } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { toast } from 'sonner';
import { invoiceAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { formatPeso, formatPesoK } from '../../../utils/currency';

export function MyBilling({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    loadInvoices();
    setupRealtimeSubscription();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceAPI.getAll();
      
      if (response.success) {
        // Filter invoices for this patient
        const patientInvoices = (response.data || []).filter(
          (invoice: any) => invoice.patientId === patientId || invoice.patientName === patientName
        );
        setInvoices(patientInvoices);
      }
    } catch (error) {
      console.error('Error loading invoices:', error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('patient-invoices-changes')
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

  const handleViewInvoice = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowViewDialog(true);
  };

  const handlePayInvoice = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowPaymentDialog(true);
  };

  const handleProcessPayment = async () => {
    if (!selectedInvoice) return;

    try {
      setProcessingPayment(true);
      
      // Update invoice status to Paid
      const response = await invoiceAPI.update(selectedInvoice.id, {
        status: 'Paid',
        paymentDate: new Date().toISOString(),
      });
      
      if (response.success) {
        toast.success('Payment processed successfully!');
        setShowPaymentDialog(false);
        setSelectedInvoice(null);
        loadInvoices();
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Failed to process payment');
    } finally {
      setProcessingPayment(false);
    }
  };

  const filteredInvoices = invoices.filter(invoice =>
    invoice.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalAmount = invoices.reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0);
  const pendingAmount = invoices
    .filter(inv => inv.status === 'Pending')
    .reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0);
  const paidAmount = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">My Billing</h1>
          <p className="text-muted-foreground">View and manage your medical bills</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Bills</p>
              <p className="text-2xl">{invoices.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl">{formatPeso(totalAmount)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl text-orange-500">{formatPeso(pendingAmount)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Paid</p>
              <p className="text-2xl text-green-500">{formatPeso(paidAmount)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {pendingAmount > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <DollarSign className="size-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-medium text-orange-900">Outstanding Balance</p>
                <p className="text-sm text-orange-700">
                  You have {formatPeso(pendingAmount)} in pending bills. Please make payment to avoid late fees.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Billing History</CardTitle>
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
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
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
              ) : filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No invoices found. Your billing information will appear here.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-sm">{invoice.id}</TableCell>
                    <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                    <TableCell>{invoice.description}</TableCell>
                    <TableCell className="font-medium">{formatPeso(parseFloat(invoice.amount))}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invoice.status === 'Paid' ? 'default' :
                          invoice.status === 'Overdue' ? 'destructive' :
                          'secondary'
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          View
                        </Button>
                        {invoice.status !== 'Paid' && (
                          <Button
                            size="sm"
                            onClick={() => handlePayInvoice(invoice)}
                          >
                            Pay Now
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

      {/* View Invoice Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>{selectedInvoice?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Invoice Date</Label>
                <p>{selectedInvoice?.date ? new Date(selectedInvoice.date).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Due Date</Label>
                <p>{selectedInvoice?.dueDate ? new Date(selectedInvoice.dueDate).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Description</Label>
              <p className="whitespace-pre-wrap">{selectedInvoice?.description}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Amount</Label>
              <p className="text-2xl font-medium">{formatPeso(selectedInvoice?.amount ? parseFloat(selectedInvoice.amount) : 0)}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <Badge
                variant={
                  selectedInvoice?.status === 'Paid' ? 'default' :
                  selectedInvoice?.status === 'Overdue' ? 'destructive' :
                  'secondary'
                }
              >
                {selectedInvoice?.status}
              </Badge>
            </div>
            {selectedInvoice?.paymentDate && (
              <div>
                <Label className="text-muted-foreground">Payment Date</Label>
                <p>{new Date(selectedInvoice.paymentDate).toLocaleDateString()}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>Close</Button>
            {selectedInvoice?.status !== 'Paid' && (
              <Button onClick={() => {
                setShowViewDialog(false);
                handlePayInvoice(selectedInvoice);
              }}>
                Pay Now
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>Complete payment for invoice {selectedInvoice?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Invoice Amount:</span>
                <span className="text-2xl font-medium">
                  {formatPeso(selectedInvoice?.amount ? parseFloat(selectedInvoice.amount) : 0)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{selectedInvoice?.description}</p>
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="h-auto py-4">
                  <CreditCard className="size-6" />
                </Button>
                <Button variant="outline" className="h-auto py-4">
                  <DollarSign className="size-6" />
                </Button>
                <Button variant="outline" className="h-auto py-4">
                  💳
                </Button>
              </div>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                <strong>Note:</strong> This is a demo payment system. In production, this would integrate with a real payment gateway.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>Cancel</Button>
            <Button onClick={handleProcessPayment} disabled={processingPayment}>
              {processingPayment ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}