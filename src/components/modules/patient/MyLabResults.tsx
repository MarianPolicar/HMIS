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

export function MyLabResults({ patientId, patientName }: { patientId: string; patientName: string }) {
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
        // Filter tests for this patient
        const patientTests = (response.data || []).filter(
          (test: any) => test.patientId === patientId || test.patientName === patientName
        );
        setLabTests(patientTests);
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
      .channel('patient-lab-tests-changes')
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
    test.testType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.testName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.technician?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.orderedBy?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.id?.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h1 className="text-3xl mb-2">My Lab Results</h1>
          <p className="text-muted-foreground">View your laboratory test results</p>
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

      {abnormalResults > 0 && (
        <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <FlaskConical className="size-5 text-red-600 dark:text-red-400 mt-0.5" />
              <div>
                <p className="font-medium text-red-900 dark:text-red-100">Abnormal Results Detected</p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  You have {abnormalResults} test result(s) that require attention. Please consult with your doctor.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lab Test History</CardTitle>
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
                <TableHead>Test Name</TableHead>
                <TableHead>Test Date</TableHead>
                <TableHead>Ordered By</TableHead>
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
                    No lab tests found. Your test results will appear here.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-mono text-sm">{test.id}</TableCell>
                    <TableCell className="font-medium">{test.testType || test.testName}</TableCell>
                    <TableCell>
                      {test.requestedDate ? 
                        `${test.requestedDate} ${test.requestedTime || ''}` : 
                        test.testDate ? new Date(test.testDate).toLocaleDateString() : 'N/A'
                      }
                    </TableCell>
                    <TableCell>{test.technician || test.orderedBy || 'N/A'}</TableCell>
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
                          {test.status === 'Completed' ? 'Available' : 'Processing'}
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
            <div>
              <Label className="text-muted-foreground">Test Type</Label>
              <p className="font-medium text-lg">{selectedTest?.testType || selectedTest?.testName}</p>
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
                <Label className="text-muted-foreground">Ordered/Performed By</Label>
                <p>{selectedTest?.technician || selectedTest?.orderedBy || selectedTest?.performedBy || 'N/A'}</p>
              </div>
            </div>
            {selectedTest?.results && (
              <div>
                <Label className="text-muted-foreground">Test Results</Label>
                <div className="mt-2 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                  <p className="whitespace-pre-wrap">{selectedTest.results}</p>
                </div>
                {(selectedTest.results.toLowerCase().includes('abnormal') || 
                  selectedTest.results.toLowerCase().includes('critical')) && (
                  <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                    <p className="text-sm text-red-900 dark:text-red-100">
                      <strong>⚠️ Important:</strong> This result may require medical attention. Please consult with your doctor as soon as possible.
                    </p>
                  </div>
                )}
              </div>
            )}
            {selectedTest?.testValues && (
              <div>
                <Label className="text-muted-foreground">Detailed Test Values</Label>
                <div className="mt-2 p-3 bg-muted dark:bg-muted/50 rounded-md">
                  <p className="whitespace-pre-wrap font-mono text-sm">{selectedTest.testValues}</p>
                </div>
              </div>
            )}
            {selectedTest?.normalRange && (
              <div>
                <Label className="text-muted-foreground">Normal Reference Range</Label>
                <p className="mt-1">{selectedTest.normalRange}</p>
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
            {!selectedTest?.results && selectedTest?.status === 'Pending' && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                <p className="text-sm text-yellow-900 dark:text-yellow-100">
                  <strong>ℹ️ Note:</strong> Your test results are being processed and will be available soon.
                </p>
              </div>
            )}
            {selectedTest?.updatedAt && (
              <div>
                <Label className="text-muted-foreground">Last Updated</Label>
                <p className="text-sm text-muted-foreground">{new Date(selectedTest.updatedAt).toLocaleString()}</p>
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
