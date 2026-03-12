import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Code } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function ExampleQueries() {
  const queryCategories = [
    {
      id: 'patient',
      name: 'Patient Management',
      queries: [
        {
          title: 'Register New Patient',
          description: 'Create a new patient record with auto-generated patient number',
          sql: `INSERT INTO public.patients (
  first_name, last_name, date_of_birth, gender, 
  phone, email, blood_group, address, city, state
) VALUES (
  'John', 'Doe', '1985-05-15', 'Male',
  '+1234567890', 'john.doe@email.com', 'O+',
  '123 Main St', 'New York', 'NY'
) RETURNING *;

-- Patient number is auto-generated as P2024-0001`
        },
        {
          title: 'Get Patient with Full Medical History',
          description: 'Comprehensive patient view with all related records',
          sql: `SELECT 
  p.id, p.patient_number, p.first_name, p.last_name,
  p.date_of_birth, p.blood_group, p.phone, p.email,
  mr.allergies, mr.chronic_conditions, mr.past_surgeries,
  COUNT(DISTINCT a.id) as total_admissions,
  COUNT(DISTINCT pr.id) as total_prescriptions,
  COUNT(DISTINCT lr.id) as total_lab_requests,
  MAX(a.admission_date) as last_admission_date
FROM public.patients p
LEFT JOIN public.medical_records mr ON mr.patient_id = p.id
LEFT JOIN public.admissions a ON a.patient_id = p.id
LEFT JOIN public.prescriptions pr ON pr.patient_id = p.id
LEFT JOIN public.lab_requests lr ON lr.patient_id = p.id
WHERE p.id = 'patient-uuid-here'
GROUP BY p.id, mr.id;`
        },
        {
          title: 'Get Current Waiting Queue',
          description: 'List all patients in waiting queue ordered by priority',
          sql: `SELECT 
  pq.queue_number,
  pq.priority,
  p.patient_number,
  p.first_name || ' ' || p.last_name as patient_name,
  pq.department,
  pq.check_in_time,
  NOW() - pq.check_in_time as waiting_duration,
  d.full_name as assigned_doctor
FROM public.patient_queue pq
JOIN public.patients p ON p.id = pq.patient_id
LEFT JOIN public.users d ON d.id = pq.assigned_doctor_id
WHERE pq.status = 'waiting'
ORDER BY 
  CASE pq.priority
    WHEN 'emergency' THEN 1
    WHEN 'urgent' THEN 2
    WHEN 'normal' THEN 3
  END,
  pq.check_in_time ASC;`
        },
        {
          title: 'Admit Patient',
          description: 'Create admission record and assign to doctor',
          sql: `-- Create admission
INSERT INTO public.admissions (
  patient_id, admitted_by, admission_type, department,
  ward, bed_number, attending_doctor_id, admission_reason
) VALUES (
  'patient-uuid',
  'staff-user-uuid',
  'planned',
  'Cardiology',
  'Ward A',
  'A-101',
  'doctor-uuid',
  'Chest pain and irregular heartbeat'
) RETURNING *;

-- Create patient assignment
INSERT INTO public.patient_assignments (
  patient_id, doctor_id, admission_id, assignment_type
) VALUES (
  'patient-uuid',
  'doctor-uuid',
  'admission-uuid',
  'primary'
);`
        }
      ]
    },
    {
      id: 'doctor',
      name: 'Doctor & Clinical',
      queries: [
        {
          title: 'Get Doctor Schedule',
          description: 'Retrieve doctor availability for the week',
          sql: `SELECT 
  ds.day_of_week,
  CASE ds.day_of_week
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday'
    WHEN 6 THEN 'Saturday'
  END as day_name,
  ds.start_time,
  ds.end_time,
  ds.end_time - ds.start_time as duration
FROM public.doctor_schedules ds
JOIN public.doctors d ON d.id = ds.doctor_id
WHERE d.user_id = 'doctor-user-uuid'
  AND ds.is_active = true
ORDER BY ds.day_of_week;`
        },
        {
          title: 'Get Doctor Assigned Patients',
          description: 'List all currently assigned patients with latest vitals',
          sql: `SELECT 
  p.patient_number,
  p.first_name || ' ' || p.last_name as patient_name,
  p.date_of_birth,
  EXTRACT(YEAR FROM AGE(p.date_of_birth)) as age,
  a.ward,
  a.bed_number,
  a.admission_date,
  pa.assignment_type,
  vs.temperature,
  vs.pulse_rate,
  vs.blood_pressure_systolic || '/' || vs.blood_pressure_diastolic as blood_pressure,
  vs.recorded_at as vitals_recorded_at
FROM public.patient_assignments pa
JOIN public.patients p ON p.id = pa.patient_id
JOIN public.admissions a ON a.id = pa.admission_id
JOIN public.doctors d ON d.id = pa.doctor_id
LEFT JOIN LATERAL (
  SELECT * FROM public.vital_signs
  WHERE patient_id = p.id
  ORDER BY recorded_at DESC
  LIMIT 1
) vs ON true
WHERE d.user_id = 'doctor-user-uuid'
  AND pa.is_active = true
  AND a.status = 'active'
ORDER BY a.admission_date DESC;`
        },
        {
          title: 'Create Clinical Note',
          description: 'Add progress note for patient',
          sql: `INSERT INTO public.clinical_notes (
  patient_id,
  author_id,
  admission_id,
  note_type,
  title,
  content,
  is_confidential
) VALUES (
  'patient-uuid',
  'doctor-user-uuid',
  'admission-uuid',
  'progress',
  'Post-operative Day 2 Progress',
  'Patient is recovering well. Wound healing without complications. 
   Pain managed with prescribed medications. Vital signs stable. 
   Plan: Continue current treatment, monitor for 24h, discuss discharge tomorrow.',
  false
) RETURNING *;`
        },
        {
          title: 'Create Diagnosis',
          description: 'Add diagnosis with ICD-10 code',
          sql: `INSERT INTO public.diagnoses (
  patient_id,
  admission_id,
  diagnosed_by,
  diagnosis_type,
  icd10_code,
  diagnosis_name,
  description,
  severity,
  status
) VALUES (
  'patient-uuid',
  'admission-uuid',
  'doctor-uuid',
  'primary',
  'I21.0',
  'Acute Myocardial Infarction',
  'ST-elevation myocardial infarction of anterior wall',
  'severe',
  'active'
) RETURNING *;`
        }
      ]
    },
    {
      id: 'pharmacy',
      name: 'Pharmacy Operations',
      queries: [
        {
          title: 'Create Prescription with Multiple Medications',
          description: 'Doctor creates prescription with multiple drugs',
          sql: `-- Create prescription
WITH new_prescription AS (
  INSERT INTO public.prescriptions (
    patient_id, prescribed_by, admission_id
  ) VALUES (
    'patient-uuid',
    'doctor-uuid',
    'admission-uuid'
  ) RETURNING id
)
-- Add prescription items
INSERT INTO public.prescription_items (
  prescription_id, medication_id, dosage, frequency, duration, quantity, instructions
)
SELECT 
  np.id,
  m.id,
  dosage,
  frequency,
  duration,
  quantity,
  instructions
FROM new_prescription np
CROSS JOIN (VALUES
  ((SELECT id FROM public.medications WHERE name = 'Amoxicillin 500mg'), '1 capsule', 'Three times daily', '7 days', 21, 'Take with food'),
  ((SELECT id FROM public.medications WHERE name = 'Ibuprofen 400mg'), '1 tablet', 'As needed', '5 days', 15, 'For pain relief'),
  ((SELECT id FROM public.medications WHERE name = 'Omeprazole 20mg'), '1 tablet', 'Once daily', '14 days', 14, 'Take before breakfast')
) AS items(medication_id, dosage, frequency, duration, quantity, instructions);`
        },
        {
          title: 'Dispense Medication',
          description: 'Pharmacist dispenses medication and updates inventory',
          sql: `-- Record dispensing (inventory update is automatic via trigger)
INSERT INTO public.dispensing_records (
  prescription_id,
  prescription_item_id,
  medication_id,
  inventory_id,
  patient_id,
  quantity_dispensed,
  dispensed_by,
  unit_price,
  total_price
) VALUES (
  'prescription-uuid',
  'prescription-item-uuid',
  'medication-uuid',
  'inventory-uuid',
  'patient-uuid',
  21, -- quantity
  'pharmacist-user-uuid',
  2.50,
  52.50
) RETURNING *;

-- Check updated inventory
SELECT 
  m.name,
  pi.batch_number,
  pi.quantity_in_stock,
  pi.expiry_date,
  CASE 
    WHEN pi.quantity_in_stock <= pi.reorder_level THEN 'REORDER NEEDED'
    ELSE 'OK'
  END as stock_status
FROM public.pharmacy_inventory pi
JOIN public.medications m ON m.id = pi.medication_id
WHERE pi.id = 'inventory-uuid';`
        },
        {
          title: 'Get Low Stock Medications',
          description: 'List medications below reorder level',
          sql: `SELECT 
  m.medication_code,
  m.name,
  m.category,
  SUM(pi.quantity_in_stock) as total_stock,
  MAX(pi.reorder_level) as reorder_level,
  MAX(pi.reorder_level) - SUM(pi.quantity_in_stock) as shortage,
  COUNT(DISTINCT pi.batch_number) as batch_count,
  MIN(pi.expiry_date) as earliest_expiry
FROM public.pharmacy_inventory pi
JOIN public.medications m ON m.id = pi.medication_id
WHERE m.is_active = true
GROUP BY m.id, m.medication_code, m.name, m.category
HAVING SUM(pi.quantity_in_stock) <= MAX(pi.reorder_level)
ORDER BY shortage DESC;`
        },
        {
          title: 'Get Expiring Medications (Next 90 Days)',
          description: 'Monitor medications nearing expiry',
          sql: `SELECT 
  m.name,
  m.category,
  pi.batch_number,
  pi.quantity_in_stock,
  pi.expiry_date,
  pi.expiry_date - CURRENT_DATE as days_to_expiry,
  pi.unit_price * pi.quantity_in_stock as value_at_risk
FROM public.pharmacy_inventory pi
JOIN public.medications m ON m.id = pi.medication_id
WHERE pi.expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '90 days'
  AND pi.quantity_in_stock > 0
ORDER BY pi.expiry_date ASC;`
        }
      ]
    },
    {
      id: 'billing',
      name: 'Billing & Payments',
      queries: [
        {
          title: 'Generate Bill for Admission',
          description: 'Create comprehensive bill with all charges',
          sql: `-- Create bill
WITH new_bill AS (
  INSERT INTO public.bills (
    patient_id, admission_id, bill_type, due_date
  ) VALUES (
    'patient-uuid',
    'admission-uuid',
    'admission',
    CURRENT_DATE + INTERVAL '7 days'
  ) RETURNING id
),
-- Add room charges
room_charges AS (
  INSERT INTO public.bill_items (bill_id, item_type, description, quantity, unit_price, total_price)
  SELECT 
    nb.id,
    'room-charge',
    'Ward A - Bed Charge',
    EXTRACT(DAY FROM NOW() - a.admission_date)::INTEGER,
    1500.00,
    1500.00 * EXTRACT(DAY FROM NOW() - a.admission_date)
  FROM new_bill nb
  JOIN public.admissions a ON a.id = 'admission-uuid'
  RETURNING *
),
-- Add consultation fees
consultation_fees AS (
  INSERT INTO public.bill_items (bill_id, item_type, description, quantity, unit_price, total_price)
  SELECT nb.id, 'consultation', 'Doctor Consultation', 1, 500.00, 500.00
  FROM new_bill nb
  RETURNING *
),
-- Add medication charges
medication_charges AS (
  INSERT INTO public.bill_items (bill_id, item_type, item_id, description, quantity, unit_price, total_price)
  SELECT 
    nb.id,
    'medication',
    dr.medication_id,
    m.name,
    dr.quantity_dispensed,
    dr.unit_price,
    dr.total_price
  FROM new_bill nb
  CROSS JOIN public.dispensing_records dr
  JOIN public.medications m ON m.id = dr.medication_id
  WHERE dr.patient_id = 'patient-uuid'
    AND dr.dispensed_at >= (SELECT admission_date FROM public.admissions WHERE id = 'admission-uuid')
  RETURNING *
),
-- Add lab test charges
lab_charges AS (
  INSERT INTO public.bill_items (bill_id, item_type, item_id, description, quantity, unit_price, total_price)
  SELECT 
    nb.id,
    'lab-test',
    lt.id,
    lt.test_name,
    COUNT(lri.id),
    lt.price,
    lt.price * COUNT(lri.id)
  FROM new_bill nb
  CROSS JOIN public.lab_requests lr
  JOIN public.lab_request_items lri ON lri.request_id = lr.id
  JOIN public.lab_tests lt ON lt.id = lri.test_id
  WHERE lr.patient_id = 'patient-uuid'
    AND lr.request_date >= (SELECT admission_date FROM public.admissions WHERE id = 'admission-uuid')
  GROUP BY nb.id, lt.id, lt.test_name, lt.price
  RETURNING *
)
-- Get final bill
SELECT 
  b.bill_number,
  b.total_amount,
  b.status
FROM public.bills b
WHERE b.id = (SELECT id FROM new_bill);`
        },
        {
          title: 'Process Payment',
          description: 'Record payment and update bill status',
          sql: `-- Create payment record
INSERT INTO public.payments (
  bill_id,
  patient_id,
  payment_method,
  amount,
  transaction_id,
  received_by
) VALUES (
  'bill-uuid',
  'patient-uuid',
  'card',
  5000.00,
  'TXN20240515123456',
  'cashier-user-uuid'
) RETURNING *;

-- Check updated bill status (auto-updated by trigger)
SELECT 
  bill_number,
  total_amount,
  paid_amount,
  balance_amount,
  status,
  CASE 
    WHEN balance_amount = 0 THEN 'FULLY PAID'
    WHEN paid_amount > 0 THEN 'PARTIALLY PAID'
    ELSE 'UNPAID'
  END as payment_status
FROM public.bills
WHERE id = 'bill-uuid';`
        },
        {
          title: 'Get Outstanding Bills Report',
          description: 'List all unpaid/partially paid bills',
          sql: `SELECT 
  b.bill_number,
  b.bill_date,
  p.patient_number,
  p.first_name || ' ' || p.last_name as patient_name,
  p.phone,
  b.total_amount,
  b.paid_amount,
  b.balance_amount,
  b.due_date,
  CASE 
    WHEN b.due_date < CURRENT_DATE THEN 'OVERDUE'
    WHEN b.due_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'DUE SOON'
    ELSE 'NOT DUE'
  END as due_status,
  CURRENT_DATE - b.due_date as days_overdue
FROM public.bills b
JOIN public.patients p ON p.id = b.patient_id
WHERE b.status IN ('pending', 'partially-paid')
  AND b.balance_amount > 0
ORDER BY 
  CASE 
    WHEN b.due_date < CURRENT_DATE THEN 1
    ELSE 2
  END,
  b.due_date ASC;`
        },
        {
          title: 'Submit Insurance Claim',
          description: 'Create insurance claim for bill',
          sql: `INSERT INTO public.insurance_claims (
  patient_id,
  bill_id,
  insurance_provider,
  policy_number,
  claim_amount,
  submitted_by
) 
SELECT 
  b.patient_id,
  b.id,
  p.insurance_provider,
  p.insurance_number,
  b.total_amount * 0.80, -- 80% coverage
  'billing-staff-uuid'
FROM public.bills b
JOIN public.patients p ON p.id = b.patient_id
WHERE b.id = 'bill-uuid'
RETURNING *;`
        }
      ]
    },
    {
      id: 'laboratory',
      name: 'Laboratory',
      queries: [
        {
          title: 'Create Lab Request',
          description: 'Doctor orders multiple lab tests',
          sql: `-- Create lab request
WITH new_request AS (
  INSERT INTO public.lab_requests (
    patient_id, requested_by, admission_id, priority, clinical_info
  ) VALUES (
    'patient-uuid',
    'doctor-uuid',
    'admission-uuid',
    'urgent',
    'Suspected bacterial infection, elevated temperature'
  ) RETURNING id
)
-- Add test items
INSERT INTO public.lab_request_items (request_id, test_id)
SELECT 
  nr.id,
  lt.id
FROM new_request nr
CROSS JOIN (
  SELECT id FROM public.lab_tests WHERE test_code IN ('LAB-001', 'LAB-005', 'LAB-012')
) lt
RETURNING *;`
        },
        {
          title: 'Enter Lab Results',
          description: 'Lab technician enters test results',
          sql: `INSERT INTO public.lab_results (
  request_item_id,
  request_id,
  patient_id,
  test_id,
  result_value,
  unit,
  normal_range,
  is_abnormal,
  is_critical,
  interpretation,
  performed_by,
  performed_at,
  status
) VALUES (
  'request-item-uuid',
  'request-uuid',
  'patient-uuid',
  'test-uuid',
  '15000', -- WBC count
  'cells/mcL',
  '4000-11000',
  true, -- Abnormal
  true, -- Critical - indicates infection
  'Elevated white blood cell count suggests acute infection',
  'lab-tech-user-uuid',
  NOW(),
  'completed'
) RETURNING *;`
        },
        {
          title: 'Get Critical Lab Results',
          description: 'List all critical results requiring immediate attention',
          sql: `SELECT 
  lr.request_number,
  p.patient_number,
  p.first_name || ' ' || p.last_name as patient_name,
  lt.test_name,
  lres.result_value,
  lres.unit,
  lres.normal_range,
  lres.interpretation,
  lres.performed_at,
  d.full_name as requesting_doctor,
  a.ward,
  a.bed_number
FROM public.lab_results lres
JOIN public.lab_requests lr ON lr.id = lres.request_id
JOIN public.patients p ON p.id = lres.patient_id
JOIN public.lab_tests lt ON lt.id = lres.test_id
JOIN public.doctors doc ON doc.id = lr.requested_by
JOIN public.users d ON d.id = doc.user_id
LEFT JOIN public.admissions a ON a.id = lr.admission_id AND a.status = 'active'
WHERE lres.is_critical = true
  AND lres.status = 'completed'
  AND lres.performed_at >= CURRENT_DATE
ORDER BY lres.performed_at DESC;`
        },
        {
          title: 'Get Patient Lab History',
          description: 'Complete lab test history for a patient',
          sql: `SELECT 
  lr.request_number,
  lr.request_date,
  lt.test_name,
  lt.test_category,
  lres.result_value,
  lres.unit,
  lres.normal_range,
  lres.is_abnormal,
  lres.interpretation,
  u.full_name as requested_by
FROM public.lab_results lres
JOIN public.lab_requests lr ON lr.id = lres.request_id
JOIN public.lab_tests lt ON lt.id = lres.test_id
JOIN public.doctors d ON d.id = lr.requested_by
JOIN public.users u ON u.id = d.user_id
WHERE lres.patient_id = 'patient-uuid'
  AND lres.status = 'verified'
ORDER BY lr.request_date DESC, lt.test_name;`
        }
      ]
    },
    {
      id: 'analytics',
      name: 'Analytics & Reports',
      queries: [
        {
          title: 'Daily Admission Report',
          description: 'Get admission statistics for today',
          sql: `SELECT 
  COUNT(*) as total_admissions,
  COUNT(*) FILTER (WHERE admission_type = 'emergency') as emergency_admissions,
  COUNT(*) FILTER (WHERE admission_type = 'planned') as planned_admissions,
  COUNT(DISTINCT department) as departments_involved,
  COUNT(DISTINCT attending_doctor_id) as doctors_involved,
  STRING_AGG(DISTINCT department, ', ') as departments_list
FROM public.admissions
WHERE admission_date::DATE = CURRENT_DATE;`
        },
        {
          title: 'Revenue Report by Department',
          description: 'Monthly revenue breakdown by department',
          sql: `SELECT 
  a.department,
  COUNT(DISTINCT b.id) as total_bills,
  SUM(b.total_amount) as total_revenue,
  SUM(b.paid_amount) as collected_revenue,
  SUM(b.balance_amount) as pending_revenue,
  ROUND(SUM(b.paid_amount) * 100.0 / NULLIF(SUM(b.total_amount), 0), 2) as collection_rate
FROM public.bills b
JOIN public.admissions a ON a.id = b.admission_id
WHERE b.bill_date >= DATE_TRUNC('month', CURRENT_DATE)
  AND b.bill_date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
GROUP BY a.department
ORDER BY total_revenue DESC;`
        },
        {
          title: 'Doctor Performance Report',
          description: 'Monthly statistics per doctor',
          sql: `SELECT 
  u.full_name as doctor_name,
  doc.specialization,
  COUNT(DISTINCT pa.patient_id) as patients_treated,
  COUNT(DISTINCT cn.id) as clinical_notes_written,
  COUNT(DISTINCT pr.id) as prescriptions_issued,
  COUNT(DISTINCT lr.id) as lab_tests_ordered,
  AVG(
    EXTRACT(EPOCH FROM (d.discharge_date - a.admission_date)) / 86400
  )::NUMERIC(10,2) as avg_length_of_stay
FROM public.doctors doc
JOIN public.users u ON u.id = doc.user_id
LEFT JOIN public.patient_assignments pa ON pa.doctor_id = doc.id 
  AND pa.assigned_at >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.clinical_notes cn ON cn.author_id = u.id 
  AND cn.created_at >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.prescriptions pr ON pr.prescribed_by = doc.id 
  AND pr.prescription_date >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.lab_requests lr ON lr.requested_by = doc.id 
  AND lr.request_date >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.admissions a ON a.attending_doctor_id = u.id
LEFT JOIN public.discharges d ON d.admission_id = a.id
WHERE doc.is_available = true
GROUP BY u.full_name, doc.specialization
ORDER BY patients_treated DESC;`
        },
        {
          title: 'Bed Occupancy Report',
          description: 'Current bed utilization by ward',
          sql: `WITH bed_stats AS (
  SELECT 
    ward,
    COUNT(DISTINCT bed_number) as total_beds,
    COUNT(*) FILTER (WHERE status = 'active') as occupied_beds
  FROM public.admissions
  GROUP BY ward
)
SELECT 
  ward,
  total_beds,
  occupied_beds,
  total_beds - occupied_beds as available_beds,
  ROUND(occupied_beds * 100.0 / NULLIF(total_beds, 0), 2) as occupancy_rate
FROM bed_stats
ORDER BY occupancy_rate DESC;`
        },
        {
          title: 'Medication Usage Report',
          description: 'Most dispensed medications this month',
          sql: `SELECT 
  m.name,
  m.category,
  m.dosage_form,
  COUNT(DISTINCT dr.prescription_id) as prescription_count,
  SUM(dr.quantity_dispensed) as total_quantity_dispensed,
  SUM(dr.total_price) as total_revenue,
  AVG(dr.total_price) as avg_prescription_value
FROM public.dispensing_records dr
JOIN public.medications m ON m.id = dr.medication_id
WHERE dr.dispensed_at >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY m.id, m.name, m.category, m.dosage_form
ORDER BY total_quantity_dispensed DESC
LIMIT 20;`
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="size-6 text-blue-500" />
            Example SQL Queries
          </CardTitle>
          <CardDescription>
            Practical SQL queries for common HMIS operations across all modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="mb-2">📚 Query Guidelines</h4>
            <p className="text-sm text-muted-foreground">
              These queries demonstrate real-world operations in the HMIS. All queries respect RLS policies and should be 
              executed with appropriate user context (auth.uid()). Replace 'uuid-here' placeholders with actual UUIDs.
            </p>
          </div>

          <Tabs defaultValue="patient" className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
              {queryCategories.map(category => (
                <TabsTrigger key={category.id} value={category.id}>
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {queryCategories.map(category => (
              <TabsContent key={category.id} value={category.id} className="mt-6">
                <div className="space-y-6">
                  {category.queries.map((query, idx) => (
                    <Card key={idx} className="border-l-4 border-l-blue-500">
                      <CardHeader>
                        <CardTitle className="text-lg">{query.title}</CardTitle>
                        <CardDescription>{query.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                          <pre className="text-xs font-mono whitespace-pre-wrap">
                            {query.sql}
                          </pre>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>

          {/* Additional Resources */}
          <Card className="mt-6 bg-gradient-to-br from-green-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">🔧 Query Optimization Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">✅ Use Indexes Effectively</div>
                  <p className="text-xs text-muted-foreground">
                    All foreign keys and frequently queried columns (patient_number, bill_number, etc.) have indexes for fast lookups.
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">✅ Leverage LATERAL Joins</div>
                  <p className="text-xs text-muted-foreground">
                    Use LATERAL joins to efficiently get the latest record (e.g., most recent vital signs) without subqueries.
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">✅ Use CTEs for Complex Queries</div>
                  <p className="text-xs text-muted-foreground">
                    Common Table Expressions (WITH clauses) make complex queries more readable and maintainable.
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">✅ Filter Early, Aggregate Late</div>
                  <p className="text-xs text-muted-foreground">
                    Apply WHERE clauses before JOINs when possible to reduce the data set early in query execution.
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">✅ Use EXPLAIN ANALYZE</div>
                  <p className="text-xs text-muted-foreground">
                    Prepend EXPLAIN ANALYZE to queries to understand execution plans and identify bottlenecks.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Connection Strings */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">🔌 Supabase Connection Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="mb-2">TypeScript / JavaScript (Supabase Client)</h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Query example: Get patient details
const { data: patient, error } = await supabase
  .from('patients')
  .select(\`
    *,
    medical_records (*),
    admissions (
      *,
      attending_doctor:users!attending_doctor_id (full_name)
    )
  \`)
  .eq('id', patientId)
  .single();

// Insert example: Create admission
const { data: admission, error } = await supabase
  .from('admissions')
  .insert({
    patient_id: patientId,
    admitted_by: userId,
    admission_type: 'emergency',
    department: 'Emergency',
    admission_reason: 'Acute chest pain'
  })
  .select()
  .single();`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2">Real-time Subscription Example</h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`// Subscribe to critical lab results
const subscription = supabase
  .channel('critical-results')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'lab_results',
      filter: 'is_critical=eq.true'
    },
    (payload) => {
      console.log('Critical lab result:', payload.new);
      // Notify doctor immediately
      sendNotification(payload.new);
    }
  )
  .subscribe();`}
                    </pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
