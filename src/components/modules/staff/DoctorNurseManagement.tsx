import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Stethoscope, UserPlus, Search, Eye, Edit, Loader2, Users } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { toast } from 'sonner';
import { doctorAPI, nurseAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function DoctorNurseManagement() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [nurses, setNurses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [staffType, setStaffType] = useState<'doctor' | 'nurse'>('doctor');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    department: '',
    phone: '',
    email: '',
    password: '',
    licenseNumber: '',
    experience: '',
    shift: '',
  });

  useEffect(() => {
    loadStaff();
    setupRealtimeSubscription();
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
      toast.error('Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('staff-changes')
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

  const handleAddStaff = async () => {
    if (!formData.name || !formData.department || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields (name, department, email, password)');
      return;
    }

    try {
      setSubmitting(true);
      const staffData = {
        name: formData.name,
        specialization: formData.specialization,
        department: formData.department,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        licenseNumber: formData.licenseNumber,
        experience: parseInt(formData.experience) || 0,
        shift: formData.shift,
        patients: 0,
      };

      const response = staffType === 'doctor' 
        ? await doctorAPI.create(staffData)
        : await nurseAPI.create(staffData);
      
      if (response.success) {
        toast.success(`${staffType === 'doctor' ? 'Doctor' : 'Nurse'} added successfully! They can now login with their email and password.`);
        setShowAddDialog(false);
        resetForm();
        loadStaff();
      }
    } catch (error) {
      console.error('Error adding staff:', error);
      toast.error('Failed to add staff member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStaff = async () => {
    if (!selectedStaff) return;

    try {
      setSubmitting(true);
      const updatedData = {
        name: formData.name,
        specialization: formData.specialization,
        department: formData.department,
        phone: formData.phone,
        email: formData.email,
        licenseNumber: formData.licenseNumber,
        experience: parseInt(formData.experience) || 0,
        shift: formData.shift,
      };

      const response = selectedStaff.id.startsWith('D')
        ? await doctorAPI.update(selectedStaff.id, updatedData)
        : await nurseAPI.update(selectedStaff.id, updatedData);
      
      if (response.success) {
        toast.success('Staff member updated successfully!');
        setShowEditDialog(false);
        resetForm();
        loadStaff();
      }
    } catch (error) {
      console.error('Error updating staff:', error);
      toast.error('Failed to update staff member');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      specialization: '',
      department: '',
      phone: '',
      email: '',
      password: '',
      licenseNumber: '',
      experience: '',
      shift: '',
    });
    setSelectedStaff(null);
  };

  const handleViewStaff = (staff: any) => {
    setSelectedStaff(staff);
    setShowViewDialog(true);
  };

  const handleEditStaff = (staff: any) => {
    setSelectedStaff(staff);
    setFormData({
      name: staff.name || '',
      specialization: staff.specialization || '',
      department: staff.department || '',
      phone: staff.phone || '',
      email: staff.email || '',
      licenseNumber: staff.licenseNumber || '',
      experience: staff.experience?.toString() || '',
      shift: staff.shift || '',
    });
    setShowEditDialog(true);
  };

  const filteredDoctors = doctors.filter(doc => 
    doc.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNurses = nurses.filter(nurse => 
    nurse.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDoctors = doctors.length;
  const totalNurses = nurses.length;
  const onDuty = [...doctors, ...nurses].filter(s => s.status === 'On Duty').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Doctor & Nurse Management</h1>
          <p className="text-muted-foreground">Staff scheduling, assignments, and medical notes</p>
        </div>
        <div className="flex gap-2">
          <Button 
            className="gap-2" 
            onClick={() => {
              setStaffType('doctor');
              setShowAddDialog(true);
            }}
          >
            <UserPlus className="size-4" />
            Add Doctor
          </Button>
          <Button 
            className="gap-2" 
            variant="outline"
            onClick={() => {
              setStaffType('nurse');
              setShowAddDialog(true);
            }}
          >
            <UserPlus className="size-4" />
            Add Nurse
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Doctors</p>
                <p className="text-2xl">{totalDoctors}</p>
              </div>
              <Stethoscope className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Nurses</p>
                <p className="text-2xl">{totalNurses}</p>
              </div>
              <Users className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground">On Duty Now</p>
              <p className="text-2xl">{onDuty}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="doctors" className="w-full">
        <TabsList>
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="nurses">Nurses</TabsTrigger>
        </TabsList>

        <TabsContent value="doctors" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Doctor Directory</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search doctors..."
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
                    <TableHead>Doctor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Specialization</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Phone</TableHead>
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
                  ) : filteredDoctors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No doctors found. Click "Add Doctor" to add your first doctor.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDoctors.map((doctor) => (
                      <TableRow key={doctor.id}>
                        <TableCell className="font-mono text-sm">{doctor.id}</TableCell>
                        <TableCell className="font-medium">{doctor.name}</TableCell>
                        <TableCell>{doctor.specialization}</TableCell>
                        <TableCell>{doctor.department}</TableCell>
                        <TableCell>{doctor.phone}</TableCell>
                        <TableCell>
                          <Badge variant={doctor.status === 'On Duty' ? 'default' : 'secondary'}>
                            {doctor.status || 'Active'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewStaff(doctor)}>
                              <Eye className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEditStaff(doctor)}>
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
        </TabsContent>

        <TabsContent value="nurses" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Nurse Directory</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search nurses..."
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
                    <TableHead>Nurse ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Phone</TableHead>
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
                  ) : filteredNurses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No nurses found. Click "Add Nurse" to add your first nurse.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredNurses.map((nurse) => (
                      <TableRow key={nurse.id}>
                        <TableCell className="font-mono text-sm">{nurse.id}</TableCell>
                        <TableCell className="font-medium">{nurse.name}</TableCell>
                        <TableCell>{nurse.department}</TableCell>
                        <TableCell>{nurse.shift || 'Day'}</TableCell>
                        <TableCell>{nurse.phone}</TableCell>
                        <TableCell>
                          <Badge variant={nurse.status === 'On Duty' ? 'default' : 'secondary'}>
                            {nurse.status || 'Active'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewStaff(nurse)}>
                              <Eye className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEditStaff(nurse)}>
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
        </TabsContent>
      </Tabs>

      {/* Add Staff Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add {staffType === 'doctor' ? 'Doctor' : 'Nurse'}</DialogTitle>
            <DialogDescription>Enter staff member details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder={staffType === 'doctor' ? 'Dr. John Smith' : 'Jane Doe'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            {staffType === 'doctor' && (
              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization *</Label>
                <Select value={formData.specialization} onValueChange={(value) => setFormData({ ...formData, specialization: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                    <SelectItem value="Neurology">Neurology</SelectItem>
                    <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                    <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                    <SelectItem value="Surgery">Surgery</SelectItem>
                    <SelectItem value="General Medicine">General Medicine</SelectItem>
                    <SelectItem value="Emergency Medicine">Emergency Medicine</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Emergency">Emergency</SelectItem>
                    <SelectItem value="ICU">ICU</SelectItem>
                    <SelectItem value="Surgery">Surgery</SelectItem>
                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                    <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {staffType === 'nurse' && (
                <div className="space-y-2">
                  <Label htmlFor="shift">Shift</Label>
                  <Select value={formData.shift} onValueChange={(value) => setFormData({ ...formData, shift: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select shift" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Day">Day (8AM-4PM)</SelectItem>
                      <SelectItem value="Evening">Evening (4PM-12AM)</SelectItem>
                      <SelectItem value="Night">Night (12AM-8AM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Experience (years)</Label>
                <Input
                  id="experience"
                  type="number"
                  placeholder="5"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="doctor@hospital.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password for login"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                This password will be used to login to the system
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">License Number</Label>
              <Input
                id="licenseNumber"
                placeholder="MD-12345"
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddStaff} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Add Staff'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Staff Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Staff Member</DialogTitle>
            <DialogDescription>Update staff member details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            {selectedStaff?.id?.startsWith('D') && (
              <div className="space-y-2">
                <Label>Specialization</Label>
                <Input
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Department</Label>
              <Input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Experience</Label>
                <Input
                  type="number"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateStaff} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Staff Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Staff Details</DialogTitle>
            <DialogDescription>{selectedStaff?.name}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Staff ID</Label>
                <p className="font-mono">{selectedStaff?.id}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Department</Label>
                <p>{selectedStaff?.department}</p>
              </div>
            </div>
            {selectedStaff?.specialization && (
              <div>
                <Label className="text-muted-foreground">Specialization</Label>
                <p>{selectedStaff?.specialization}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Phone</Label>
                <p>{selectedStaff?.phone || 'N/A'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Experience</Label>
                <p>{selectedStaff?.experience || 0} years</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <p>{selectedStaff?.email || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">License Number</Label>
              <p>{selectedStaff?.licenseNumber || 'N/A'}</p>
            </div>
            {selectedStaff?.shift && (
              <div>
                <Label className="text-muted-foreground">Shift</Label>
                <p>{selectedStaff?.shift}</p>
              </div>
            )}
            <div>
              <Label className="text-muted-foreground">Status</Label>
              <Badge variant={selectedStaff?.status === 'On Duty' ? 'default' : 'secondary'}>
                {selectedStaff?.status || 'Active'}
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