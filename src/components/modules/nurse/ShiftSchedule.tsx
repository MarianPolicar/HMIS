import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select';
import { 
  Calendar, 
  Clock, 
  Sun, 
  Moon, 
  Sunrise, 
  AlertCircle, 
  CheckCircle, 
  Plus, 
  Loader2, 
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { shiftAPI, nurseAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';

export function ShiftSchedule() {
  const [shifts, setShifts] = useState<any[]>([]);
  const [nurses, setNurses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [currentShift, setCurrentShift] = useState<any>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    nurseId: '',
    nurseName: '',
    date: '',
    shiftType: '',
    startTime: '',
    endTime: '',
    ward: '',
    supervisor: '',
    notes: '',
    status: 'Scheduled',
  });

  useEffect(() => {
    loadData();
    setupRealtimeSubscription();
    calculateCurrentShift();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [shiftsResponse, nursesResponse] = await Promise.all([
        shiftAPI.getAll(),
        nurseAPI.getAll()
      ]);
      
      if (shiftsResponse.success) {
        setShifts(shiftsResponse.data || []);
      }
      if (nursesResponse.success) {
        setNurses(nursesResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load shifts');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('shift-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.shift:%'
      }, () => {
        loadData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const calculateCurrentShift = () => {
    const hour = new Date().getHours();
    let shiftType = '';
    let icon = Sun;
    
    if (hour >= 8 && hour < 16) {
      shiftType = 'Day';
      icon = Sun;
    } else if (hour >= 16 && hour < 24) {
      shiftType = 'Evening';
      icon = Sunrise;
    } else {
      shiftType = 'Night';
      icon = Moon;
    }

    setCurrentShift({ name: `${shiftType} Shift`, icon, status: 'Active' });
  };

  const handleAddShift = async () => {
    if (!formData.nurseId || !formData.date || !formData.shiftType) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const shiftData = {
        ...formData,
        createdDate: new Date().toLocaleDateString(),
      };

      const response = await shiftAPI.create(shiftData);
      
      if (response.success) {
        toast.success('Shift scheduled successfully!');
        setShowAddDialog(false);
        resetForm();
        loadData();
      }
    } catch (error) {
      console.error('Error creating shift:', error);
      toast.error('Failed to schedule shift');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteShift = async (id: string) => {
    if (!confirm('Are you sure you want to delete this shift?')) return;
    
    try {
      const response = await shiftAPI.delete(id);
      if (response.success) {
        toast.success('Shift deleted successfully');
        loadData();
      }
    } catch (error) {
      console.error('Error deleting shift:', error);
      toast.error('Failed to delete shift');
    }
  };

  const resetForm = () => {
    setFormData({
      nurseId: '',
      nurseName: '',
      date: '',
      shiftType: '',
      startTime: '',
      endTime: '',
      ward: '',
      supervisor: '',
      notes: '',
      status: 'Scheduled',
    });
  };

  const handleNurseSelect = (nurseId: string) => {
    const nurse = nurses.find(n => n.id === nurseId);
    if (nurse) {
      setFormData({
        ...formData,
        nurseId: nurse.id,
        nurseName: nurse.name,
      });
    }
  };

  const handleViewShift = (shift: any) => {
    setSelectedShift(shift);
    setShowViewDialog(true);
  };

  // Get this week's date range
  const getThisWeek = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const week = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      week.push({
        day: date.toLocaleDateString('en-US', { weekday: 'long' }),
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: date.toISOString().split('T')[0]
      });
    }
    return week;
  };

  const thisWeek = getThisWeek();
  
  // Map shifts to calendar
  const weekSchedule = thisWeek.map(day => {
    const dayShift = shifts.find(s => s.date === day.fullDate);
    return {
      ...day,
      shift: dayShift || null
    };
  });

  // Calculate statistics
  const today = new Date().toISOString().split('T')[0];
  const thisWeekShifts = shifts.filter(s => {
    const shiftDate = new Date(s.date);
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return shiftDate >= startOfWeek && shiftDate <= endOfWeek;
  });

  const todayShift = shifts.find(s => s.date === today);
  const ShiftIcon = currentShift?.icon || Clock;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Shift Schedule</h1>
          <p className="text-muted-foreground">Manage nursing shift schedules</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Schedule Shift
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Shift</p>
                <p className="text-lg font-semibold">{currentShift?.name || 'Loading...'}</p>
              </div>
              <ShiftIcon className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl">{thisWeekShifts.length}</p>
              </div>
              <Calendar className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Shifts</p>
                <p className="text-2xl">{shifts.length}</p>
              </div>
              <CheckCircle className="size-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant="default">{currentShift?.status || 'Unknown'}</Badge>
              </div>
              <AlertCircle className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {todayShift && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5" />
              Today's Shift Information
            </CardTitle>
            <CardDescription>Your active shift details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div>
                  <p className="font-semibold">{todayShift.shiftType} Shift</p>
                  <p className="text-sm text-muted-foreground">Today, {new Date().toLocaleDateString()}</p>
                </div>
                <Badge variant="default">{todayShift.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Shift Start</p>
                  <p className="font-semibold">{todayShift.startTime}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Shift End</p>
                  <p className="font-semibold">{todayShift.endTime}</p>
                </div>
              </div>
              {todayShift.ward && (
                <div>
                  <p className="text-sm text-muted-foreground">Assigned Ward</p>
                  <p className="font-semibold">{todayShift.ward}</p>
                </div>
              )}
              {todayShift.supervisor && (
                <div>
                  <p className="text-sm text-muted-foreground">Supervisor</p>
                  <p className="font-semibold">{todayShift.supervisor}</p>
                </div>
              )}
              {todayShift.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{todayShift.notes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5" />
            This Week's Schedule
          </CardTitle>
          <CardDescription>Your assigned shifts for the current week</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-8 animate-spin" />
            </div>
          ) : weekSchedule.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="size-12 mx-auto mb-4 opacity-50" />
              <p>No shifts scheduled this week</p>
              <p className="text-sm">Click "Schedule Shift" to add a shift</p>
            </div>
          ) : (
            <div className="space-y-3">
              {weekSchedule.map((day, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    day.shift
                      ? day.shift.status === 'Scheduled'
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                        : day.shift.status === 'Completed'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                      : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[80px]">
                      <p className="font-semibold">{day.day}</p>
                      <p className="text-xs text-muted-foreground">{day.date}</p>
                    </div>
                    <div>
                      {day.shift ? (
                        <>
                          <p className="font-medium">{day.shift.shiftType} Shift</p>
                          <p className="text-sm text-muted-foreground">
                            {day.shift.startTime} - {day.shift.endTime}
                          </p>
                          {day.shift.nurseName && (
                            <p className="text-xs text-muted-foreground">
                              {day.shift.nurseName}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <p className="font-medium">No Shift</p>
                          <p className="text-sm text-muted-foreground">Off Day</p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {day.shift ? (
                      <>
                        <Badge
                          variant={
                            day.shift.status === 'Scheduled'
                              ? 'default'
                              : day.shift.status === 'Completed'
                              ? 'outline'
                              : 'secondary'
                          }
                        >
                          {day.shift.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewShift(day.shift)}
                        >
                          <Eye className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteShift(day.shift.id)}
                        >
                          <Trash2 className="size-4 text-red-500" />
                        </Button>
                      </>
                    ) : (
                      <Badge variant="secondary">Off</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Shifts */}
      <Card>
        <CardHeader>
          <CardTitle>All Scheduled Shifts</CardTitle>
          <CardDescription>Complete list of shift schedules</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-8 animate-spin" />
            </div>
          ) : shifts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="size-12 mx-auto mb-4 opacity-50" />
              <p>No shifts scheduled</p>
              <p className="text-sm">Click "Schedule Shift" to get started</p>
            </div>
          ) : (
            <div className="space-y-2">
              {shifts.map((shift) => (
                <div
                  key={shift.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-sm">
                      <p className="font-medium">{shift.date}</p>
                      <p className="text-xs text-muted-foreground">{shift.nurseName}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{shift.shiftType} Shift</p>
                      <p className="text-xs text-muted-foreground">
                        {shift.startTime} - {shift.endTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{shift.status}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleViewShift(shift)}
                    >
                      <Eye className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteShift(shift.id)}
                    >
                      <Trash2 className="size-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Shift Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Schedule New Shift</DialogTitle>
            <DialogDescription>Add a new shift to the schedule</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nurse">Select Nurse *</Label>
              <Select value={formData.nurseId} onValueChange={handleNurseSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a nurse" />
                </SelectTrigger>
                <SelectContent>
                  {nurses.map((nurse) => (
                    <SelectItem key={nurse.id} value={nurse.id}>
                      {nurse.name} ({nurse.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shiftType">Shift Type *</Label>
              <Select
                value={formData.shiftType}
                onValueChange={(value) => {
                  let startTime = '', endTime = '';
                  if (value === 'Day') {
                    startTime = '08:00 AM';
                    endTime = '04:00 PM';
                  } else if (value === 'Evening') {
                    startTime = '04:00 PM';
                    endTime = '12:00 AM';
                  } else if (value === 'Night') {
                    startTime = '12:00 AM';
                    endTime = '08:00 AM';
                  }
                  setFormData({ ...formData, shiftType: value, startTime, endTime });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shift type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Day">Day Shift (8:00 AM - 4:00 PM)</SelectItem>
                  <SelectItem value="Evening">Evening Shift (4:00 PM - 12:00 AM)</SelectItem>
                  <SelectItem value="Night">Night Shift (12:00 AM - 8:00 AM)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  placeholder="08:00 AM"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  placeholder="04:00 PM"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ward">Assigned Ward</Label>
              <Input
                id="ward"
                placeholder="e.g., General Ward - Floor 3"
                value={formData.ward}
                onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supervisor">Supervisor</Label>
              <Input
                id="supervisor"
                placeholder="e.g., Head Nurse Sarah Johnson"
                value={formData.supervisor}
                onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes or instructions..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddShift} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Schedule Shift'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Shift Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Shift Details</DialogTitle>
            <DialogDescription>{selectedShift?.nurseName} - {selectedShift?.date}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Nurse ID</Label>
                <p className="font-mono">{selectedShift?.nurseId}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Date</Label>
                <p>{selectedShift?.date}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Shift Type</Label>
                <Badge variant="outline">{selectedShift?.shiftType}</Badge>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Badge>{selectedShift?.status}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Start Time</Label>
                <p>{selectedShift?.startTime}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">End Time</Label>
                <p>{selectedShift?.endTime}</p>
              </div>
            </div>
            {selectedShift?.ward && (
              <div>
                <Label className="text-muted-foreground">Assigned Ward</Label>
                <p>{selectedShift?.ward}</p>
              </div>
            )}
            {selectedShift?.supervisor && (
              <div>
                <Label className="text-muted-foreground">Supervisor</Label>
                <p>{selectedShift?.supervisor}</p>
              </div>
            )}
            {selectedShift?.notes && (
              <div className="border-t pt-4">
                <Label className="text-muted-foreground">Notes</Label>
                <p className="mt-2 text-sm whitespace-pre-wrap">{selectedShift?.notes}</p>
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
