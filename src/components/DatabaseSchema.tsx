import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Database } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function DatabaseSchema() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-6 text-green-500" />
            Complete Database Schema (PostgreSQL + Supabase)
          </CardTitle>
          <CardDescription>
            Full SQL table definitions with indexes, constraints, and relationships
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="auth" className="w-full">
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
              <TabsTrigger value="auth">Auth</TabsTrigger>
              <TabsTrigger value="patient">Patient</TabsTrigger>
              <TabsTrigger value="doctor">Doctor</TabsTrigger>
              <TabsTrigger value="pharmacy">Pharmacy</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="lab">Laboratory</TabsTrigger>
              <TabsTrigger value="emr">EMR</TabsTrigger>
              <TabsTrigger value="admin">Admin/HR</TabsTrigger>
            </TabsList>

            {/* Authentication & Users */}
            <TabsContent value="auth" className="mt-6">
              <div className="space-y-4">
                <h3>Authentication & User Management</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Roles Enum
CREATE TYPE user_role AS ENUM ('admin', 'staff', 'doctor', 'nurse', 'patient');

-- Users Table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  role user_role NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Profiles (additional details per role)
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  gender VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  zip_code VARCHAR(20),
  country VARCHAR(100),
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  blood_group VARCHAR(5),
  allergies TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_active ON public.users(is_active);
CREATE INDEX idx_user_profiles_user_id ON public.user_profiles(user_id);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Patient Management */}
            <TabsContent value="patient" className="mt-6">
              <div className="space-y-4">
                <h3>Patient Management Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients Table
CREATE TABLE public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  patient_number VARCHAR(50) UNIQUE NOT NULL, -- Auto-generated: P2024-0001
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20) NOT NULL,
  blood_group VARCHAR(5),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  zip_code VARCHAR(20),
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  emergency_contact_relation VARCHAR(50),
  insurance_provider VARCHAR(255),
  insurance_number VARCHAR(100),
  allergies TEXT[],
  chronic_conditions TEXT[],
  registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Patient Queue (Waiting Room)
CREATE TABLE public.patient_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  queue_number INTEGER NOT NULL,
  department VARCHAR(100) NOT NULL,
  priority VARCHAR(20) DEFAULT 'normal', -- normal, urgent, emergency
  status VARCHAR(50) DEFAULT 'waiting', -- waiting, in-progress, completed, cancelled
  check_in_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  called_time TIMESTAMP WITH TIME ZONE,
  completed_time TIMESTAMP WITH TIME ZONE,
  assigned_doctor_id UUID REFERENCES public.users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admissions
