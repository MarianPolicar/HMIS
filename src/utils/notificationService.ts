import { projectId, publicAnonKey } from './supabase/info';

// Activity log types
export type ActivityType = 
  | 'patient_registered' 
  | 'patient_updated'
  | 'patient_admitted'
  | 'appointment_created'
  | 'appointment_updated'
  | 'appointment_cancelled'
  | 'medical_record_created'
  | 'medical_record_updated'
  | 'prescription_created'
  | 'medication_administered'
  | 'lab_test_ordered'
  | 'lab_test_completed'
  | 'invoice_created'
  | 'invoice_paid'
  | 'doctor_added'
  | 'nurse_added'
  | 'staff_added'
  | 'vital_signs_recorded'
  | 'nursing_note_added'
  | 'user_login'
  | 'user_logout';

export interface ActivityLog {
  id?: string;
  userId: string;
  userName: string;
  userRole: string;
  activityType: ActivityType;
  title: string;
  description: string;
  metadata?: {
    patientId?: string;
    patientName?: string;
    targetUserId?: string;
    targetPatientId?: string;
    doctorName?: string;
    nurseName?: string;
    [key: string]: any;
  };
  timestamp: string;
  read: boolean;
}

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7b5040f6`;

class NotificationService {
  // Create activity log
  async createActivity(activity: Omit<ActivityLog, 'id' | 'timestamp' | 'read'>): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(activity),
      });

      if (!response.ok) {
        throw new Error('Failed to create activity log');
      }
    } catch (error) {
      console.error('Error creating activity log:', error);
    }
  }

  // Get all activities
  async getActivities(): Promise<ActivityLog[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/activities`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }

      const data = await response.json();
      return data.success ? data.data || [] : [];
    } catch (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
  }

  // Get activities for specific user
  async getUserActivities(userId: string, userRole?: string): Promise<ActivityLog[]> {
    try {
      const roleParam = userRole ? `?role=${userRole}` : '';
      const response = await fetch(`${API_BASE_URL}/activities/user/${userId}${roleParam}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user activities');
      }

      const data = await response.json();
      return data.success ? data.data || [] : [];
    } catch (error) {
      console.error('Error fetching user activities:', error);
      return [];
    }
  }

  // Mark activity as read
  async markAsRead(activityId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/activities/${activityId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to mark activity as read');
      }
    } catch (error) {
      console.error('Error marking activity as read:', error);
    }
  }

  // Mark all activities as read for a user
  async markAllAsRead(userId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/activities/user/${userId}/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to mark all activities as read');
      }
    } catch (error) {
      console.error('Error marking all activities as read:', error);
    }
  }

  // Get unread count for user
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const activities = await this.getUserActivities(userId);
      return activities.filter(a => !a.read).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }
}

export const notificationService = new NotificationService();

// Helper functions to create specific activity logs
export const logActivity = {
  patientRegistered: (userId: string, userName: string, userRole: string, patientName: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'patient_registered',
      title: 'New Patient Registered',
      description: `${userName} registered a new patient: ${patientName}`,
      metadata: { patientName },
    });
  },

  appointmentCreated: (userId: string, userName: string, userRole: string, patientName: string, doctorName: string, date: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'appointment_created',
      title: 'Appointment Scheduled',
      description: `${userName} scheduled an appointment for ${patientName} with ${doctorName} on ${date}`,
      metadata: { patientName, doctorName, date },
    });
  },

  medicalRecordCreated: (userId: string, userName: string, userRole: string, patientName: string, diagnosis: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'medical_record_created',
      title: 'Medical Record Created',
      description: `${userName} created a medical record for ${patientName} - Diagnosis: ${diagnosis}`,
      metadata: { patientName, diagnosis },
    });
  },

  prescriptionCreated: (userId: string, userName: string, userRole: string, patientName: string, medication: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'prescription_created',
      title: 'Prescription Created',
      description: `${userName} prescribed ${medication} to ${patientName}`,
      metadata: { patientName, medication },
    });
  },

  labTestOrdered: (userId: string, userName: string, userRole: string, patientName: string, testName: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'lab_test_ordered',
      title: 'Lab Test Ordered',
      description: `${userName} ordered ${testName} for ${patientName}`,
      metadata: { patientName, testName },
    });
  },

  labTestCompleted: (userId: string, userName: string, userRole: string, patientName: string, testName: string, result: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'lab_test_completed',
      title: 'Lab Test Completed',
      description: `Lab test ${testName} completed for ${patientName} - Result: ${result}`,
      metadata: { patientName, testName, result },
    });
  },

  invoicePaid: (userId: string, userName: string, userRole: string, patientName: string, amount: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'invoice_paid',
      title: 'Payment Received',
      description: `${patientName} paid $${amount}`,
      metadata: { patientName, amount },
    });
  },

  userLogin: (userId: string, userName: string, userRole: string) => {
    return notificationService.createActivity({
      userId,
      userName,
      userRole,
      activityType: 'user_login',
      title: 'User Login',
      description: `${userName} (${userRole}) logged in`,
      metadata: { loginTime: new Date().toISOString() },
    });
  },

  // NEW: Patient-targeted notifications
  // These notifications are sent to patients when doctors/nurses take actions on their records

  medicalRecordUpdated: (doctorId: string, doctorName: string, patientId: string, patientName: string, updates: string) => {
    return notificationService.createActivity({
      userId: doctorId,
      userName: doctorName,
      userRole: 'doctor',
      activityType: 'medical_record_updated',
      title: 'Medical Record Updated',
      description: `Dr. ${doctorName} updated your medical record: ${updates}`,
      metadata: { 
        patientId, 
        patientName, 
        targetPatientId: patientId,
        targetUserId: patientId,
        updates 
      },
    });
  },

  prescriptionCreatedForPatient: (doctorId: string, doctorName: string, patientId: string, patientName: string, medications: string[]) => {
    const medList = medications.join(', ');
    return notificationService.createActivity({
      userId: doctorId,
      userName: doctorName,
      userRole: 'doctor',
      activityType: 'prescription_created',
      title: 'New Prescription',
      description: `Dr. ${doctorName} prescribed: ${medList}`,
      metadata: { 
        patientId, 
        patientName, 
        targetPatientId: patientId,
        targetUserId: patientId,
        medications,
        doctorName 
      },
    });
  },

  medicationAdministered: (nurseId: string, nurseName: string, patientId: string, patientName: string, medication: string, dose: string) => {
    return notificationService.createActivity({
      userId: nurseId,
      userName: nurseName,
      userRole: 'nurse',
      activityType: 'medication_administered',
      title: 'Medication Administered',
      description: `Nurse ${nurseName} administered ${medication} (${dose})`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        medication,
        dose,
        nurseName 
      },
    });
  },

  vitalSignsRecorded: (nurseId: string, nurseName: string, patientId: string, patientName: string, vitals: string) => {
    return notificationService.createActivity({
      userId: nurseId,
      userName: nurseName,
      userRole: 'nurse',
      activityType: 'vital_signs_recorded',
      title: 'Vital Signs Recorded',
      description: `Nurse ${nurseName} recorded your vital signs: ${vitals}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        vitals,
        nurseName 
      },
    });
  },

  labTestOrderedForPatient: (doctorId: string, doctorName: string, patientId: string, patientName: string, testName: string, instructions?: string) => {
    return notificationService.createActivity({
      userId: doctorId,
      userName: doctorName,
      userRole: 'doctor',
      activityType: 'lab_test_ordered',
      title: 'Lab Test Ordered',
      description: `Dr. ${doctorName} ordered a lab test: ${testName}${instructions ? ` - ${instructions}` : ''}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        testName,
        instructions,
        doctorName 
      },
    });
  },

  labTestCompletedForPatient: (labTechId: string, labTechName: string, patientId: string, patientName: string, testName: string, result: string) => {
    return notificationService.createActivity({
      userId: labTechId,
      userName: labTechName,
      userRole: 'staff',
      activityType: 'lab_test_completed',
      title: 'Lab Results Ready',
      description: `Your ${testName} results are ready. Result: ${result}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        testName,
        result 
      },
    });
  },

  appointmentCreatedForPatient: (staffId: string, staffName: string, patientId: string, patientName: string, doctorName: string, date: string, time: string) => {
    return notificationService.createActivity({
      userId: staffId,
      userName: staffName,
      userRole: 'staff',
      activityType: 'appointment_created',
      title: 'Appointment Scheduled',
      description: `Your appointment with Dr. ${doctorName} is scheduled for ${date} at ${time}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        doctorName,
        date,
        time 
      },
    });
  },

  appointmentUpdatedForPatient: (staffId: string, staffName: string, patientId: string, patientName: string, doctorName: string, newDate: string, newTime: string) => {
    return notificationService.createActivity({
      userId: staffId,
      userName: staffName,
      userRole: 'staff',
      activityType: 'appointment_updated',
      title: 'Appointment Rescheduled',
      description: `Your appointment with Dr. ${doctorName} has been rescheduled to ${newDate} at ${newTime}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        doctorName,
        newDate,
        newTime 
      },
    });
  },

  invoiceCreatedForPatient: (staffId: string, staffName: string, patientId: string, patientName: string, invoiceNumber: string, amount: number, dueDate: string) => {
    return notificationService.createActivity({
      userId: staffId,
      userName: staffName,
      userRole: 'staff',
      activityType: 'invoice_created',
      title: 'New Invoice',
      description: `Invoice #${invoiceNumber} for ₱${amount.toLocaleString()} is due on ${dueDate}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        invoiceNumber,
        amount,
        dueDate 
      },
    });
  },

  nursingNoteAdded: (nurseId: string, nurseName: string, patientId: string, patientName: string, noteType: string, summary: string) => {
    return notificationService.createActivity({
      userId: nurseId,
      userName: nurseName,
      userRole: 'nurse',
      activityType: 'nursing_note_added',
      title: 'Nursing Note Added',
      description: `Nurse ${nurseName} added a ${noteType} note: ${summary}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        noteType,
        summary,
        nurseName 
      },
    });
  },

  patientAdmitted: (staffId: string, staffName: string, patientId: string, patientName: string, ward: string, bed: string) => {
    return notificationService.createActivity({
      userId: staffId,
      userName: staffName,
      userRole: 'staff',
      activityType: 'patient_admitted',
      title: 'Hospital Admission',
      description: `You have been admitted to ${ward}, Bed ${bed}`,
      metadata: { 
        patientId, 
        patientName,
        targetPatientId: patientId,
        targetUserId: patientId,
        ward,
        bed 
      },
    });
  },
};