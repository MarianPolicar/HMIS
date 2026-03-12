// Unified API Client for Global Search
// This module provides a consistent interface for all API calls

import {
  patientAPI,
  doctorAPI,
  nurseAPI,
  appointmentAPI,
  medicationAPI,
  invoiceAPI,
  labTestAPI,
  emrAPI,
} from '../api';

// Helper to extract data from API response
const extractData = async (apiCall: Promise<any>) => {
  const response = await apiCall;
  // API returns { success: true, data: [...] }
  return response.data || [];
};

export const apiClient = {
  patients: {
    getAll: async () => extractData(patientAPI.getAll()),
    getById: async (id: string) => extractData(patientAPI.getById(id)),
    create: patientAPI.create,
    update: patientAPI.update,
    delete: patientAPI.delete,
  },
  doctors: {
    getAll: async () => extractData(doctorAPI.getAll()),
    create: doctorAPI.create,
    update: doctorAPI.update,
    delete: doctorAPI.delete,
  },
  nurses: {
    getAll: async () => extractData(nurseAPI.getAll()),
    create: nurseAPI.create,
    update: nurseAPI.update,
    delete: nurseAPI.delete,
  },
  appointments: {
    getAll: async () => extractData(appointmentAPI.getAll()),
    getById: async (id: string) => extractData(appointmentAPI.getById(id)),
    create: appointmentAPI.create,
    update: appointmentAPI.update,
    delete: appointmentAPI.delete,
  },
  pharmacy: {
    getAll: async () => extractData(medicationAPI.getAll()),
    getById: async (id: string) => extractData(medicationAPI.getById(id)),
    create: medicationAPI.create,
    update: medicationAPI.update,
    delete: medicationAPI.delete,
  },
  billing: {
    getAll: async () => extractData(invoiceAPI.getAll()),
    getById: async (id: string) => extractData(invoiceAPI.getById(id)),
    create: invoiceAPI.create,
    update: invoiceAPI.update,
    delete: invoiceAPI.delete,
  },
  laboratory: {
    getAll: async () => extractData(labTestAPI.getAll()),
    getById: async (id: string) => extractData(labTestAPI.getById(id)),
    create: labTestAPI.create,
    update: labTestAPI.update,
    delete: labTestAPI.delete,
  },
  emr: {
    getAll: async () => extractData(emrAPI.getAll()),
    getById: async (id: string) => extractData(emrAPI.getById(id)),
    create: emrAPI.create,
    update: emrAPI.update,
    delete: emrAPI.delete,
  },
};