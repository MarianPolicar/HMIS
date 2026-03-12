import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Search, Eye, FileText, Loader2 } from 'lucide-react';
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
import { emrAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function MyMedicalRecords({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  useEffect(() => {
    loadRecords();
    setupRealtimeSubscription();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const response = await emrAPI.getAll();
      
      if (response.success) {
        // Filter records for this patient
        const patientRecords = (response.data || []).filter(
          (record: any) => record.patientId === patientId || record.patientName === patientName
        );
        setRecords(patientRecords);
      }
    } catch (error) {
      console.error('Error loading medical records:', error);
      toast.error('Failed to load medical records');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('patient-records-changes')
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

  const handleViewRecord = (record: any) => {
    setSelectedRecord(record);
    setShowViewDialog(true);
  };

  const filteredRecords = records.filter(record =>
    record.doctor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">My Medical Records</h1>
          <p className="text-muted-foreground">View your complete medical history</p>
        </div>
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
              <p className="text-sm text-muted-foreground">This Year</p>
              <p className="text-2xl text-blue-500">
                {records.filter(r => {
                  const recordDate = new Date(r.recordDate);
                  const thisYear = new Date().getFullYear();
                  return recordDate.getFullYear() === thisYear;
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Last Visit</p>
              <p className="text-sm">
                {records.length > 0 
                  ? new Date(records[0].recordDate).toLocaleDateString()
                  : 'No visits yet'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Medical History</CardTitle>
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
                <TableHead>Date</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Diagnosis</TableHead>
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
                    No medical records found. Your records will appear here after doctor visits.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-sm">{record.id}</TableCell>
                    <TableCell>{new Date(record.recordDate).toLocaleDateString()}</TableCell>
                    <TableCell className="font-medium">{record.doctor}</TableCell>
                    <TableCell>{record.diagnosis}</TableCell>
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
                <Label className="text-muted-foreground">Doctor</Label>
                <p className="font-medium">{selectedRecord?.doctor}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Record Date</Label>
                <p>{selectedRecord?.recordDate ? new Date(selectedRecord.recordDate).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Diagnosis</Label>
              <p className="font-medium">{selectedRecord?.diagnosis}</p>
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
              <Label className="text-muted-foreground">Medications Prescribed</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.medications || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Additional Notes</Label>
              <p className="whitespace-pre-wrap">{selectedRecord?.notes || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Follow-up Date</Label>
              <p>{selectedRecord?.followUpDate ? new Date(selectedRecord.followUpDate).toLocaleDateString() : 'No follow-up scheduled'}</p>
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
