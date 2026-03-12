import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { GitBranch } from 'lucide-react';

export function ERDiagram() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="size-6 text-purple-500" />
            Entity Relationship Diagram (ERD)
          </CardTitle>
          <CardDescription>
            Visual representation of database tables and their relationships
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* High-level ERD Overview */}
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <h4 className="mb-2">Database Structure Overview</h4>
            <p className="text-sm text-muted-foreground">
              The HMIS database consists of 40+ tables organized into 7 modules. Key relationships include:
              Patient → Admissions → Bills/Lab Requests/Prescriptions, and cross-module linkages through foreign keys.
            </p>
          </div>

          {/* ERD Diagram */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg border-2 border-gray-200 overflow-x-auto">
            <div className="min-w-[1200px] space-y-8">
              {/* Core Entities Row */}
              <div className="grid grid-cols-4 gap-6">
                {/* Users */}
                <div className="bg-white border-2 border-blue-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-blue-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    👤 users
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div>email (VARCHAR)</div>
                    <div>role (ENUM)</div>
                    <div>full_name</div>
                    <div>phone</div>
                    <div>is_active</div>
                  </div>
                </div>

                {/* Patients */}
                <div className="bg-white border-2 border-green-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-green-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    👥 patients
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: user_id → users</div>
                    <div>patient_number</div>
                    <div>first_name</div>
                    <div>last_name</div>
                    <div>date_of_birth</div>
                    <div>blood_group</div>
                  </div>
                </div>

                {/* Doctors */}
                <div className="bg-white border-2 border-purple-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-purple-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    ⚕️ doctors
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: user_id → users</div>
                    <div>doctor_number</div>
                    <div>specialization</div>
                    <div>qualification</div>
                    <div>license_number</div>
                  </div>
                </div>

                {/* Nurses */}
                <div className="bg-white border-2 border-pink-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-pink-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    👩‍⚕️ nurses
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: user_id → users</div>
                    <div>nurse_number</div>
                    <div>qualification</div>
                    <div>shift</div>
                    <div>is_available</div>
                  </div>
                </div>
              </div>

              {/* Admission & Patient Care Row */}
              <div className="grid grid-cols-3 gap-6">
                {/* Admissions */}
                <div className="bg-white border-2 border-indigo-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-indigo-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    🏥 admissions
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: admitted_by → users</div>
                    <div className="text-orange-600">FK: attending_doctor_id</div>
                    <div>admission_number</div>
                    <div>admission_date</div>
                    <div>department</div>
                    <div>bed_number</div>
                    <div>status</div>
                  </div>
                </div>

                {/* Patient Assignments */}
                <div className="bg-white border-2 border-teal-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-teal-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    📋 patient_assignments
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: doctor_id → doctors</div>
                    <div className="text-orange-600">FK: nurse_id → nurses</div>
                    <div className="text-orange-600">FK: admission_id</div>
                    <div>assignment_type</div>
                    <div>assigned_at</div>
                  </div>
                </div>

                {/* Clinical Notes */}
                <div className="bg-white border-2 border-cyan-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-cyan-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    📝 clinical_notes
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: author_id → users</div>
                    <div className="text-orange-600">FK: admission_id</div>
                    <div>note_type</div>
                    <div>content</div>
                    <div>is_confidential</div>
                  </div>
                </div>
              </div>

              {/* Laboratory & Pharmacy Row */}
              <div className="grid grid-cols-4 gap-6">
                {/* Lab Requests */}
                <div className="bg-white border-2 border-yellow-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-yellow-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    🔬 lab_requests
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: requested_by → doctors</div>
                    <div>request_number</div>
                    <div>priority</div>
                    <div>status</div>
                  </div>
                </div>

                {/* Lab Results */}
                <div className="bg-white border-2 border-amber-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-amber-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    📊 lab_results
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: request_id</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: test_id → lab_tests</div>
                    <div>result_value</div>
                    <div>is_critical</div>
                  </div>
                </div>

                {/* Prescriptions */}
                <div className="bg-white border-2 border-lime-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-lime-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    💊 prescriptions
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: prescribed_by → doctors</div>
                    <div>prescription_number</div>
                    <div>status</div>
                  </div>
                </div>

                {/* Dispensing Records */}
                <div className="bg-white border-2 border-emerald-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-emerald-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    ✅ dispensing_records
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: prescription_id</div>
                    <div className="text-orange-600">FK: medication_id</div>
                    <div>quantity_dispensed</div>
                    <div>total_price</div>
                  </div>
                </div>
              </div>

              {/* Billing & EMR Row */}
              <div className="grid grid-cols-4 gap-6">
                {/* Bills */}
                <div className="bg-white border-2 border-red-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-red-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    💰 bills
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: admission_id</div>
                    <div>bill_number</div>
                    <div>total_amount</div>
                    <div>paid_amount</div>
                    <div>status</div>
                  </div>
                </div>

                {/* Payments */}
                <div className="bg-white border-2 border-rose-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-rose-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    💳 payments
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: bill_id → bills</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div>payment_number</div>
                    <div>amount</div>
                    <div>payment_method</div>
                  </div>
                </div>

                {/* Medical Records */}
                <div className="bg-white border-2 border-violet-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-violet-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    📋 medical_records
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div>record_number</div>
                    <div>blood_group</div>
                    <div>allergies</div>
                    <div>chronic_conditions</div>
                  </div>
                </div>

                {/* Diagnoses */}
                <div className="bg-white border-2 border-fuchsia-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-fuchsia-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    🩺 diagnoses
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: patient_id → patients</div>
                    <div className="text-orange-600">FK: diagnosed_by → doctors</div>
                    <div>icd10_code</div>
                    <div>diagnosis_name</div>
                    <div>severity</div>
                  </div>
                </div>
              </div>

              {/* Admin & HR Row */}
              <div className="grid grid-cols-4 gap-6">
                {/* Departments */}
                <div className="bg-white border-2 border-slate-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-slate-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    🏢 departments
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div>department_code</div>
                    <div>department_name</div>
                    <div className="text-orange-600">FK: head_of_department</div>
                  </div>
                </div>

                {/* Staff */}
                <div className="bg-white border-2 border-zinc-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-zinc-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    👔 staff
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: user_id → users</div>
                    <div className="text-orange-600">FK: department_id</div>
                    <div>staff_number</div>
                    <div>designation</div>
                  </div>
                </div>

                {/* Attendance */}
                <div className="bg-white border-2 border-stone-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-stone-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    📅 attendance
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div className="text-orange-600">FK: user_id → users</div>
                    <div>date</div>
                    <div>check_in_time</div>
                    <div>check_out_time</div>
                    <div>status</div>
                  </div>
                </div>

                {/* Roles */}
                <div className="bg-white border-2 border-gray-500 rounded-lg p-4 shadow-lg">
                  <div className="bg-gray-500 text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-lg">
                    🔐 roles
                  </div>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="text-blue-600">PK: id (UUID)</div>
                    <div>role_name</div>
                    <div>description</div>
                    <div>is_system_role</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Relationship Legend */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="mb-3">Relationship Types & Cardinality</h4>
            <div className="space-y-2">
              <div className="text-sm">
                <span className="text-blue-600">PK:</span> Primary Key (UUID)
              </div>
              <div className="text-sm">
                <span className="text-orange-600">FK:</span> Foreign Key (references another table)
              </div>
            </div>
          </div>

          {/* Key Relationships */}
          <Card className="mt-6 bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">Key Relationships</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">👤 Users ↔️ Patients/Doctors/Nurses/Staff</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-One: Each user can have one specific role profile (Patient OR Doctor OR Nurse OR Staff)
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">👥 Patients ↔️ Admissions</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-Many: A patient can have multiple admissions over time
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">🏥 Admissions ↔️ Bills/Lab Requests/Prescriptions</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-Many: Each admission generates multiple bills, lab requests, and prescriptions
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">⚕️ Doctors ↔️ Patients (via patient_assignments)</div>
                  <p className="text-xs text-muted-foreground">
                    Many-to-Many: Doctors can treat multiple patients, patients can be seen by multiple doctors
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">💰 Bills ↔️ Payments</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-Many: A single bill can have multiple payment transactions (installments)
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">💊 Prescriptions ↔️ Prescription Items ↔️ Dispensing Records</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-Many-to-Many: Each prescription has multiple items, each item can be dispensed in batches
                  </p>
                </div>

                <div className="p-3 bg-white border rounded">
                  <div className="mb-1">📋 Medical Records ↔️ Patients</div>
                  <p className="text-xs text-muted-foreground">
                    One-to-One: Each patient has exactly one comprehensive medical record
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Database Statistics */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-1">40+</div>
                <div className="text-sm text-muted-foreground">Total Tables</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-1">7</div>
                <div className="text-sm text-muted-foreground">Core Modules</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-1">100+</div>
                <div className="text-sm text-muted-foreground">Foreign Keys</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-1">60+</div>
                <div className="text-sm text-muted-foreground">Indexes</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
