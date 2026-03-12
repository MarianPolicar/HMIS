import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Search, Eye, FlaskConical, Loader2 } from 'lucide-react';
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
import { labTestAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function LabResults({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const [labTests, setLabTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);

  useEffect(() => {
    loadLabTests();
    setupRealtimeSubscription();
  }, []);

  const loadLabTests = async () => {
    try {
      setLoading(true);
      const response = await labTestAPI.getAll();
      
      if (response.success) {
        // Show all lab tests - doctors can view all tests for their patients
        // Optionally filter by doctorId if you want to restrict
        const allTests = response.data || [];
        setLabTests(allTests);
      }
    } catch (error) {
      console.error('Error loading lab tests:', error);
      toast.error('Failed to load lab tests');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('doctor-lab-tests-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.labtest:%'
      }, () => {
        loadLabTests();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleViewTest = (test: any) => {
    setSelectedTest(test);
    setShowViewDialog(true);
  };

  const filteredTests = labTests.filter(test =>
    test.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.testType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.testName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingTests = labTests.filter(t => t.status === 'Pending').length;
  const completedTests = labTests.filter(t => t.status === 'Completed').length;
  const abnormalResults = labTests.filter(t => 
    t.results?.toLowerCase().includes('abnormal') || 
    t.results?.toLowerCase().includes('critical') ||
    t.result === 'Abnormal' ||
    t.result === 'Critical'
  ).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'In Progress':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'Normal':
        return 'default';
      case 'Abnormal':
        return 'destructive';
      case 'Critical':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Lab Results</h1>
          <p className="text-muted-foreground">View laboratory test results for your patients</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Tests</p>
              <p className="text-2xl">{labTests.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl text-orange-500">{pendingTests}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl text-green-500">{completedTests}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Abnormal Results</p>
              <p className="text-2xl text-red-500">{abnormalResults}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lab Test Results</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search lab tests..."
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
                <TableHead>Patient Name</TableHead>
                <TableHead>Test Name</TableHead>
                <TableHead>Test Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Result</TableHead>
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
                    No lab tests found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-mono text-sm">{test.id}</TableCell>
                    <TableCell className="font-medium">{test.patientName}</TableCell>
                    <TableCell>{test.testType || test.testName}</TableCell>
                    <TableCell>
                      {test.requestedDate ? 
                        `${test.requestedDate} ${test.requestedTime || ''}` : 
                        test.testDate ? new Date(test.testDate).toLocaleDateString() : 'N/A'
                      }
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(test.status)}>
                        {test.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {test.results ? (
                        <Badge variant={
                          test.results.toLowerCase().includes('abnormal') || test.results.toLowerCase().includes('critical') 
                            ? 'destructive' 
                            : 'default'
                        }>
                          {test.results.length > 20 ? test.results.substring(0, 20) + '...' : test.results}
                        </Badge>
                      ) : test.result ? (
                        <Badge variant={getResultColor(test.result)}>
                          {test.result}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">Pending</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewTest(test)}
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

      {/* View Test Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Lab Test Details</DialogTitle>
            <DialogDescription>{selectedTest?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient Name</Label>
                <p className="font-medium">{selectedTest?.patientName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono text-sm">{selectedTest?.patientId || 'N/A'}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Test Type</Label>
              <p className="font-medium">{selectedTest?.testType || selectedTest?.testName}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Requested Date</Label>
                <p>
                  {selectedTest?.requestedDate ? 
                    `${selectedTest.requestedDate} ${selectedTest.requestedTime || ''}` : 
                    selectedTest?.testDate ? new Date(selectedTest.testDate).toLocaleDateString() : 'N/A'
                  }
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">Priority</Label>
                <Badge variant={
                  selectedTest?.priority === 'Critical' ? 'destructive' :
                  selectedTest?.priority === 'Urgent' ? 'secondary' : 'outline'
                }>
                  {selectedTest?.priority || 'Normal'}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Badge variant={getStatusColor(selectedTest?.status)}>
                  {selectedTest?.status}
                </Badge>
              </div>
              <div>
                <Label className="text-muted-foreground">Technician/Doctor</Label>
                <p>{selectedTest?.technician || selectedTest?.orderedBy || doctorName}</p>
              </div>
            </div>
            {selectedTest?.results && (
              <div>
                <Label className="text-muted-foreground">Results</Label>
                <div className="mt-2 p-3 bg-muted dark:bg-muted/50 rounded-md">
                  <p className="whitespace-pre-wrap">{selectedTest.results}</p>
                </div>
              </div>
            )}
            {selectedTest?.testValues && (
              <div>
                <Label className="text-muted-foreground">Test Values</Label>
                <div className="mt-2 p-3 bg-muted dark:bg-muted/50 rounded-md">
                  <p className="whitespace-pre-wrap font-mono text-sm">{selectedTest.testValues}</p>
                </div>
              </div>
            )}
            {selectedTest?.normalRange && (
              <div>
                <Label className="text-muted-foreground">Normal Range</Label>
                <p>{selectedTest.normalRange}</p>
              </div>
            )}
            {selectedTest?.notes && (
              <div>
                <Label className="text-muted-foreground">Clinical Notes</Label>
                <div className="mt-2 p-3 bg-muted dark:bg-muted/50 rounded-md">
                  <p className="whitespace-pre-wrap">{selectedTest.notes}</p>
                </div>
              </div>
            )}
            {selectedTest?.performedBy && (
              <div>
                <Label className="text-muted-foreground">Performed By</Label>
                <p>{selectedTest.performedBy}</p>
              </div>
            )}
            {selectedTest?.updatedAt && (
              <div>
                <Label className="text-muted-foreground">Last Updated</Label>
                <p className="text-sm">{new Date(selectedTest.updatedAt).toLocaleString()}</p>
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
