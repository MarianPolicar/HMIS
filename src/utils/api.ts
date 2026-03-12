import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7b5040f6`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// Generic API call function
async function apiCall(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `API call failed: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// ============================================
// PATIENT API
// ============================================

export const patientAPI = {
  getAll: async () => {
    return apiCall('/patients');
  },

  getById: async (id: string) => {
    return apiCall(`/patients/${id}`);
  },

  create: async (patientData: any) => {
    return apiCall('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  },

  update: async (id: string, patientData: any) => {
    return apiCall(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patientData),
    });
  },

  delete: async (id: string) => {
    return apiCall(`/patients/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// DOCTOR API
// ============================================

export const doctorAPI = {
  getAll: async () => {
    return apiCall('/doctors');
  },

  create: async (doctorData: any) => {
    return apiCall('/doctors', {
      method: 'POST',
      body: JSON.stringify(doctorData),
    });
  },

  update: async (id: string, doctorData: any) => {
    return apiCall(`/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(doctorData),
    });
  },
};

// ============================================
// NURSE API
// ============================================

export const nurseAPI = {
  getAll: async () => {
    return apiCall('/nurses');
  },

  create: async (nurseData: any) => {
    return apiCall('/nurses', {
      method: 'POST',
      body: JSON.stringify(nurseData),
    });
  },

  update: async (id: string, nurseData: any) => {
    return apiCall(`/nurses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(nurseData),
    });
  },
};

// ============================================
// APPOINTMENT API
// ============================================

export const appointmentAPI = {
  getAll: async () => {
    return apiCall('/appointments');
  },

  create: async (appointmentData: any) => {
    return apiCall('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });
  },

  update: async (id: string, appointmentData: any) => {
    return apiCall(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(appointmentData),
    });
  },
};

// ============================================
// MEDICATION API
// ============================================

export const medicationAPI = {
  getAll: async () => {
    return apiCall('/medications');
  },

  create: async (medicationData: any) => {
    return apiCall('/medications', {
      method: 'POST',
      body: JSON.stringify(medicationData),
    });
  },

  update: async (id: string, medicationData: any) => {
    return apiCall(`/medications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(medicationData),
    });
  },

  decreaseStock: async (id: string, quantity: number) => {
    return apiCall(`/medications/${id}/decrease-stock`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    });
  },
};

// ============================================
// INVOICE/BILLING API
// ============================================

export const invoiceAPI = {
  getAll: async () => {
    return apiCall('/invoices');
  },

  create: async (invoiceData: any) => {
    return apiCall('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });
  },

  update: async (id: string, invoiceData: any) => {
    return apiCall(`/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData),
    });
  },
};

// ============================================
// LAB TEST API
// ============================================

export const labTestAPI = {
  getAll: async () => {
    return apiCall('/lab-tests');
  },

  create: async (labTestData: any) => {
    return apiCall('/lab-tests', {
      method: 'POST',
      body: JSON.stringify(labTestData),
    });
  },

  update: async (id: string, labTestData: any) => {
    return apiCall(`/lab-tests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(labTestData),
    });
  },
};

// ============================================
// MEDICAL RECORDS (EMR) API
// ============================================

export const emrAPI = {
  getAll: async () => {
    return apiCall('/medical-records');
  },

  getByPatientId: async (patientId: string) => {
    return apiCall(`/medical-records/patient/${patientId}`);
  },

  create: async (recordData: any) => {
    return apiCall('/medical-records', {
      method: 'POST',
      body: JSON.stringify(recordData),
    });
  },

  update: async (id: string, recordData: any) => {
    return apiCall(`/medical-records/${id}`, {
      method: 'PUT',
      body: JSON.stringify(recordData),
    });
  },
};

// ============================================
// STATISTICS API
// ============================================

export const statisticsAPI = {
  getDashboard: async () => {
    return apiCall('/statistics/dashboard');
  },
};

// ============================================
// VITALS API
// ============================================

export const vitalAPI = {
  getAll: async () => {
    return apiCall('/vitals');
  },

  getByPatientId: async (patientId: string) => {
    return apiCall(`/vitals/patient/${patientId}`);
  },

  create: async (vitalData: any) => {
    return apiCall('/vitals', {
      method: 'POST',
      body: JSON.stringify(vitalData),
    });
  },

  update: async (id: string, vitalData: any) => {
    return apiCall(`/vitals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(vitalData),
    });
  },
};

// ============================================
// MEDICATION ADMINISTRATION API
// ============================================

export const medicationAdminAPI = {
  getAll: async () => {
    return apiCall('/medication-admin');
  },

  getByPatientId: async (patientId: string) => {
    return apiCall(`/medication-admin/patient/${patientId}`);
  },

  create: async (adminData: any) => {
    return apiCall('/medication-admin', {
      method: 'POST',
      body: JSON.stringify(adminData),
    });
  },

  update: async (id: string, adminData: any) => {
    return apiCall(`/medication-admin/${id}`, {
      method: 'PUT',
      body: JSON.stringify(adminData),
    });
  },
};

// ============================================
// NURSING NOTES API
// ============================================

export const nursingNoteAPI = {
  getAll: async () => {
    return apiCall('/nursing-notes');
  },

  getByPatientId: async (patientId: string) => {
    return apiCall(`/nursing-notes/patient/${patientId}`);
  },

  create: async (noteData: any) => {
    return apiCall('/nursing-notes', {
      method: 'POST',
      body: JSON.stringify(noteData),
    });
  },

  update: async (id: string, noteData: any) => {
    return apiCall(`/nursing-notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(noteData),
    });
  },
};

// ============================================
// SHIFT SCHEDULE API
// ============================================

export const shiftAPI = {
  getAll: async () => {
    return apiCall('/shifts');
  },

  getById: async (id: string) => {
    return apiCall(`/shifts/${id}`);
  },

  getByNurse: async (nurseId: string) => {
    return apiCall(`/shifts/nurse/${nurseId}`);
  },

  getByDateRange: async (startDate: string, endDate: string) => {
    return apiCall('/shifts/range', {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate }),
    });
  },

  create: async (shiftData: any) => {
    return apiCall('/shifts', {
      method: 'POST',
      body: JSON.stringify(shiftData),
    });
  },

  update: async (id: string, shiftData: any) => {
    return apiCall(`/shifts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(shiftData),
    });
  },

  delete: async (id: string) => {
    return apiCall(`/shifts/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// ACTIVITY/NOTIFICATION API
// ============================================

export const activityAPI = {
  getAll: async () => {
    return apiCall('/activities');
  },

  getByUserId: async (userId: string) => {
    return apiCall(`/activities/user/${userId}`);
  },

  create: async (activityData: any) => {
    return apiCall('/activities', {
      method: 'POST',
      body: JSON.stringify(activityData),
    });
  },

  update: async (id: string, activityData: any) => {
    return apiCall(`/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(activityData),
    });
  },

  markAsRead: async (id: string) => {
    return apiCall(`/activities/${id}/read`, {
      method: 'PUT',
    });
  },

  markAllAsRead: async (userId: string) => {
    return apiCall(`/activities/user/${userId}/read-all`, {
      method: 'PUT',
    });
  },

  delete: async (id: string) => {
    return apiCall(`/activities/${id}`, {
      method: 'DELETE',
    });
  },
};