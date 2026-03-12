import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Search, Eye, Pill, Loader2 } from 'lucide-react';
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
import { medicationAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function MyPrescriptions({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);

  useEffect(() => {
    loadPrescriptions();
    setupRealtimeSubscription();
  }, []);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await medicationAPI.getAll();
      
      if (response.success) {
        // Filter prescriptions for this patient
        const patientPrescriptions = (response.data || []).filter(
          (med: any) => med.patientId === patientId || med.patientName === patientName
        );
        setPrescriptions(patientPrescriptions);
      }
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('patient-prescriptions-changes')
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

  const handleViewPrescription = (prescription: any) => {
    setSelectedPrescription(prescription);
    setShowViewDialog(true);
  };

  const filteredPrescriptions = prescriptions.filter(prescription =>
    prescription.medicationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prescription.prescribedBy?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prescription.id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activePrescriptions = prescriptions.filter(p => p.status === 'Active').length;
  const completedPrescriptions = prescriptions.filter(p => p.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">My Prescriptions</h1>
          <p className="text-muted-foreground">View your medication prescriptions</p>
        </div>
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
              <p className="text-2xl text-green-500">{activePrescriptions}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl text-blue-500">{completedPrescriptions}</p>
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
                <TableHead>Medication</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Prescribed By</TableHead>
                <TableHead>Date</TableHead>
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
                    No prescriptions found. Your prescriptions will appear here after doctor visits.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPrescriptions.map((prescription) => (
                  <TableRow key={prescription.id}>
                    <TableCell className="font-mono text-sm">{prescription.id}</TableCell>
                    <TableCell className="font-medium">{prescription.medicationName}</TableCell>
                    <TableCell>{prescription.dosage}</TableCell>
                    <TableCell>{prescription.prescribedBy}</TableCell>
                    <TableCell>
                      {prescription.prescriptionDate 
                        ? new Date(prescription.prescriptionDate).toLocaleDateString()
                        : 'N/A'}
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

      {/* View Prescription Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Prescription Details</DialogTitle>
            <DialogDescription>{selectedPrescription?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label className="text-muted-foreground">Medication</Label>
              <p className="font-medium text-lg">{selectedPrescription?.medicationName}</p>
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
              <p className="whitespace-pre-wrap">{selectedPrescription?.instructions || 'Take as directed by your doctor'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Prescribed By</Label>
                <p>{selectedPrescription?.prescribedBy}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Date</Label>
                <p>
                  {selectedPrescription?.prescriptionDate 
                    ? new Date(selectedPrescription.prescriptionDate).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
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
