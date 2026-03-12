import { activityAPI } from './api';

/**
 * Comprehensive notification helpers for all system actions
 * These functions send real-time notifications to specific users
 */

export const notifyUser = {
  // ============================================
  // PATIENT NOTIFICATIONS
  // ============================================

  patientRegistered: async (patientId: string, patientName: string, adminName: string) => {
    try {
      await activityAPI.create({
        type: 'patient_registered',
        title: 'Welcome to the Hospital!',
        message: `Your account has been created by ${adminName}. You can now access your medical records, appointments, and more.`,
        userId: patientId,
        metadata: {
          patientName,
          adminName,
        },
      });
      console.log('✅ Patient notified about registration');
    } catch (error) {
      console.error('Error notifying patient about registration:', error);
    }
  },

  // ============================================
  // APPOINTMENT NOTIFICATIONS
  // ============================================

  appointmentCreated: async (patientId: string, patientName: string, doctorName: string, date: string, time: string) => {
    try {
      await activityAPI.create({
        type: 'appointment_created',
        title: 'Appointment Scheduled',
        message: `Your appointment with Dr. ${doctorName} has been scheduled for ${date} at ${time}.`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          date,
          time,
        },
      });
      console.log('✅ Patient notified about appointment creation');
    } catch (error) {
      console.error('Error notifying patient about appointment:', error);
    }
  },

  appointmentUpdated: async (patientId: string, patientName: string, doctorName: string, date: string, time: string) => {
    try {
      await activityAPI.create({
        type: 'appointment_updated',
        title: 'Appointment Updated',
        message: `Your appointment with Dr. ${doctorName} has been rescheduled to ${date} at ${time}.`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          date,
          time,
        },
      });
      console.log('✅ Patient notified about appointment update');
    } catch (error) {
      console.error('Error notifying patient about appointment update:', error);
    }
  },

  appointmentCancelled: async (patientId: string, patientName: string, doctorName: string, date: string) => {
    try {
      await activityAPI.create({
        type: 'appointment_cancelled',
        title: 'Appointment Cancelled',
        message: `Your appointment with Dr. ${doctorName} scheduled for ${date} has been cancelled.`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          date,
        },
      });
      console.log('✅ Patient notified about appointment cancellation');
    } catch (error) {
      console.error('Error notifying patient about appointment cancellation:', error);
    }
  },

  // ============================================
  // MEDICAL RECORD NOTIFICATIONS
  // ============================================

  medicalRecordCreated: async (patientId: string, patientName: string, doctorName: string, diagnosis: string) => {
    try {
      await activityAPI.create({
        type: 'medical_record_created',
        title: 'New Medical Record',
        message: `Dr. ${doctorName} has added a new medical record to your file. Diagnosis: ${diagnosis}`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          diagnosis,
        },
      });
      console.log('✅ Patient notified about new medical record');
    } catch (error) {
      console.error('Error notifying patient about medical record:', error);
    }
  },

  // ============================================
  // PRESCRIPTION NOTIFICATIONS
  // ============================================

  prescriptionCreated: async (patientId: string, patientName: string, doctorName: string, medication: string, dosage: string) => {
    try {
      await activityAPI.create({
        type: 'prescription_created',
        title: 'New Prescription',
        message: `Dr. ${doctorName} has prescribed ${medication} (${dosage}). Please collect from the pharmacy.`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          medication,
          dosage,
        },
      });
      console.log('✅ Patient notified about new prescription');
    } catch (error) {
      console.error('Error notifying patient about prescription:', error);
    }
  },

  prescriptionUpdated: async (patientId: string, patientName: string, medication: string, status: string) => {
    try {
      await activityAPI.create({
        type: 'prescription_updated',
        title: 'Prescription Updated',
        message: `Your prescription for ${medication} status has been updated to: ${status}`,
        userId: patientId,
        metadata: {
          patientName,
          medication,
          status,
        },
      });
      console.log('✅ Patient notified about prescription update');
    } catch (error) {
      console.error('Error notifying patient about prescription update:', error);
    }
  },

  // ============================================
  // LAB TEST NOTIFICATIONS
  // ============================================

  labTestOrdered: async (patientId: string, patientName: string, testType: string, priority: string, notes?: string) => {
    try {
      await activityAPI.create({
        type: 'lab_test_ordered',
        title: 'New Lab Test Ordered',
        message: `A ${testType} test has been ordered for you. Priority: ${priority}${notes ? '. Notes: ' + notes : ''}`,
        userId: patientId,
        metadata: {
          patientName,
          testType,
          priority,
          notes,
        },
      });
      console.log('✅ Patient notified about lab test order');
    } catch (error) {
      console.error('Error notifying patient about lab test:', error);
    }
  },

  labTestCompleted: async (patientId: string, patientName: string, testType: string) => {
    try {
      await activityAPI.create({
        type: 'lab_test_completed',
        title: 'Lab Test Results Ready',
        message: `Your ${testType} test results are now available. Please check your lab results section.`,
        userId: patientId,
        metadata: {
          patientName,
          testType,
        },
      });
      console.log('✅ Patient notified about completed lab test');
    } catch (error) {
      console.error('Error notifying patient about lab test completion:', error);
    }
  },

  // ============================================
  // BILLING NOTIFICATIONS
  // ============================================

  invoiceCreated: async (patientId: string, patientName: string, amount: number, dueDate: string) => {
    try {
      await activityAPI.create({
        type: 'invoice_created',
        title: 'New Invoice Created',
        message: `A new invoice of ₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} has been generated for your account. Due date: ${dueDate}`,
        userId: patientId,
        metadata: {
          patientName,
          amount,
          dueDate,
        },
      });
      console.log('✅ Patient notified about new invoice');
    } catch (error) {
      console.error('Error notifying patient about invoice:', error);
    }
  },

  invoiceUpdated: async (patientId: string, patientName: string, amount: number, status: string) => {
    try {
      await activityAPI.create({
        type: 'invoice_updated',
        title: 'Invoice Updated',
        message: `Your invoice of ₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} has been updated. Status: ${status}`,
        userId: patientId,
        metadata: {
          patientName,
          amount,
          status,
        },
      });
      console.log('✅ Patient notified about invoice update');
    } catch (error) {
      console.error('Error notifying patient about invoice update:', error);
    }
  },

  paymentReceived: async (patientId: string, patientName: string, amount: number) => {
    try {
      await activityAPI.create({
        type: 'invoice_paid',
        title: 'Payment Received',
        message: `Your payment of ₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} has been received. Thank you!`,
        userId: patientId,
        metadata: {
          patientName,
          amount,
        },
      });
      console.log('✅ Patient notified about payment');
    } catch (error) {
      console.error('Error notifying patient about payment:', error);
    }
  },

  // ============================================
  // DOCTOR/NURSE NOTIFICATIONS
  // ============================================

  staffAssignedToPatient: async (staffId: string, staffName: string, patientName: string, role: string) => {
    try {
      await activityAPI.create({
        type: 'staff_assignment',
        title: 'New Patient Assignment',
        message: `You have been assigned to patient ${patientName} as their ${role}.`,
        userId: staffId,
        metadata: {
          staffName,
          patientName,
          role,
        },
      });
      console.log('✅ Staff notified about patient assignment');
    } catch (error) {
      console.error('Error notifying staff about assignment:', error);
    }
  },

  newAppointmentForDoctor: async (doctorId: string, doctorName: string, patientName: string, date: string, time: string) => {
    try {
      await activityAPI.create({
        type: 'appointment_created',
        title: 'New Appointment Scheduled',
        message: `You have a new appointment with ${patientName} on ${date} at ${time}.`,
        userId: doctorId,
        metadata: {
          doctorName,
          patientName,
          date,
          time,
        },
      });
      console.log('✅ Doctor notified about new appointment');
    } catch (error) {
      console.error('Error notifying doctor about appointment:', error);
    }
  },

  // ============================================
  // ADMIN NOTIFICATIONS (for staff management)
  // ============================================

  doctorAdded: async (adminId: string, doctorName: string, doctorEmail: string, specialization: string, department: string) => {
    try {
      await activityAPI.create({
        type: 'doctor_added',
        title: 'New Doctor Added',
        message: `Dr. ${doctorName} (${specialization}) has been added to ${department}. Email: ${doctorEmail}`,
        userId: adminId,
        metadata: {
          doctorName,
          doctorEmail,
          specialization,
          department,
        },
      });
      console.log('✅ Admin notified about new doctor');
    } catch (error) {
      console.error('Error notifying admin about new doctor:', error);
    }
  },

  nurseAdded: async (adminId: string, nurseName: string, nurseEmail: string, department: string, shift: string) => {
    try {
      await activityAPI.create({
        type: 'nurse_added',
        title: 'New Nurse Added',
        message: `Nurse ${nurseName} has been added to ${department}. Shift: ${shift}. Email: ${nurseEmail}`,
        userId: adminId,
        metadata: {
          nurseName,
          nurseEmail,
          department,
          shift,
        },
      });
      console.log('✅ Admin notified about new nurse');
    } catch (error) {
      console.error('Error notifying admin about new nurse:', error);
    }
  },

  staffWelcome: async (staffId: string, staffName: string, role: string, department: string, adminName: string) => {
    try {
      await activityAPI.create({
        type: 'staff_welcome',
        title: `Welcome to the Hospital Team!`,
        message: `Your ${role} account has been created by ${adminName}. You've been assigned to ${department}. You can now access the system with your credentials.`,
        userId: staffId,
        metadata: {
          staffName,
          role,
          department,
          adminName,
        },
      });
      console.log(`✅ ${role} notified about account creation`);
    } catch (error) {
      console.error(`Error notifying ${role} about account creation:`, error);
    }
  },

  staffUpdated: async (adminId: string, staffName: string, role: string, updateDetails: string) => {
    try {
      await activityAPI.create({
        type: 'staff_updated',
        title: 'Staff Member Updated',
        message: `${role} ${staffName} profile has been updated. ${updateDetails}`,
        userId: adminId,
        metadata: {
          staffName,
          role,
          updateDetails,
        },
      });
      console.log('✅ Admin notified about staff update');
    } catch (error) {
      console.error('Error notifying admin about staff update:', error);
    }
  },

  patientUpdated: async (adminId: string, patientName: string, updateDetails: string) => {
    try {
      await activityAPI.create({
        type: 'patient_updated',
        title: 'Patient Record Updated',
        message: `Patient ${patientName} record has been updated. ${updateDetails}`,
        userId: adminId,
        metadata: {
          patientName,
          updateDetails,
        },
      });
      console.log('✅ Admin notified about patient update');
    } catch (error) {
      console.error('Error notifying admin about patient update:', error);
    }
  },

  // ============================================
  // PHARMACY/INVENTORY NOTIFICATIONS
  // ============================================

  medicationAdded: async (adminId: string, medicationName: string, stock: number, category: string) => {
    try {
      await activityAPI.create({
        type: 'medication_added',
        title: 'New Medication Added',
        message: `${medicationName} (${category}) has been added to pharmacy inventory. Stock: ${stock} units`,
        userId: adminId,
        metadata: {
          medicationName,
          stock,
          category,
        },
      });
      console.log('✅ Admin notified about new medication');
    } catch (error) {
      console.error('Error notifying admin about new medication:', error);
    }
  },

  medicationUpdated: async (adminId: string, medicationName: string, previousStock: number, newStock: number, status: string) => {
    try {
      const stockChange = newStock - previousStock;
      const changeText = stockChange > 0 ? `increased by ${stockChange}` : `decreased by ${Math.abs(stockChange)}`;
      
      await activityAPI.create({
        type: 'medication_updated',
        title: 'Medication Stock Updated',
        message: `${medicationName} stock ${changeText}. Current stock: ${newStock} units. Status: ${status}`,
        userId: adminId,
        metadata: {
          medicationName,
          previousStock,
          newStock,
          status,
        },
      });
      console.log('✅ Admin notified about medication update');
    } catch (error) {
      console.error('Error notifying admin about medication update:', error);
    }
  },

  lowStockAlert: async (adminId: string, medicationName: string, currentStock: number, minStock: number) => {
    try {
      await activityAPI.create({
        type: 'low_stock_alert',
        title: '⚠️ Low Stock Alert',
        message: `${medicationName} is running low! Current stock: ${currentStock} units (Minimum: ${minStock}). Please reorder soon.`,
        userId: adminId,
        metadata: {
          medicationName,
          currentStock,
          minStock,
        },
      });
      console.log('✅ Admin notified about low stock');
    } catch (error) {
      console.error('Error notifying admin about low stock:', error);
    }
  },

  // ============================================
  // NURSE ACTION NOTIFICATIONS
  // ============================================

  vitalsRecorded: async (patientId: string, patientName: string, nurseName: string, vitals: string) => {
    try {
      await activityAPI.create({
        type: 'vitals_recorded',
        title: 'Vital Signs Recorded',
        message: `Nurse ${nurseName} has recorded your vital signs. ${vitals}`,
        userId: patientId,
        metadata: {
          patientName,
          nurseName,
          vitals,
        },
      });
      console.log('✅ Patient notified about vitals recording');
    } catch (error) {
      console.error('Error notifying patient about vitals:', error);
    }
  },

  medicationAdministered: async (patientId: string, patientName: string, medicationName: string, dosage: string, nurseName: string) => {
    try {
      await activityAPI.create({
        type: 'medication_administered',
        title: 'Medication Administered',
        message: `Nurse ${nurseName} has administered ${medicationName} (${dosage}) to you.`,
        userId: patientId,
        metadata: {
          patientName,
          medicationName,
          dosage,
          nurseName,
        },
      });
      console.log('✅ Patient notified about medication administration');
    } catch (error) {
      console.error('Error notifying patient about medication administration:', error);
    }
  },

  nursingNoteAdded: async (doctorId: string, patientName: string, nurseName: string, noteType: string) => {
    try {
      await activityAPI.create({
        type: 'nursing_note_added',
        title: 'New Nursing Note',
        message: `Nurse ${nurseName} added a ${noteType} note for patient ${patientName}.`,
        userId: doctorId,
        metadata: {
          patientName,
          nurseName,
          noteType,
        },
      });
      console.log('✅ Doctor notified about nursing note');
    } catch (error) {
      console.error('Error notifying doctor about nursing note:', error);
    }
  },

  shiftScheduled: async (nurseId: string, nurseName: string, shiftDate: string, shiftTime: string, department: string) => {
    try {
      await activityAPI.create({
        type: 'shift_scheduled',
        title: 'Shift Scheduled',
        message: `Your shift has been scheduled for ${shiftDate} at ${shiftTime} in ${department}.`,
        userId: nurseId,
        metadata: {
          nurseName,
          shiftDate,
          shiftTime,
          department,
        },
      });
      console.log('✅ Nurse notified about shift schedule');
    } catch (error) {
      console.error('Error notifying nurse about shift:', error);
    }
  },

  // ============================================
  // DOCTOR ACTION NOTIFICATIONS
  // ============================================

  appointmentStatusChanged: async (patientId: string, patientName: string, doctorName: string, newStatus: string, appointmentDate: string) => {
    try {
      await activityAPI.create({
        type: 'appointment_status_changed',
        title: 'Appointment Status Updated',
        message: `Dr. ${doctorName} has ${newStatus.toLowerCase()} your appointment scheduled for ${appointmentDate}.`,
        userId: patientId,
        metadata: {
          patientName,
          doctorName,
          newStatus,
          appointmentDate,
        },
      });
      console.log('✅ Patient notified about appointment status change');
    } catch (error) {
      console.error('Error notifying patient about appointment status change:', error);
    }
  },

  // ============================================
  // SYSTEM/ADMIN NOTIFICATIONS
  // ============================================

  systemAlert: async (adminId: string, title: string, message: string, metadata?: any) => {
    try {
      await activityAPI.create({
        type: 'system_alert',
        title,
        message,
        userId: adminId,
        metadata,
      });
      console.log('✅ Admin notified about system alert');
    } catch (error) {
      console.error('Error notifying admin about system alert:', error);
    }
  },

  // ============================================
  // MULTI-USER NOTIFICATIONS
  // ============================================

  notifyMultipleUsers: async (userIds: string[], type: string, title: string, message: string, metadata?: any) => {
    try {
      const promises = userIds.map(userId =>
        activityAPI.create({
          type,
          title,
          message,
          userId,
          metadata,
        })
      );
      await Promise.all(promises);
      console.log(`✅ ${userIds.length} users notified`);
    } catch (error) {
      console.error('Error notifying multiple users:', error);
    }
  },
};