CREATE TABLE public.admissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_number VARCHAR(50) UNIQUE NOT NULL, -- ADM2024-0001
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  admitted_by UUID NOT NULL REFERENCES public.users(id), -- Staff who admitted
  admission_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  admission_type VARCHAR(50) NOT NULL, -- emergency, planned, transfer
  department VARCHAR(100) NOT NULL,
  ward VARCHAR(100),
  bed_number VARCHAR(20),
  attending_doctor_id UUID REFERENCES public.users(id),
  admission_reason TEXT NOT NULL,
  initial_diagnosis TEXT,
  status VARCHAR(50) DEFAULT 'active', -- active, discharged, transferred
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discharges
CREATE TABLE public.discharges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_id UUID NOT NULL REFERENCES public.admissions(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  discharge_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  discharged_by UUID NOT NULL REFERENCES public.users(id),
  discharge_type VARCHAR(50) NOT NULL, -- regular, against-medical-advice, transferred, deceased
  discharge_summary TEXT,
  final_diagnosis TEXT,
  follow_up_instructions TEXT,
  follow_up_date DATE,
  prescription_given BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_patients_patient_number ON public.patients(patient_number);
CREATE INDEX idx_patients_email ON public.patients(email);
CREATE INDEX idx_patients_active ON public.patients(is_active);
CREATE INDEX idx_patient_queue_status ON public.patient_queue(status);
CREATE INDEX idx_patient_queue_department ON public.patient_queue(department);
CREATE INDEX idx_admissions_patient_id ON public.admissions(patient_id);
CREATE INDEX idx_admissions_status ON public.admissions(status);
CREATE INDEX idx_discharges_admission_id ON public.discharges(admission_id);

-- Auto-generate patient number
CREATE OR REPLACE FUNCTION generate_patient_number()
RETURNS TRIGGER AS $$
DECLARE
  year_prefix VARCHAR(4);
  next_num INTEGER;
BEGIN
  year_prefix := 'P' || TO_CHAR(NOW(), 'YYYY') || '-';
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(patient_number FROM 7) AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.patients
  WHERE patient_number LIKE year_prefix || '%';
  
  NEW.patient_number := year_prefix || LPAD(next_num::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_patient_number
  BEFORE INSERT ON public.patients
  FOR EACH ROW
  WHEN (NEW.patient_number IS NULL)
  EXECUTE FUNCTION generate_patient_number();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Doctor & Nurse Management */}
            <TabsContent value="doctor" className="mt-6">
              <div className="space-y-4">
                <h3>Doctor & Nurse Management Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Doctors Table
CREATE TABLE public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  doctor_number VARCHAR(50) UNIQUE NOT NULL, -- DOC-0001
  specialization VARCHAR(100) NOT NULL,
  qualification VARCHAR(255) NOT NULL,
  license_number VARCHAR(100) UNIQUE NOT NULL,
  years_of_experience INTEGER,
  consultation_fee DECIMAL(10, 2),
  department_id UUID REFERENCES public.departments(id),
  is_available BOOLEAN DEFAULT true,
  max_patients_per_day INTEGER DEFAULT 20,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Nurses Table
CREATE TABLE public.nurses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nurse_number VARCHAR(50) UNIQUE NOT NULL, -- NUR-0001
  qualification VARCHAR(255) NOT NULL,
  license_number VARCHAR(100) UNIQUE NOT NULL,
  specialization VARCHAR(100),
  department_id UUID REFERENCES public.departments(id),
  shift VARCHAR(20), -- morning, evening, night
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Doctor Schedules
CREATE TABLE public.doctor_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

-- Doctor Leave/Unavailability
CREATE TABLE public.doctor_leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  leave_type VARCHAR(50) NOT NULL, -- sick, vacation, conference, emergency
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  approved_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- Patient Assignments (Doctor to Patient)
CREATE TABLE public.patient_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
  nurse_id UUID REFERENCES public.nurses(id) ON DELETE SET NULL,
  admission_id UUID REFERENCES public.admissions(id) ON DELETE CASCADE,
  assignment_type VARCHAR(50) NOT NULL, -- primary, consulting, assisting
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID REFERENCES public.users(id),
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clinical Notes
CREATE TABLE public.clinical_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id), -- Doctor or Nurse
  admission_id UUID REFERENCES public.admissions(id),
  note_type VARCHAR(50) NOT NULL, -- progress, consultation, procedure, observation
  title VARCHAR(255),
  content TEXT NOT NULL,
  is_confidential BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_doctors_specialization ON public.doctors(specialization);
