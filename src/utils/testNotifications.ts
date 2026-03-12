// Test utility to create sample notifications
// This is for testing purposes only

import { logActivity } from './notificationService';

export async function createTestNotifications(userId: string, userName: string, userRole: string) {
  try {
    console.log('Creating test notifications...');
    
    // Test 1: Patient registered
    await logActivity.patientRegistered(
      userId,
      userName,
      userRole,
      'John Doe'
    );
    
    // Test 2: Appointment created
    await logActivity.appointmentCreated(
      userId,
      userName,
      userRole,
      'Jane Smith',
      'Dr. Williams',
      '2024-12-01'
    );
    
    // Test 3: Medical record created
    await logActivity.medicalRecordCreated(
      userId,
      userName,
      userRole,
      'Robert Johnson',
      'Common Cold'
    );
    
    // Test 4: Prescription created
    await logActivity.prescriptionCreated(
      userId,
      userName,
      userRole,
      'Mary Wilson',
      'Amoxicillin 500mg'
    );
    
    // Test 5: Lab test ordered
    await logActivity.labTestOrdered(
      userId,
      userName,
      userRole,
      'David Brown',
      'Complete Blood Count (CBC)'
    );
    
    console.log('✅ Test notifications created successfully!');
    return true;
  } catch (error) {
    console.error('Error creating test notifications:', error);
    return false;
  }
}
