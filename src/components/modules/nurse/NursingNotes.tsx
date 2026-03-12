import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Textarea } from '../../ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { FileText, Plus, Search, Eye, Loader2, Clock, AlertCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { nursingNoteAPI, patientAPI } from '../../../utils/api';
import { supabase } from '../../../utils/supabase/client';
import { toast } from 'sonner';

export function NursingNotes() {
  const [notes, setNotes] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    noteType: '',
    category: '',
    content: '',
    observations: '',
    interventions: '',
    response: '',
  });

  useEffect(() => {
    loadData();
    setupRealtimeSubscription();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [notesResponse, patientsResponse] = await Promise.all([
        nursingNoteAPI.getAll(),
        patientAPI.getAll()
      ]);
      
      if (notesResponse.success) {
        setNotes(notesResponse.data || []);
      }
      if (patientsResponse.success) {
        // Show ALL patients in the dropdown (not just admitted)
        setPatients(patientsResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('nursingnote-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'kv_store_7b5040f6',
        filter: 'key=like.nursingnote:%'
      }, () => {
        loadData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddNote = async () => {
    if (!formData.patientId || !formData.noteType || !formData.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const noteData = {
        patientId: formData.patientId,
        patientName: formData.patientName,
        noteType: formData.noteType,
        category: formData.category,
        content: formData.content,
        observations: formData.observations,
        interventions: formData.interventions,
        response: formData.response,
        createdDate: new Date().toLocaleDateString(),
        createdTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        createdBy: 'Current Nurse', // In production, use actual nurse name
      };

      const response = await nursingNoteAPI.create(noteData);
      
      if (response.success) {
        toast.success('Nursing note saved successfully!');
        setShowAddDialog(false);
        resetForm();
        loadData();
      }
    } catch (error) {
      console.error('Error saving note:', error);
      toast.error('Failed to save nursing note');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      patientName: '',
      noteType: '',
      category: '',
      content: '',
      observations: '',
      interventions: '',
      response: '',
    });
  };

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setFormData({
        ...formData,
        patientId: patient.id,
        patientName: patient.name,
      });
    }
  };

  const handleViewNote = (note: any) => {
    setSelectedNote(note);
    setShowViewDialog(true);
  };

  const filteredNotes = notes.filter(n =>
    n.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.noteType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayCount = notes.filter(n => n.createdDate === new Date().toLocaleDateString()).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Nursing Notes</h1>
          <p className="text-muted-foreground">Document patient care and observations</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Add Note
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Notes</p>
                <p className="text-2xl">{notes.length}</p>
              </div>
              <FileText className="size-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Notes</p>
                <p className="text-2xl">{todayCount}</p>
              </div>
              <Clock className="size-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Patients Documented</p>
                <p className="text-2xl">{new Set(notes.map(n => n.patientId)).size}</p>
              </div>
              <AlertCircle className="size-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Patients</p>
                <p className="text-2xl">{patients.length}</p>
              </div>
              <FileText className="size-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Nursing Documentation</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search notes..."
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
                <TableHead>Date/Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Note Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Created By</TableHead>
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
              ) : filteredNotes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    <FileText className="size-8 mx-auto mb-2 opacity-50" />
                    <p>No nursing notes</p>
                    <p className="text-sm">Click "Add Note" to create your first note</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredNotes.map((note) => (
                  <TableRow key={note.id}>
                    <TableCell>
                      {note.createdDate}<br/>
                      <span className="text-xs text-muted-foreground">{note.createdTime}</span>
                    </TableCell>
                    <TableCell className="font-medium">{note.patientName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{note.noteType}</Badge>
                    </TableCell>
                    <TableCell>{note.category}</TableCell>
                    <TableCell>{note.createdBy}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleViewNote(note)}>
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

      {/* Add Note Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Nursing Note</DialogTitle>
            <DialogDescription>Document patient care and observations</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="patient">Select Patient *</Label>
              <Select value={formData.patientId} onValueChange={handlePatientSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} ({patient.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="noteType">Note Type *</Label>
                <Select value={formData.noteType} onValueChange={(value) => setFormData({ ...formData, noteType: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Progress Note">Progress Note</SelectItem>
                    <SelectItem value="Assessment">Assessment</SelectItem>
                    <SelectItem value="Admission Note">Admission Note</SelectItem>
                    <SelectItem value="Discharge Note">Discharge Note</SelectItem>
                    <SelectItem value="Incident Report">Incident Report</SelectItem>
                    <SelectItem value="Care Plan">Care Plan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General Care">General Care</SelectItem>
                    <SelectItem value="Medication">Medication</SelectItem>
                    <SelectItem value="Wound Care">Wound Care</SelectItem>
                    <SelectItem value="Pain Management">Pain Management</SelectItem>
                    <SelectItem value="Vital Signs">Vital Signs</SelectItem>
                    <SelectItem value="Patient Education">Patient Education</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Note Content *</Label>
              <Textarea
                id="content"
                placeholder="Main note content..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="observations">Observations</Label>
              <Textarea
                id="observations"
                placeholder="Patient observations and clinical findings..."
                value={formData.observations}
                onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interventions">Interventions</Label>
              <Textarea
                id="interventions"
                placeholder="Nursing interventions performed..."
                value={formData.interventions}
                onChange={(e) => setFormData({ ...formData, interventions: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="response">Patient Response</Label>
              <Textarea
                id="response"
                placeholder="Patient response to interventions..."
                value={formData.response}
                onChange={(e) => setFormData({ ...formData, response: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddNote} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : 'Save Note'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Note Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nursing Note Details</DialogTitle>
            <DialogDescription>{selectedNote?.patientName} - {selectedNote?.createdDate}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Patient ID</Label>
                <p className="font-mono">{selectedNote?.patientId}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Created</Label>
                <p>{selectedNote?.createdDate} {selectedNote?.createdTime}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Note Type</Label>
                <Badge variant="outline">{selectedNote?.noteType}</Badge>
              </div>
              <div>
                <Label className="text-muted-foreground">Category</Label>
                <p>{selectedNote?.category}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Created By</Label>
              <p>{selectedNote?.createdBy}</p>
            </div>
            <div className="border-t pt-4">
              <Label className="text-muted-foreground">Note Content</Label>
              <p className="mt-2 text-sm whitespace-pre-wrap">{selectedNote?.content}</p>
            </div>
            {selectedNote?.observations && (
              <div>
                <Label className="text-muted-foreground">Observations</Label>
                <p className="mt-2 text-sm whitespace-pre-wrap">{selectedNote?.observations}</p>
              </div>
            )}
            {selectedNote?.interventions && (
              <div>
                <Label className="text-muted-foreground">Interventions</Label>
                <p className="mt-2 text-sm whitespace-pre-wrap">{selectedNote?.interventions}</p>
              </div>
            )}
            {selectedNote?.response && (
              <div>
                <Label className="text-muted-foreground">Patient Response</Label>
                <p className="mt-2 text-sm whitespace-pre-wrap">{selectedNote?.response}</p>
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