CREATE INDEX idx_doctors_user_id ON public.doctors(user_id);
CREATE INDEX idx_nurses_user_id ON public.nurses(user_id);
CREATE INDEX idx_doctor_schedules_doctor_id ON public.doctor_schedules(doctor_id);
CREATE INDEX idx_patient_assignments_patient_id ON public.patient_assignments(patient_id);
CREATE INDEX idx_patient_assignments_doctor_id ON public.patient_assignments(doctor_id);
CREATE INDEX idx_clinical_notes_patient_id ON public.clinical_notes(patient_id);
CREATE INDEX idx_clinical_notes_author_id ON public.clinical_notes(author_id);`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Pharmacy Management */}
            <TabsContent value="pharmacy" className="mt-6">
              <div className="space-y-4">
                <h3>Pharmacy Management Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Medications Master
CREATE TABLE public.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_code VARCHAR(50) UNIQUE NOT NULL, -- MED-0001
  name VARCHAR(255) NOT NULL,
  generic_name VARCHAR(255),
  category VARCHAR(100) NOT NULL, -- antibiotic, painkiller, etc.
  dosage_form VARCHAR(50) NOT NULL, -- tablet, capsule, syrup, injection
  strength VARCHAR(50), -- 500mg, 10ml, etc.
  manufacturer VARCHAR(255),
  description TEXT,
  side_effects TEXT,
  contraindications TEXT,
  storage_conditions TEXT,
  requires_prescription BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pharmacy Inventory
CREATE TABLE public.pharmacy_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  batch_number VARCHAR(100) NOT NULL,
  quantity_in_stock INTEGER NOT NULL CHECK (quantity_in_stock >= 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  purchase_price DECIMAL(10, 2),
  supplier_name VARCHAR(255),
  manufacture_date DATE,
  expiry_date DATE NOT NULL,
  reorder_level INTEGER DEFAULT 10,
  location VARCHAR(100), -- Shelf location
  last_restocked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(medication_id, batch_number)
);

-- Prescriptions
CREATE TABLE public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_number VARCHAR(50) UNIQUE NOT NULL, -- PRX2024-0001
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  prescribed_by UUID NOT NULL REFERENCES public.doctors(id),
  admission_id UUID REFERENCES public.admissions(id),
  prescription_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'pending', -- pending, partially-filled, filled, cancelled
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prescription Items
CREATE TABLE public.prescription_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES public.prescriptions(id) ON DELETE CASCADE,
  medication_id UUID NOT NULL REFERENCES public.medications(id),
  dosage VARCHAR(100) NOT NULL, -- 2 tablets
  frequency VARCHAR(100) NOT NULL, -- twice daily
  duration VARCHAR(100) NOT NULL, -- 7 days
  quantity INTEGER NOT NULL,
  instructions TEXT,
  is_dispensed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dispensing Records
CREATE TABLE public.dispensing_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES public.prescriptions(id) ON DELETE CASCADE,
  prescription_item_id UUID NOT NULL REFERENCES public.prescription_items(id),
  medication_id UUID NOT NULL REFERENCES public.medications(id),
  inventory_id UUID NOT NULL REFERENCES public.pharmacy_inventory(id),
  patient_id UUID NOT NULL REFERENCES public.patients(id),
  quantity_dispensed INTEGER NOT NULL,
  dispensed_by UUID NOT NULL REFERENCES public.users(id), -- Pharmacist
  dispensed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_medications_category ON public.medications(category);
CREATE INDEX idx_medications_active ON public.medications(is_active);
CREATE INDEX idx_pharmacy_inventory_medication_id ON public.pharmacy_inventory(medication_id);
CREATE INDEX idx_pharmacy_inventory_expiry_date ON public.pharmacy_inventory(expiry_date);
CREATE INDEX idx_prescriptions_patient_id ON public.prescriptions(patient_id);
CREATE INDEX idx_prescriptions_status ON public.prescriptions(status);
CREATE INDEX idx_prescription_items_prescription_id ON public.prescription_items(prescription_id);
CREATE INDEX idx_dispensing_records_patient_id ON public.dispensing_records(patient_id);

-- Trigger: Update inventory after dispensing
CREATE OR REPLACE FUNCTION update_inventory_after_dispensing()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.pharmacy_inventory
  SET quantity_in_stock = quantity_in_stock - NEW.quantity_dispensed,
      updated_at = NOW()
  WHERE id = NEW.inventory_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_dispensing_update_inventory
  AFTER INSERT ON public.dispensing_records
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_after_dispensing();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Billing & Accounting */}
            <TabsContent value="billing" className="mt-6">
              <div className="space-y-4">
                <h3>Billing & Accounting Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Bills
CREATE TABLE public.bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number VARCHAR(50) UNIQUE NOT NULL, -- BILL2024-0001
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  admission_id UUID REFERENCES public.admissions(id),
  bill_type VARCHAR(50) NOT NULL, -- admission, consultation, pharmacy, lab, procedure
  bill_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  due_date DATE,
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(12, 2) DEFAULT 0,
  discount_amount DECIMAL(12, 2) DEFAULT 0,
  total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(12, 2) DEFAULT 0,
  balance_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending', -- pending, partially-paid, paid, cancelled
  payment_method VARCHAR(50), -- cash, card, insurance, bank-transfer
  insurance_claim_id UUID REFERENCES public.insurance_claims(id),
  notes TEXT,
  generated_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bill Items (Line items)
CREATE TABLE public.bill_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL, -- consultation, medication, lab-test, procedure, room-charge
  item_id UUID, -- Reference to medication, lab_test, etc.
  description TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_number VARCHAR(50) UNIQUE NOT NULL, -- PAY2024-0001
  bill_id UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id),
  payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  payment_method VARCHAR(50) NOT NULL, -- cash, card, insurance, bank-transfer
  amount DECIMAL(12, 2) NOT NULL,
  transaction_id VARCHAR(255), -- For card/online payments
  reference_number VARCHAR(255),
  received_by UUID NOT NULL REFERENCES public.users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insurance Claims
CREATE TABLE public.insurance_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_number VARCHAR(50) UNIQUE NOT NULL, -- CLM2024-0001
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  bill_id UUID REFERENCES public.bills(id),
  insurance_provider VARCHAR(255) NOT NULL,
  policy_number VARCHAR(100) NOT NULL,
  claim_amount DECIMAL(12, 2) NOT NULL,
  approved_amount DECIMAL(12, 2),
  status VARCHAR(50) DEFAULT 'submitted', -- submitted, under-review, approved, rejected, paid
  submission_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  response_date TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  documents JSONB, -- Array of document URLs
  submitted_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_bills_patient_id ON public.bills(patient_id);
CREATE INDEX idx_bills_status ON public.bills(status);
CREATE INDEX idx_bills_bill_date ON public.bills(bill_date);
CREATE INDEX idx_bill_items_bill_id ON public.bill_items(bill_id);
CREATE INDEX idx_payments_bill_id ON public.payments(bill_id);
CREATE INDEX idx_payments_patient_id ON public.payments(patient_id);
CREATE INDEX idx_insurance_claims_patient_id ON public.insurance_claims(patient_id);
CREATE INDEX idx_insurance_claims_status ON public.insurance_claims(status);

-- Trigger: Update bill totals when items change
CREATE OR REPLACE FUNCTION update_bill_totals()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.bills
  SET subtotal = (
    SELECT COALESCE(SUM(total_price), 0)
    FROM public.bill_items
    WHERE bill_id = COALESCE(NEW.bill_id, OLD.bill_id)
  ),
  updated_at = NOW()
  WHERE id = COALESCE(NEW.bill_id, OLD.bill_id);
  
  -- Update total_amount and balance
  UPDATE public.bills
  SET total_amount = subtotal + tax_amount - discount_amount,
      balance_amount = subtotal + tax_amount - discount_amount - paid_amount
  WHERE id = COALESCE(NEW.bill_id, OLD.bill_id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_bill_items_change
  AFTER INSERT OR UPDATE OR DELETE ON public.bill_items
  FOR EACH ROW
  EXECUTE FUNCTION update_bill_totals();

-- Trigger: Update paid_amount and balance when payment received
CREATE OR REPLACE FUNCTION update_bill_payment()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.bills
  SET paid_amount = (
    SELECT COALESCE(SUM(amount), 0)
    FROM public.payments
    WHERE bill_id = NEW.bill_id
  ),
  updated_at = NOW()
  WHERE id = NEW.bill_id;
  
  UPDATE public.bills
  SET balance_amount = total_amount - paid_amount,
      status = CASE
        WHEN balance_amount <= 0 THEN 'paid'
        WHEN paid_amount > 0 THEN 'partially-paid'
        ELSE status
      END
  WHERE id = NEW.bill_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_payment_insert
  AFTER INSERT ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION update_bill_payment();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Laboratory Management */}
            <TabsContent value="lab" className="mt-6">
              <div className="space-y-4">
                <h3>Laboratory Management Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Lab Tests Master
CREATE TABLE public.lab_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_code VARCHAR(50) UNIQUE NOT NULL, -- LAB-0001
  test_name VARCHAR(255) NOT NULL,
  test_category VARCHAR(100) NOT NULL, -- hematology, biochemistry, microbiology, etc.
  description TEXT,
  sample_type VARCHAR(100), -- blood, urine, stool, etc.
  normal_range VARCHAR(255),
  unit VARCHAR(50),
  preparation_instructions TEXT,
  test_duration VARCHAR(50), -- Time to complete
  price DECIMAL(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lab Requests
CREATE TABLE public.lab_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL, -- LREQ2024-0001
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES public.doctors(id),
  admission_id UUID REFERENCES public.admissions(id),
  request_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  priority VARCHAR(20) DEFAULT 'normal', -- normal, urgent, stat
  clinical_info TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, sample-collected, in-progress, completed, cancelled
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lab Request Items
CREATE TABLE public.lab_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.lab_requests(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES public.lab_tests(id),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lab Results
CREATE TABLE public.lab_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_item_id UUID NOT NULL REFERENCES public.lab_request_items(id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES public.lab_requests(id),
  patient_id UUID NOT NULL REFERENCES public.patients(id),
  test_id UUID NOT NULL REFERENCES public.lab_tests(id),
  result_value VARCHAR(255),
  result_text TEXT,
  unit VARCHAR(50),
  normal_range VARCHAR(255),
  is_abnormal BOOLEAN DEFAULT false,
  is_critical BOOLEAN DEFAULT false,
  interpretation TEXT,
  performed_by UUID REFERENCES public.users(id), -- Lab technician
  verified_by UUID REFERENCES public.users(id), -- Lab supervisor/doctor
  performed_at TIMESTAMP WITH TIME ZONE,
  verified_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, completed, verified
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lab Equipment
CREATE TABLE public.lab_equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_code VARCHAR(50) UNIQUE NOT NULL,
  equipment_name VARCHAR(255) NOT NULL,
  equipment_type VARCHAR(100),
  manufacturer VARCHAR(255),
  model_number VARCHAR(100),
  serial_number VARCHAR(100) UNIQUE,
  purchase_date DATE,
  warranty_expiry DATE,
  last_maintenance_date DATE,
  next_maintenance_date DATE,
  status VARCHAR(50) DEFAULT 'operational', -- operational, under-maintenance, out-of-service
  location VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_lab_tests_category ON public.lab_tests(test_category);
CREATE INDEX idx_lab_tests_active ON public.lab_tests(is_active);
CREATE INDEX idx_lab_requests_patient_id ON public.lab_requests(patient_id);
CREATE INDEX idx_lab_requests_status ON public.lab_requests(status);
CREATE INDEX idx_lab_requests_priority ON public.lab_requests(priority);
CREATE INDEX idx_lab_request_items_request_id ON public.lab_request_items(request_id);
CREATE INDEX idx_lab_results_patient_id ON public.lab_results(patient_id);
CREATE INDEX idx_lab_results_request_id ON public.lab_results(request_id);
CREATE INDEX idx_lab_results_critical ON public.lab_results(is_critical);

-- Trigger: Update request status when all items completed
CREATE OR REPLACE FUNCTION update_lab_request_status()
RETURNS TRIGGER AS $$
DECLARE
  total_items INTEGER;
  completed_items INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_items
  FROM public.lab_request_items
  WHERE request_id = NEW.request_id;
  
  SELECT COUNT(*) INTO completed_items
  FROM public.lab_request_items
  WHERE request_id = NEW.request_id AND status = 'completed';
  
  IF completed_items = total_items THEN
    UPDATE public.lab_requests
    SET status = 'completed', updated_at = NOW()
    WHERE id = NEW.request_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_lab_request_completion
  AFTER UPDATE ON public.lab_request_items
  FOR EACH ROW
  WHEN (NEW.status = 'completed')
  EXECUTE FUNCTION update_lab_request_status();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* EMR */}
            <TabsContent value="emr" className="mt-6">
              <div className="space-y-4">
                <h3>Electronic Medical Records (EMR) Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Medical Records (Main EMR)
CREATE TABLE public.medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  record_number VARCHAR(50) UNIQUE NOT NULL, -- EMR2024-0001
  blood_group VARCHAR(5),
  height DECIMAL(5, 2), -- in cm
  weight DECIMAL(5, 2), -- in kg
  bmi DECIMAL(5, 2),
  allergies TEXT[],
  chronic_conditions TEXT[],
  past_surgeries TEXT[],
  family_history TEXT,
  social_history TEXT,
  immunization_history JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(patient_id)
);

-- Vital Signs
CREATE TABLE public.vital_signs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  admission_id UUID REFERENCES public.admissions(id),
  recorded_by UUID NOT NULL REFERENCES public.users(id),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  temperature DECIMAL(4, 2), -- in Celsius
  pulse_rate INTEGER, -- beats per minute
  respiratory_rate INTEGER, -- breaths per minute
  blood_pressure_systolic INTEGER,
  blood_pressure_diastolic INTEGER,
  oxygen_saturation DECIMAL(5, 2), -- SpO2 percentage
  blood_glucose DECIMAL(5, 2), -- mg/dL
  weight DECIMAL(5, 2), -- in kg
  height DECIMAL(5, 2), -- in cm
  bmi DECIMAL(5, 2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Diagnoses
CREATE TABLE public.diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  admission_id UUID REFERENCES public.admissions(id),
  diagnosed_by UUID NOT NULL REFERENCES public.doctors(id),
  diagnosis_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  diagnosis_type VARCHAR(50) NOT NULL, -- primary, secondary, differential
  icd10_code VARCHAR(20), -- International Classification of Diseases code
  diagnosis_name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'active', -- active, resolved, chronic
  severity VARCHAR(50), -- mild, moderate, severe, critical
  onset_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Treatment Plans
CREATE TABLE public.treatment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  diagnosis_id UUID REFERENCES public.diagnoses(id),
  admission_id UUID REFERENCES public.admissions(id),
  created_by UUID NOT NULL REFERENCES public.doctors(id),
  plan_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  treatment_goals TEXT,
  treatment_description TEXT NOT NULL,
  medications JSONB, -- Array of medication details
  procedures JSONB, -- Array of planned procedures
  follow_up_schedule TEXT,
  special_instructions TEXT,
  status VARCHAR(50) DEFAULT 'active', -- active, completed, discontinued
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Procedures
CREATE TABLE public.procedures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  admission_id UUID REFERENCES public.admissions(id),
  procedure_code VARCHAR(50),
  procedure_name VARCHAR(255) NOT NULL,
  procedure_category VARCHAR(100), -- surgical, diagnostic, therapeutic
  performed_by UUID NOT NULL REFERENCES public.doctors(id),
  assisted_by UUID[] DEFAULT ARRAY[]::UUID[], -- Array of assisting staff
  procedure_date TIMESTAMP WITH TIME ZONE NOT NULL,
  duration INTEGER, -- in minutes
  anesthesia_type VARCHAR(100),
  procedure_notes TEXT,
  complications TEXT,
  outcome VARCHAR(100),
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Medical Documents
CREATE TABLE public.medical_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  document_type VARCHAR(100) NOT NULL, -- lab-report, xray, mri, ct-scan, prescription, discharge-summary
  document_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER, -- in bytes
  mime_type VARCHAR(100),
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  document_date DATE,
  description TEXT,
  is_confidential BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit Logs (for EMR changes)
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name VARCHAR(100) NOT NULL,
  record_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL, -- INSERT, UPDATE, DELETE
  user_id UUID NOT NULL REFERENCES public.users(id),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT
);

-- Indexes
CREATE INDEX idx_medical_records_patient_id ON public.medical_records(patient_id);
CREATE INDEX idx_vital_signs_patient_id ON public.vital_signs(patient_id);
CREATE INDEX idx_vital_signs_recorded_at ON public.vital_signs(recorded_at);
CREATE INDEX idx_diagnoses_patient_id ON public.diagnoses(patient_id);
CREATE INDEX idx_diagnoses_status ON public.diagnoses(status);
CREATE INDEX idx_treatment_plans_patient_id ON public.treatment_plans(patient_id);
CREATE INDEX idx_procedures_patient_id ON public.procedures(patient_id);
CREATE INDEX idx_medical_documents_patient_id ON public.medical_documents(patient_id);
CREATE INDEX idx_medical_documents_document_type ON public.medical_documents(document_type);
CREATE INDEX idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_record_id ON public.audit_logs(record_id);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);

-- Trigger: Auto-calculate BMI
CREATE OR REPLACE FUNCTION calculate_bmi()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.height IS NOT NULL AND NEW.weight IS NOT NULL AND NEW.height > 0 THEN
    NEW.bmi := ROUND((NEW.weight / ((NEW.height / 100) * (NEW.height / 100)))::NUMERIC, 2);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_bmi_vital_signs
  BEFORE INSERT OR UPDATE ON public.vital_signs
  FOR EACH ROW
  EXECUTE FUNCTION calculate_bmi();

CREATE TRIGGER calculate_bmi_medical_records
  BEFORE INSERT OR UPDATE ON public.medical_records
  FOR EACH ROW
  EXECUTE FUNCTION calculate_bmi();`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            {/* Admin/HR */}
            <TabsContent value="admin" className="mt-6">
              <div className="space-y-4">
                <h3>Administration & HR Module</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Departments
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_code VARCHAR(50) UNIQUE NOT NULL, -- DEPT-001
  department_name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  head_of_department UUID REFERENCES public.users(id),
  phone VARCHAR(20),
  email VARCHAR(255),
  location VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff (Administrative and support staff)
