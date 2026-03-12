import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { UserCog, Users, Calendar, Stethoscope, Heart, Search, Eye, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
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
import { doctorAPI, nurseAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function HRAdministration() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [nurses, setNurses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<'doctor' | 'nurse'>('doctor');
  const [activeTab, setActiveTab] = useState('doctors');

  useEffect(() => {
    loadStaff();
    setupRealtimeSubscriptions();
  }, []);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const [doctorResponse, nurseResponse] = await Promise.all([
        doctorAPI.getAll(),
        nurseAPI.getAll()
      ]);
      
      if (doctorResponse.success) {
        setDoctors(doctorResponse.data || []);
      }
      if (nurseResponse.success) {
        setNurses(nurseResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading staff:', error);
      toast.error('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscriptions = () => {
    const channel = supabase
      .channel('hr-staff-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.doctor:%,key=like.nurse:%'
      }, () => {
        loadStaff();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleViewStaff = (staff: any, type: 'doctor' | 'nurse') => {
    setSelectedStaff(staff);
    setSelectedType(type);
    setShowViewDialog(true);
  };

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNurses = nurses.filter(nurse =>
    nurse.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStaff = doctors.length + nurses.length;
  
  // Calculate active staff (those without status or with 'Active' status)
  const activeStaff = [...doctors, ...nurses].filter(
    staff => !staff.status || staff.status === 'Active'
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">HR & Administration</h1>
        <p className="text-muted-foreground">Medical staff directory - Doctors and Nurses management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Staff</p>
                <p className="text-2xl">{totalStaff}</p>
              </div>
              <Users className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Doctors</p>
                <p className="text-2xl">{doctors.length}</p>
              </div>
              <Stethoscope className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Nurses</p>
                <p className="text-2xl">{nurses.length}</p>
              </div>
              <Heart className="size-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Staff</p>
                <p className="text-2xl">{activeStaff}</p>
              </div>
              <UserCog className="size-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Medical Staff Directory</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-[300px]"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="doctors">
                <Stethoscope className="size-4 mr-2" />
                Doctors ({doctors.length})
              </TabsTrigger>
              <TabsTrigger value="nurses">
                <Heart className="size-4 mr-2" />
                Nurses ({nurses.length})
              </TabsTrigger>
            </TabsList>

            {/* Doctors Tab */}
            <TabsContent value="doctors" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Specialization</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>License Number</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Contact</TableHead>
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
                  ) : filteredDoctors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No doctors found. Add doctors in the Doctor & Nurse Management module.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDoctors.map((doctor) => (
                      <TableRow key={doctor.id}>
                        <TableCell className="font-mono text-sm">{doctor.id}</TableCell>
                        <TableCell className="font-medium">{doctor.name}</TableCell>
                        <TableCell>{doctor.specialization || 'N/A'}</TableCell>
                        <TableCell>{doctor.department || 'N/A'}</TableCell>
                        <TableCell className="font-mono text-sm">{doctor.licenseNumber || 'N/A'}</TableCell>
                        <TableCell>{doctor.experience ? `${doctor.experience} years` : 'N/A'}</TableCell>
                        <TableCell className="text-sm">{doctor.phone || doctor.email || 'N/A'}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewStaff(doctor, 'doctor')}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Nurses Tab */}
            <TabsContent value="nurses" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nurse ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>License Number</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Contact</TableHead>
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
                  ) : filteredNurses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No nurses found. Add nurses in the Doctor & Nurse Management module.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredNurses.map((nurse) => (
                      <TableRow key={nurse.id}>
                        <TableCell className="font-mono text-sm">{nurse.id}</TableCell>
                        <TableCell className="font-medium">{nurse.name}</TableCell>
                        <TableCell>{nurse.department || 'N/A'}</TableCell>
                        <TableCell>
                          {nurse.shift ? (
                            <Badge variant="outline">{nurse.shift}</Badge>
                          ) : (
                            'N/A'
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-sm">{nurse.licenseNumber || 'N/A'}</TableCell>
                        <TableCell>{nurse.experience ? `${nurse.experience} years` : 'N/A'}</TableCell>
                        <TableCell className="text-sm">{nurse.phone || nurse.email || 'N/A'}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewStaff(nurse, 'nurse')}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* View Staff Details Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {selectedType === 'doctor' ? 'Doctor' : 'Nurse'} Profile
            </DialogTitle>
            <DialogDescription>{selectedStaff?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Full Name</Label>
                <p className="font-medium">{selectedStaff?.name}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Staff ID</Label>
                <p className="font-mono text-sm">{selectedStaff?.id}</p>
              </div>
            </div>

            {selectedType === 'doctor' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Specialization</Label>
                    <p>{selectedStaff?.specialization || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Department</Label>
                    <p>{selectedStaff?.department || 'N/A'}</p>
                  </div>
                </div>
              </>
            )}

            {selectedType === 'nurse' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Department</Label>
                    <p>{selectedStaff?.department || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Shift</Label>
                    <p>{selectedStaff?.shift || 'N/A'}</p>
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">License Number</Label>
                <p className="font-mono text-sm">{selectedStaff?.licenseNumber || 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Experience</Label>
                <p>{selectedStaff?.experience ? `${selectedStaff.experience} years` : 'N/A'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="text-sm">{selectedStaff?.email || 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Phone</Label>
                <p className="text-sm">{selectedStaff?.phone || 'N/A'}</p>
              </div>
            </div>

            {selectedStaff?.joinDate && (
              <div>
                <Label className="text-muted-foreground">Join Date</Label>
                <p>{new Date(selectedStaff.joinDate).toLocaleDateString()}</p>
              </div>
            )}

            {selectedStaff?.status && (
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <Badge variant={selectedStaff.status === 'Active' ? 'default' : 'secondary'}>
                    {selectedStaff.status}
                  </Badge>
                </div>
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
