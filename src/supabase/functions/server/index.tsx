import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import shiftRoutes from "./shift.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

// Handle OPTIONS requests explicitly
app.options("/*", (c) => {
  return c.text("", 204);
});

// Error handler middleware
app.onError((err, c) => {
  console.error('❌ Server error:', err);
  return c.json({ 
    success: false, 
    error: err.message || 'Internal server error' 
  }, 500);
});

// Catch-all 404 handler
app.notFound((c) => {
  return c.json({ 
    success: false, 
    error: 'Route not found' 
  }, 404);
});

// Register shift routes
app.route('/', shiftRoutes);

// Health check endpoint
app.get("/make-server-7b5040f6/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================
// PATIENT MANAGEMENT ENDPOINTS
// ============================================

// Get all patients
app.get("/make-server-7b5040f6/patients", async (c) => {
  try {
    const patients = await kv.getByPrefix("patient:");
    return c.json({ success: true, data: patients });
  } catch (error) {
    console.error("Error fetching patients:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get single patient
app.get("/make-server-7b5040f6/patients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const patient = await kv.get(`patient:${id}`);
    
    if (!patient) {
      return c.json({ success: false, error: "Patient not found" }, 404);
    }
    
    return c.json({ success: true, data: patient });
  } catch (error) {
    console.error("Error fetching patient:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create patient
app.post("/make-server-7b5040f6/patients", async (c) => {
  try {
    const body = await c.req.json();
    
    // Generate patient ID
    const patientCount = (await kv.getByPrefix("patient:")).length;
    const patientId = `P2024-${String(patientCount + 1).padStart(4, '0')}`;
    
    // If email and password are provided, create Supabase auth user
    if (body.email && body.password) {
      try {
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL') || '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
        );
        
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: body.email,
          password: body.password,
          email_confirm: true, // Auto-confirm email since email server is not configured
          user_metadata: {
            role: 'patient',
            patientId: patientId,
            name: body.name || `${body.firstName} ${body.lastName}`,
            phone: body.phone,
            age: body.age,
            gender: body.gender,
          }
        });

        if (authError) {
          console.error('Error creating Supabase auth user for patient:', authError);
          return c.json({ 
            success: false, 
            error: `Failed to create patient login: ${authError.message}` 
          }, 400);
        }

        console.log('✅ Patient auth user created:', authData.user.email);
      } catch (authError) {
        console.error('Error in auth user creation:', authError);
        return c.json({ 
          success: false, 
          error: `Authentication setup failed: ${String(authError)}` 
        }, 500);
      }
    }
    
    // Create patient record (without password for security)
    const { password, ...patientDataWithoutPassword } = body;
    const patient = {
      id: patientId,
      ...patientDataWithoutPassword,
      status: body.status || 'Active',
      admissionStatus: body.admissionStatus || 'Outpatient',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`patient:${patientId}`, patient);
    
    return c.json({ success: true, data: patient });
  } catch (error) {
    console.error("Error creating patient:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update patient
app.put("/make-server-7b5040f6/patients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingPatient = await kv.get(`patient:${id}`);
    if (!existingPatient) {
      return c.json({ success: false, error: "Patient not found" }, 404);
    }
    
    const updatedPatient = {
      ...existingPatient,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`patient:${id}`, updatedPatient);
    
    return c.json({ success: true, data: updatedPatient });
  } catch (error) {
    console.error("Error updating patient:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Delete patient
app.delete("/make-server-7b5040f6/patients/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`patient:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting patient:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// DOCTOR MANAGEMENT ENDPOINTS
// ============================================

// Get all doctors
app.get("/make-server-7b5040f6/doctors", async (c) => {
  try {
    const doctors = await kv.getByPrefix("doctor:");
    
    // Get Supabase auth users to map doctor IDs to auth user IDs
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
    );
    
    const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.warn('Could not fetch auth users for doctors:', userError);
      return c.json({ success: true, data: doctors });
    }
    
    // Map doctor records to include their Supabase Auth user ID
    const doctorsWithAuthId = doctors.map(doctor => {
      // Find the auth user that has this doctorId in their metadata
      const authUser = userData.users.find(user => 
        user.user_metadata?.doctorId === doctor.id || 
        user.user_metadata?.role === 'doctor' && user.email === doctor.email
      );
      
      return {
        ...doctor,
        authUserId: authUser?.id, // Add the Supabase Auth user ID
      };
    });
    
    return c.json({ success: true, data: doctorsWithAuthId });
  } catch (error) {
    console.error("Error fetching doctors:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create doctor
app.post("/make-server-7b5040f6/doctors", async (c) => {
  try {
    const body = await c.req.json();
    
    const doctorCount = (await kv.getByPrefix("doctor:")).length;
    const doctorId = `D${String(doctorCount + 1).padStart(4, '0')}`;
    
    // Create Supabase auth user if email and password provided
    if (body.email && body.password) {
      try {
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL') || '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
        );
        
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: body.email,
          password: body.password,
          user_metadata: { 
            name: body.name,
            role: 'doctor',
            doctorId: doctorId,
            department: body.department,
            specialization: body.specialization,
          },
          // Automatically confirm the user's email since an email server hasn't been configured
          email_confirm: true
        });
        
        if (authError) {
          console.error('Error creating auth user for doctor:', authError);
          return c.json({ success: false, error: `Auth error: ${authError.message}` }, 500);
        }
        
        console.log('✅ Auth user created for doctor:', authData.user?.email);
      } catch (authException) {
        console.error('Exception creating auth user for doctor:', authException);
        return c.json({ success: false, error: 'Failed to create authentication account' }, 500);
      }
    }
    
    // Don't store password in KV store
    const { password, ...doctorDataWithoutPassword } = body;
    
    const doctor = {
      id: doctorId,
      ...doctorDataWithoutPassword,
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`doctor:${doctorId}`, doctor);
    
    return c.json({ success: true, data: doctor });
  } catch (error) {
    console.error("Error creating doctor:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update doctor
app.put("/make-server-7b5040f6/doctors/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingDoctor = await kv.get(`doctor:${id}`);
    if (!existingDoctor) {
      return c.json({ success: false, error: "Doctor not found" }, 404);
    }
    
    const updatedDoctor = {
      ...existingDoctor,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`doctor:${id}`, updatedDoctor);
    
    return c.json({ success: true, data: updatedDoctor });
  } catch (error) {
    console.error("Error updating doctor:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// NURSE MANAGEMENT ENDPOINTS
// ============================================

// Get all nurses
app.get("/make-server-7b5040f6/nurses", async (c) => {
  try {
    const nurses = await kv.getByPrefix("nurse:");
    
    // Get Supabase auth users to map nurse IDs to auth user IDs
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
    );
    
    const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.warn('Could not fetch auth users for nurses:', userError);
      return c.json({ success: true, data: nurses });
    }
    
    // Map nurse records to include their Supabase Auth user ID
    const nursesWithAuthId = nurses.map(nurse => {
      // Find the auth user that has this nurseId in their metadata
      const authUser = userData.users.find(user => 
        user.user_metadata?.nurseId === nurse.id || 
        user.user_metadata?.role === 'nurse' && user.email === nurse.email
      );
      
      return {
        ...nurse,
        authUserId: authUser?.id, // Add the Supabase Auth user ID
      };
    });
    
    return c.json({ success: true, data: nursesWithAuthId });
  } catch (error) {
    console.error("Error fetching nurses:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create nurse
app.post("/make-server-7b5040f6/nurses", async (c) => {
  try {
    const body = await c.req.json();
    
    const nurseCount = (await kv.getByPrefix("nurse:")).length;
    const nurseId = `N${String(nurseCount + 1).padStart(4, '0')}`;
    
    // Create Supabase auth user if email and password provided
    if (body.email && body.password) {
      try {
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL') || '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
        );
        
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: body.email,
          password: body.password,
          user_metadata: { 
            name: body.name,
            role: 'nurse',
            nurseId: nurseId,
            department: body.department,
            shift: body.shift,
          },
          // Automatically confirm the user's email since an email server hasn't been configured
          email_confirm: true
        });
        
        if (authError) {
          console.error('Error creating auth user for nurse:', authError);
          return c.json({ success: false, error: `Auth error: ${authError.message}` }, 500);
        }
        
        console.log('✅ Auth user created for nurse:', authData.user?.email);
      } catch (authException) {
        console.error('Exception creating auth user for nurse:', authException);
        return c.json({ success: false, error: 'Failed to create authentication account' }, 500);
      }
    }
    
    // Don't store password in KV store
    const { password, ...nurseDataWithoutPassword } = body;
    
    const nurse = {
      id: nurseId,
      ...nurseDataWithoutPassword,
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`nurse:${nurseId}`, nurse);
    
    return c.json({ success: true, data: nurse });
  } catch (error) {
    console.error("Error creating nurse:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// APPOINTMENT ENDPOINTS
// ============================================

// Get all appointments
app.get("/make-server-7b5040f6/appointments", async (c) => {
  try {
    const appointments = await kv.getByPrefix("appointment:");
    return c.json({ success: true, data: appointments });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create appointment
app.post("/make-server-7b5040f6/appointments", async (c) => {
  try {
    const body = await c.req.json();
    
    const appointmentCount = (await kv.getByPrefix("appointment:")).length;
    const appointmentId = `APT-${String(appointmentCount + 1).padStart(6, '0')}`;
    
    const appointment = {
      id: appointmentId,
      ...body,
      status: body.status || 'Scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`appointment:${appointmentId}`, appointment);
    
    return c.json({ success: true, data: appointment });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update appointment
app.put("/make-server-7b5040f6/appointments/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingAppointment = await kv.get(`appointment:${id}`);
    if (!existingAppointment) {
      return c.json({ success: false, error: "Appointment not found" }, 404);
    }
    
    const updatedAppointment = {
      ...existingAppointment,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`appointment:${id}`, updatedAppointment);
    
    return c.json({ success: true, data: updatedAppointment });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// PHARMACY ENDPOINTS
// ============================================

// Get all medications
app.get("/make-server-7b5040f6/medications", async (c) => {
  try {
    const medications = await kv.getByPrefix("medication:");
    return c.json({ success: true, data: medications });
  } catch (error) {
    console.error("Error fetching medications:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create medication
app.post("/make-server-7b5040f6/medications", async (c) => {
  try {
    const body = await c.req.json();
    
    const medCount = (await kv.getByPrefix("medication:")).length;
    const medId = `MED-${String(medCount + 1).padStart(6, '0')}`;
    
    const medication = {
      id: medId,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`medication:${medId}`, medication);
    
    return c.json({ success: true, data: medication });
  } catch (error) {
    console.error("Error creating medication:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update medication
app.put("/make-server-7b5040f6/medications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingMed = await kv.get(`medication:${id}`);
    if (!existingMed) {
      return c.json({ success: false, error: "Medication not found" }, 404);
    }
    
    const updatedMed = {
      ...existingMed,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`medication:${id}`, updatedMed);
    
    return c.json({ success: true, data: updatedMed });
  } catch (error) {
    console.error("Error updating medication:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Decrease medication stock (for when nurse administers medication)
app.post("/make-server-7b5040f6/medications/:id/decrease-stock", async (c) => {
  try {
    const id = c.req.param("id");
    const { quantity } = await c.req.json();
    
    const existingMed = await kv.get(`medication:${id}`);
    if (!existingMed) {
      return c.json({ success: false, error: "Medication not found" }, 404);
    }
    
    const currentStock = parseInt(existingMed.stock) || 0;
    const decreaseAmount = parseInt(quantity) || 1;
    
    if (currentStock < decreaseAmount) {
      return c.json({ 
        success: false, 
        error: `Insufficient stock. Available: ${currentStock}, Requested: ${decreaseAmount}` 
      }, 400);
    }
    
    const newStock = currentStock - decreaseAmount;
    const minStock = parseInt(existingMed.minStock) || 100;
    
    // Update status based on new stock level
    let status = 'In Stock';
    if (newStock <= 0) {
      status = 'Out of Stock';
    } else if (newStock <= 50) {
      status = 'Critical';
    } else if (newStock <= minStock) {
      status = 'Low Stock';
    }
    
    const updatedMed = {
      ...existingMed,
      stock: newStock,
      status,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`medication:${id}`, updatedMed);
    
    return c.json({ 
      success: true, 
      data: updatedMed,
      message: `Stock decreased by ${decreaseAmount}. New stock: ${newStock}` 
    });
  } catch (error) {
    console.error("Error decreasing medication stock:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// BILLING ENDPOINTS
// ============================================

// Get all invoices
app.get("/make-server-7b5040f6/invoices", async (c) => {
  try {
    const invoices = await kv.getByPrefix("invoice:");
    return c.json({ success: true, data: invoices });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create invoice
app.post("/make-server-7b5040f6/invoices", async (c) => {
  try {
    const body = await c.req.json();
    
    const invoiceCount = (await kv.getByPrefix("invoice:")).length;
    const invoiceId = `INV-${String(invoiceCount + 1).padStart(6, '0')}`;
    
    const invoice = {
      id: invoiceId,
      ...body,
      status: body.status || 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`invoice:${invoiceId}`, invoice);
    
    return c.json({ success: true, data: invoice });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update invoice
app.put("/make-server-7b5040f6/invoices/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingInvoice = await kv.get(`invoice:${id}`);
    if (!existingInvoice) {
      return c.json({ success: false, error: "Invoice not found" }, 404);
    }
    
    const updatedInvoice = {
      ...existingInvoice,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`invoice:${id}`, updatedInvoice);
    
    return c.json({ success: true, data: updatedInvoice });
  } catch (error) {
    console.error("Error updating invoice:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// LAB TESTS ENDPOINTS
// ============================================

// Get all lab tests
app.get("/make-server-7b5040f6/lab-tests", async (c) => {
  try {
    const labTests = await kv.getByPrefix("labtest:");
    return c.json({ success: true, data: labTests });
  } catch (error) {
    console.error("Error fetching lab tests:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create lab test
app.post("/make-server-7b5040f6/lab-tests", async (c) => {
  try {
    const body = await c.req.json();
    
    const testCount = (await kv.getByPrefix("labtest:")).length;
    const testId = `LAB-${String(testCount + 1).padStart(6, '0')}`;
    
    const labTest = {
      id: testId,
      ...body,
      status: body.status || 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`labtest:${testId}`, labTest);
    
    return c.json({ success: true, data: labTest });
  } catch (error) {
    console.error("Error creating lab test:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update lab test
app.put("/make-server-7b5040f6/lab-tests/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingTest = await kv.get(`labtest:${id}`);
    if (!existingTest) {
      return c.json({ success: false, error: "Lab test not found" }, 404);
    }
    
    const updatedTest = {
      ...existingTest,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`labtest:${id}`, updatedTest);
    
    return c.json({ success: true, data: updatedTest });
  } catch (error) {
    console.error("Error updating lab test:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// EMR (Electronic Medical Records) ENDPOINTS
// ============================================

// Get all medical records
app.get("/make-server-7b5040f6/medical-records", async (c) => {
  try {
    const records = await kv.getByPrefix("emr:");
    return c.json({ success: true, data: records });
  } catch (error) {
    console.error("Error fetching medical records:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get medical records for a specific patient
app.get("/make-server-7b5040f6/medical-records/patient/:patientId", async (c) => {
  try {
    const patientId = c.req.param("patientId");
    const allRecords = await kv.getByPrefix("emr:");
    const patientRecords = allRecords.filter((record: any) => record.patientId === patientId);
    return c.json({ success: true, data: patientRecords });
  } catch (error) {
    console.error("Error fetching patient medical records:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create medical record
app.post("/make-server-7b5040f6/medical-records", async (c) => {
  try {
    const body = await c.req.json();
    
    const recordCount = (await kv.getByPrefix("emr:")).length;
    const recordId = `EMR-${String(recordCount + 1).padStart(6, '0')}`;
    
    const record = {
      id: recordId,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`emr:${recordId}`, record);
    
    return c.json({ success: true, data: record });
  } catch (error) {
    console.error("Error creating medical record:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update medical record
app.put("/make-server-7b5040f6/medical-records/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existingRecord = await kv.get(`emr:${id}`);
    if (!existingRecord) {
      return c.json({ success: false, error: "Medical record not found" }, 404);
    }
    
    const updatedRecord = {
      ...existingRecord,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`emr:${id}`, updatedRecord);
    
    return c.json({ success: true, data: updatedRecord });
  } catch (error) {
    console.error("Error updating medical record:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// STATISTICS ENDPOINTS
// ============================================

// Get dashboard statistics
app.get("/make-server-7b5040f6/statistics/dashboard", async (c) => {
  try {
    const [patients, doctors, nurses, appointments, invoices] = await Promise.all([
      kv.getByPrefix("patient:"),
      kv.getByPrefix("doctor:"),
      kv.getByPrefix("nurse:"),
      kv.getByPrefix("appointment:"),
      kv.getByPrefix("invoice:"),
    ]);
    
    const stats = {
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      totalNurses: nurses.length,
      totalAppointments: appointments.length,
      todayAppointments: appointments.filter((apt: any) => {
        const today = new Date().toISOString().split('T')[0];
        return apt.date?.startsWith(today);
      }).length,
      pendingInvoices: invoices.filter((inv: any) => inv.status === 'Pending').length,
      admittedPatients: patients.filter((p: any) => p.admissionStatus === 'Admitted').length,
      criticalPatients: patients.filter((p: any) => p.status === 'Critical').length,
    };
    
    return c.json({ success: true, data: stats });
  } catch (error) {
    console.error("Error fetching statistics:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// VITALS ROUTES
// ============================================

app.get("/make-server-7b5040f6/vitals", async (c) => {
  try {
    const vitals = await kv.getByPrefix("vital:");
    return c.json({ success: true, data: vitals });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.post("/make-server-7b5040f6/vitals", async (c) => {
  try {
    const body = await c.req.json();
    const id = `V${Date.now().toString().slice(-6)}`;
    const vital = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`vital:${id}`, vital);
    return c.json({ success: true, data: vital });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.put("/make-server-7b5040f6/vitals/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`vital:${id}`);
    
    if (!existing) {
      return c.json({ success: false, error: "Vital record not found" }, 404);
    }

    const updated = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`vital:${id}`, updated);
    return c.json({ success: true, data: updated });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// MEDICATION ADMINISTRATION ROUTES
// ============================================

app.get("/make-server-7b5040f6/medication-admin", async (c) => {
  try {
    const records = await kv.getByPrefix("medadmin:");
    return c.json({ success: true, data: records });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.post("/make-server-7b5040f6/medication-admin", async (c) => {
  try {
    const body = await c.req.json();
    const id = `MA${Date.now().toString().slice(-6)}`;
    const record = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`medadmin:${id}`, record);
    return c.json({ success: true, data: record });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.put("/make-server-7b5040f6/medication-admin/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`medadmin:${id}`);
    
    if (!existing) {
      return c.json({ success: false, error: "Medication admin record not found" }, 404);
    }

    const updated = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`medadmin:${id}`, updated);
    return c.json({ success: true, data: updated });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// NURSING NOTES ROUTES
// ============================================

app.get("/make-server-7b5040f6/nursing-notes", async (c) => {
  try {
    const notes = await kv.getByPrefix("nursingnote:");
    return c.json({ success: true, data: notes });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.post("/make-server-7b5040f6/nursing-notes", async (c) => {
  try {
    const body = await c.req.json();
    const id = `NN${Date.now().toString().slice(-6)}`;
    const note = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`nursingnote:${id}`, note);
    return c.json({ success: true, data: note });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

app.put("/make-server-7b5040f6/nursing-notes/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`nursingnote:${id}`);
    
    if (!existing) {
      return c.json({ success: false, error: "Nursing note not found" }, 404);
    }

    const updated = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`nursingnote:${id}`, updated);
    return c.json({ success: true, data: updated });
  } catch (error) {
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// ACTIVITY LOG / NOTIFICATION ENDPOINTS
// ============================================

// Get all activities
app.get("/make-server-7b5040f6/activities", async (c) => {
  try {
    const activities = await kv.getByPrefix("activity:");
    // Sort by timestamp descending (newest first)
    const sortedActivities = activities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return c.json({ success: true, data: sortedActivities });
  } catch (error) {
    console.error("Error fetching activities:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get activities for specific user
app.get("/make-server-7b5040f6/activities/user/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const userRole = c.req.query("role"); // Get role from query params
    const allActivities = await kv.getByPrefix("activity:");
    
    // Filter activities based on role and relevance
    let userActivities = allActivities.filter(activity => {
      // Always show activities created by this user
      if (activity.userId === userId) return true;
      
      // Always show activities targeted to this user
      if (activity.metadata?.targetUserId === userId) return true;
      
      // Role-specific filtering
      if (userRole) {
        // Admin sees everything
        if (userRole === 'admin') return true;
        
        // Doctors see patient-related activities
        if (userRole === 'doctor') {
          return activity.activityType === 'patient_registered' ||
                 activity.activityType === 'patient_admitted' ||
                 activity.activityType === 'lab_test_completed' ||
                 activity.activityType === 'appointment_created' ||
                 activity.activityType === 'medication_administered' ||
                 activity.activityType === 'invoice_created';
        }
        
        // Nurses see patient care activities
        if (userRole === 'nurse') {
          return activity.activityType === 'patient_registered' ||
                 activity.activityType === 'patient_admitted' ||
                 activity.activityType === 'prescription_created' ||
                 activity.activityType === 'lab_test_ordered' ||
                 activity.activityType === 'appointment_created';
        }
        
        // Staff see administrative activities
        if (userRole === 'staff') {
          return activity.activityType === 'patient_registered' ||
                 activity.activityType === 'appointment_created' ||
                 activity.activityType === 'appointment_updated' ||
                 activity.activityType === 'appointment_cancelled';
        }
        
        // Patients see their own activities only
        if (userRole === 'patient') {
          return activity.metadata?.patientId === userId ||
                 activity.metadata?.targetPatientId === userId;
        }
      }
      
      return false;
    });
    
    // Sort by timestamp descending
    const sortedActivities = userActivities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    return c.json({ success: true, data: sortedActivities });
  } catch (error) {
    console.error("Error fetching user activities:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create activity log
app.post("/make-server-7b5040f6/activities", async (c) => {
  try {
    const body = await c.req.json();
    
    // Generate activity ID
    const activityCount = (await kv.getByPrefix("activity:")).length;
    const activityId = `ACT-${Date.now()}-${activityCount + 1}`;
    
    const activity = {
      id: activityId,
      ...body,
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    await kv.set(`activity:${activityId}`, activity);
    
    return c.json({ success: true, data: activity });
  } catch (error) {
    console.error("Error creating activity:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Mark activity as read
app.put("/make-server-7b5040f6/activities/:id/read", async (c) => {
  try {
    const id = c.req.param("id");
    const activity = await kv.get(`activity:${id}`);
    
    if (!activity) {
      return c.json({ success: false, error: "Activity not found" }, 404);
    }
    
    const updatedActivity = {
      ...activity,
      read: true,
    };
    
    await kv.set(`activity:${id}`, updatedActivity);
    
    return c.json({ success: true, data: updatedActivity });
  } catch (error) {
    console.error("Error marking activity as read:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Mark all activities as read for a user
app.put("/make-server-7b5040f6/activities/user/:userId/read-all", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allActivities = await kv.getByPrefix("activity:");
    
    const userActivities = allActivities.filter(activity => 
      activity.userId === userId || 
      activity.metadata?.targetUserId === userId
    );
    
    const updates = userActivities.map(activity => {
      const updated = { ...activity, read: true };
      return kv.set(`activity:${activity.id}`, updated);
    });
    
    await Promise.all(updates);
    
    return c.json({ success: true, message: "All activities marked as read" });
  } catch (error) {
    console.error("Error marking all activities as read:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// ADMIN ACCOUNT CREATION ENDPOINT
// ============================================

// Get all admins
app.get("/make-server-7b5040f6/admins", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
    );
    
    // Get all users from Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.error('Error fetching users:', userError);
      return c.json({ success: false, error: 'Failed to fetch users' }, 500);
    }
    
    // Filter for admin users
    const admins = userData.users
      .filter(user => user.user_metadata?.role === 'admin')
      .map(user => ({
        id: user.id,
        name: user.user_metadata?.name || 'Admin User',
        email: user.email,
        role: 'admin',
      }));
    
    return c.json({ success: true, data: admins });
  } catch (error) {
    console.error("Error fetching admins:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create admin account (should be protected in production)
app.post("/make-server-7b5040f6/admin/create", async (c) => {
  try {
    const body = await c.req.json();
    
    if (!body.email || !body.password) {
      return c.json({ 
        success: false, 
        error: "Email and password are required" 
      }, 400);
    }
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
    );
    
    // Check if user already exists
    const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers();
    
    if (!listError && existingUsers) {
      const userExists = existingUsers.users.some(user => user.email === body.email);
      
      if (userExists) {
        console.log('ℹ️ Admin user already exists:', body.email);
        return c.json({ 
          success: true, 
          message: 'Admin account already exists',
          alreadyExists: true,
          data: {
            email: body.email,
            role: 'admin'
          }
        });
      }
    }
    
    // Create admin user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: body.email,
      password: body.password,
      user_metadata: { 
        name: body.name || 'Admin User',
        role: 'admin',
      },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    });
    
    if (authError) {
      // Handle the case where user exists (fallback if list check didn't catch it)
      if (authError.message?.includes('already') || authError.message?.includes('exists')) {
        console.log('ℹ️ Admin user already exists (from error):', body.email);
        return c.json({ 
          success: true, 
          message: 'Admin account already exists',
          alreadyExists: true,
          data: {
            email: body.email,
            role: 'admin'
          }
        });
      }
      
      console.error('Error creating admin user:', authError);
      return c.json({ 
        success: false, 
        error: `Failed to create admin account: ${authError.message}` 
      }, 400);
    }
    
    console.log('✅ Admin user created:', authData.user?.email);
    
    return c.json({ 
      success: true, 
      message: 'Admin account created successfully',
      data: {
        id: authData.user?.id,
        email: authData.user?.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error("Error creating admin account:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ============================================
// MESSAGING SYSTEM ENDPOINTS
// ============================================

// Get all conversations for a user
app.get("/make-server-7b5040f6/messages/conversations/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    console.log('📬 Fetching conversations for user:', userId);
    
    const allMessages = await kv.getByPrefix("message:");
    console.log('📨 Total messages in database:', allMessages.length);
    
    // Group messages by conversation
    const conversationsMap = new Map();
    
    for (const message of allMessages) {
      const conversationId = message.conversationId;
      
      // Only include conversations where the user is a participant
      if (message.senderId === userId || message.receiverId === userId) {
        console.log('✅ Message included for user:', {
          messageId: message.id,
          senderId: message.senderId,
          receiverId: message.receiverId,
          conversationId: conversationId
        });
        
        if (!conversationsMap.has(conversationId)) {
          const participantId = message.senderId === userId ? message.receiverId : message.senderId;
          const participantName = message.senderId === userId ? message.receiverName : message.senderName;
          const participantRole = message.senderId === userId ? message.receiverRole : message.senderRole;
          
          conversationsMap.set(conversationId, {
            id: conversationId,
            participantId,
            participantName,
            participantRole,
            lastMessage: message.content,
            lastMessageTime: message.timestamp,
            unreadCount: 0,
            messages: []
          });
        }
        
        const conversation = conversationsMap.get(conversationId);
        conversation.messages.push(message);
        
        // Update last message if this message is newer
        if (new Date(message.timestamp) > new Date(conversation.lastMessageTime)) {
          conversation.lastMessage = message.content;
          conversation.lastMessageTime = message.timestamp;
        }
        
        // Count unread messages
        if (message.receiverId === userId && !message.read) {
          conversation.unreadCount++;
        }
      }
    }
    
    // Convert map to array and sort by last message time
    const conversations = Array.from(conversationsMap.values())
      .map(({ messages, ...conv }) => conv) // Remove messages array from response
      .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
    
    console.log('💬 Returning conversations:', conversations.length);
    
    return c.json({ success: true, data: conversations });
  } catch (error) {
    console.error("❌ Error fetching conversations:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get messages for a specific conversation
app.get("/make-server-7b5040f6/messages/conversation/:conversationId", async (c) => {
  try {
    const conversationId = c.req.param("conversationId");
    const allMessages = await kv.getByPrefix("message:");
    
    const messages = allMessages
      .filter(msg => msg.conversationId === conversationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    return c.json({ success: true, data: messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Send a message
app.post("/make-server-7b5040f6/messages/send", async (c) => {
  try {
    const body = await c.req.json();
    const { conversationId, senderId, senderName, senderRole, receiverId, receiverName, receiverRole, content } = body;
    
    console.log('📤 Sending message:', {
      conversationId,
      senderId,
      senderName,
      senderRole,
      receiverId,
      receiverName,
      receiverRole,
      contentLength: content?.length
    });
    
    if (!conversationId || !senderId || !receiverId || !content) {
      console.error('❌ Missing required fields for message');
      return c.json({ 
        success: false, 
        error: "Missing required fields" 
      }, 400);
    }
    
    const messageId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const message = {
      id: messageId,
      conversationId,
      senderId,
      senderName,
      senderRole,
      receiverId,
      receiverName,
      receiverRole,
      content,
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    console.log('💾 Saving message to KV store:', messageId);
    await kv.set(`message:${messageId}`, message);
    console.log('✅ Message saved successfully');
    
    // Create a notification for the receiver
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const notification = {
      id: notificationId,
      userId: receiverId,
      type: 'message_received',
      title: `New message from ${senderName}`,
      message: `${senderName} (${senderRole}) sent you a message: "${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"`,
      timestamp: new Date().toISOString(),
      read: false,
      metadata: {
        senderId,
        senderName,
        senderRole,
        conversationId,
        messageId,
      },
    };
    
    console.log('🔔 Creating notification for receiver:', receiverId);
    await kv.set(`activity:${notificationId}`, notification);
    console.log('✅ Notification created successfully');
    
    return c.json({ success: true, data: message });
  } catch (error) {
    console.error("❌ Error sending message:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Mark messages in a conversation as read
app.put("/make-server-7b5040f6/messages/conversation/:conversationId/read", async (c) => {
  try {
    const conversationId = c.req.param("conversationId");
    const body = await c.req.json();
    const { userId } = body;
    
    const allMessages = await kv.getByPrefix("message:");
    
    const updates = allMessages
      .filter(msg => msg.conversationId === conversationId && msg.receiverId === userId && !msg.read)
      .map(msg => {
        const updated = { ...msg, read: true };
        return kv.set(`message:${msg.id}`, updated);
      });
    
    await Promise.all(updates);
    
    return c.json({ success: true, message: "Messages marked as read" });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create a new conversation (used when admin initiates conversation with a doctor/nurse)
app.post("/make-server-7b5040f6/messages/conversations/create", async (c) => {
  try {
    const body = await c.req.json();
    const { userId1, userName1, userRole1, userId2, userName2, userRole2 } = body;
    
    if (!userId1 || !userId2) {
      return c.json({ 
        success: false, 
        error: "Missing required user IDs" 
      }, 400);
    }
    
    // Generate conversation ID (consistent regardless of who initiates)
    const sortedIds = [userId1, userId2].sort();
    const conversationId = `conv-${sortedIds[0]}-${sortedIds[1]}`;
    
    return c.json({ 
      success: true, 
      data: { 
        id: conversationId,
        participantId: userId2,
        participantName: userName2,
        participantRole: userRole2,
        unreadCount: 0
      } 
    });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);