CREATE TABLE public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  staff_number VARCHAR(50) UNIQUE NOT NULL, -- STF-0001
  designation VARCHAR(255) NOT NULL,
  department_id UUID REFERENCES public.departments(id),
  employment_type VARCHAR(50), -- full-time, part-time, contract
  join_date DATE NOT NULL,
  reporting_to UUID REFERENCES public.users(id),
  salary DECIMAL(12, 2),
  qualification VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Attendance
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  check_in_time TIMESTAMP WITH TIME ZONE,
  check_out_time TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'present', -- present, absent, half-day, leave
  work_hours DECIMAL(5, 2),
  location VARCHAR(100),
  notes TEXT,
  marked_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Leaves
CREATE TABLE public.leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  leave_type VARCHAR(50) NOT NULL, -- sick, casual, annual, maternity, paternity
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days INTEGER NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, cancelled
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_by UUID REFERENCES public.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT valid_leave_dates CHECK (end_date >= start_date)
);

-- Roles & Permissions (RBAC)
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_system_role BOOLEAN DEFAULT false, -- Cannot be deleted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  permission_name VARCHAR(100) UNIQUE NOT NULL,
  resource VARCHAR(100) NOT NULL, -- patients, doctors, billing, etc.
  action VARCHAR(50) NOT NULL, -- create, read, update, delete
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(role_id, permission_id)
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, role_id)
);

-- System Settings
CREATE TABLE public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key VARCHAR(255) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type VARCHAR(50), -- string, number, boolean, json
  description TEXT,
  is_public BOOLEAN DEFAULT false, -- Can be accessed without authentication
  updated_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  notification_type VARCHAR(100) NOT NULL, -- info, warning, success, error
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(500), -- URL to related resource
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_departments_active ON public.departments(is_active);
CREATE INDEX idx_staff_department_id ON public.staff(department_id);
CREATE INDEX idx_staff_user_id ON public.staff(user_id);
CREATE INDEX idx_attendance_user_id ON public.attendance(user_id);
CREATE INDEX idx_attendance_date ON public.attendance(date);
CREATE INDEX idx_leaves_user_id ON public.leaves(user_id);
CREATE INDEX idx_leaves_status ON public.leaves(status);
CREATE INDEX idx_role_permissions_role_id ON public.role_permissions(role_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(is_read);

-- Trigger: Calculate work hours
CREATE OR REPLACE FUNCTION calculate_work_hours()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.check_in_time IS NOT NULL AND NEW.check_out_time IS NOT NULL THEN
    NEW.work_hours := EXTRACT(EPOCH FROM (NEW.check_out_time - NEW.check_in_time)) / 3600;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_work_hours
  BEFORE INSERT OR UPDATE ON public.attendance
  FOR EACH ROW
  EXECUTE FUNCTION calculate_work_hours();

-- Insert default system roles
INSERT INTO public.roles (role_name, description, is_system_role) VALUES
('Admin', 'Full system access', true),
('Doctor', 'Doctor access to patient records and medical functions', true),
('Nurse', 'Nurse access to patient care functions', true),
('Pharmacist', 'Access to pharmacy module', true),
('Lab Technician', 'Access to laboratory module', true),
('Receptionist', 'Access to patient registration and appointments', true),
('Billing Staff', 'Access to billing and payments', true),
('Patient', 'Patient portal access', true);`}
                  </pre>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
