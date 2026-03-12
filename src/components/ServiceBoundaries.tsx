import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Box, ArrowRight } from 'lucide-react';

export function ServiceBoundaries() {
  const services = [
    {
      name: 'Patient Management Service',
      responsibilities: [
        'Patient registration and demographics',
        'Patient queue management',
        'Admission and discharge workflows',
        'Patient search and listing',
        'Medical history access control'
      ],
      apis: [
        'POST /api/patients - Register new patient',
        'GET /api/patients/:id - Get patient details',
        'PUT /api/patients/:id - Update patient info',
        'POST /api/patients/:id/admit - Admit patient',
        'POST /api/patients/:id/discharge - Discharge patient',
        'GET /api/patients/queue - Get waiting queue'
      ],
      events: {
        publishes: ['PatientRegistered', 'PatientAdmitted', 'PatientDischarged'],
        subscribes: ['BillingCompleted', 'LabResultReady']
      },
      database: ['patients', 'admissions', 'discharges', 'patient_queue']
    },
    {
      name: 'Doctor & Nurse Management Service',
      responsibilities: [
        'Doctor and nurse profile management',
        'Shift scheduling and roster',
        'Patient assignment to doctors/nurses',
        'Clinical notes and observations',
        'Availability management'
      ],
      apis: [
        'GET /api/doctors - List all doctors',
        'GET /api/doctors/:id/schedule - Get doctor schedule',
        'POST /api/doctors/:id/assignments - Assign patient',
        'POST /api/clinical-notes - Create clinical note',
        'GET /api/nurses/:id/patients - Get assigned patients'
      ],
      events: {
        publishes: ['DoctorAssigned', 'ClinicalNoteCreated', 'ShiftChanged'],
        subscribes: ['PatientAdmitted', 'LabResultReady', 'EmergencyAlert']
      },
      database: ['doctors', 'nurses', 'schedules', 'clinical_notes', 'assignments']
    },
    {
      name: 'Pharmacy Management Service',
      responsibilities: [
        'Medication inventory management',
        'Prescription processing',
        'Drug dispensing workflow',
        'Stock level monitoring',
        'Expiry date tracking'
      ],
      apis: [
        'GET /api/pharmacy/inventory - Get current inventory',
        'POST /api/pharmacy/prescriptions - Create prescription',
        'POST /api/pharmacy/dispense - Dispense medication',
        'PUT /api/pharmacy/stock/:id - Update stock levels',
        'GET /api/pharmacy/expiring - Get expiring medications'
      ],
      events: {
        publishes: ['MedicationDispensed', 'StockLow', 'PrescriptionFilled'],
        subscribes: ['PrescriptionCreated', 'PatientDischarged']
      },
      database: ['medications', 'inventory', 'prescriptions', 'dispensing_records']
    },
    {
      name: 'Billing & Accounting Service',
      responsibilities: [
        'Automated bill generation',
        'Insurance claim processing',
        'Payment collection and tracking',
        'Invoice generation',
        'Financial reporting'
      ],
      apis: [
        'POST /api/billing/generate - Generate bill',
        'GET /api/billing/:id - Get bill details',
        'POST /api/billing/:id/pay - Process payment',
        'GET /api/billing/patient/:id - Get patient bills',
        'POST /api/billing/insurance-claim - Submit insurance claim'
      ],
      events: {
        publishes: ['BillGenerated', 'PaymentReceived', 'InsuranceClaimSubmitted'],
        subscribes: ['PatientAdmitted', 'PatientDischarged', 'MedicationDispensed', 'LabTestCompleted']
      },
      database: ['bills', 'payments', 'insurance_claims', 'bill_items']
    },
    {
      name: 'Laboratory Management Service',
      responsibilities: [
        'Lab test requests',
        'Sample tracking',
        'Result entry and validation',
        'Report generation',
        'Equipment management'
      ],
      apis: [
        'POST /api/lab/requests - Create lab request',
        'GET /api/lab/requests/:id - Get request status',
        'POST /api/lab/results - Enter lab results',
        'GET /api/lab/patient/:id/results - Get patient results',
        'PUT /api/lab/requests/:id/status - Update request status'
      ],
      events: {
        publishes: ['LabRequestCreated', 'LabResultReady', 'CriticalResultFound'],
        subscribes: ['PatientAdmitted', 'DoctorOrderCreated']
      },
      database: ['lab_requests', 'lab_results', 'lab_tests', 'lab_equipment']
    },
    {
      name: 'Electronic Medical Records (EMR) Service',
      responsibilities: [
        'Comprehensive medical history',
        'Document management',
        'Diagnosis and treatment records',
        'Vital signs tracking',
        'Audit trail maintenance'
      ],
      apis: [
        'GET /api/emr/:patientId - Get complete EMR',
        'POST /api/emr/:patientId/vitals - Record vital signs',
        'POST /api/emr/:patientId/diagnosis - Add diagnosis',
        'POST /api/emr/:patientId/documents - Upload document',
        'GET /api/emr/:patientId/history - Get medical history'
      ],
      events: {
        publishes: ['VitalsRecorded', 'DiagnosisAdded', 'DocumentUploaded'],
        subscribes: ['ClinicalNoteCreated', 'LabResultReady', 'MedicationDispensed']
      },
      database: ['medical_records', 'diagnoses', 'vital_signs', 'documents', 'audit_logs']
    },
    {
      name: 'Administration & HR Service',
      responsibilities: [
        'Staff profile management',
        'Department management',
        'Attendance tracking',
        'Leave management',
        'Role and permission management'
      ],
      apis: [
        'POST /api/admin/staff - Create staff profile',
        'GET /api/admin/staff/:id - Get staff details',
        'POST /api/admin/attendance - Record attendance',
        'GET /api/admin/departments - List departments',
        'PUT /api/admin/staff/:id/role - Update staff role'
      ],
      events: {
        publishes: ['StaffCreated', 'AttendanceRecorded', 'LeaveApproved'],
        subscribes: ['ShiftChanged', 'EmergencyAlert']
      },
      database: ['staff', 'departments', 'attendance', 'leaves', 'roles']
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Box className="size-6 text-blue-500" />
            Service Boundaries & Responsibilities
          </CardTitle>
          <CardDescription>
            Detailed breakdown of each service module, its responsibilities, APIs, events, and data ownership
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="mb-2">Bounded Context Strategy</h4>
            <p className="text-sm text-muted-foreground">
              Each service module follows Domain-Driven Design principles with clear boundaries. Services communicate through 
              well-defined APIs and an internal event bus. This enables independent development, testing, and future extraction 
              into microservices if needed.
            </p>
          </div>

          <div className="space-y-6">
            {services.map((service, idx) => (
              <Card key={idx} className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle className="text-lg">{service.name}</CardTitle>
                  <CardDescription>Service boundary #{idx + 1}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Responsibilities */}
                  <div>
                    <h4 className="mb-2">📋 Responsibilities</h4>
                    <ul className="space-y-1">
                      {service.responsibilities.map((resp, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <ArrowRight className="size-4 mt-0.5 flex-shrink-0 text-blue-500" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* API Endpoints */}
                  <div>
                    <h4 className="mb-2">🔌 API Endpoints</h4>
                    <div className="bg-gray-50 p-3 rounded border space-y-1">
                      {service.apis.map((api, i) => (
                        <div key={i} className="text-xs font-mono text-gray-700">
                          {api}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Events */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="mb-2">📤 Events Published</h4>
                      <div className="space-y-1">
                        {service.events.publishes.map((event, i) => (
                          <div key={i} className="px-2 py-1 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                            {event}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-2">📥 Events Subscribed</h4>
                      <div className="space-y-1">
                        {service.events.subscribes.map((event, i) => (
                          <div key={i} className="px-2 py-1 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                            {event}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Database Tables */}
                  <div>
                    <h4 className="mb-2">💾 Database Tables Owned</h4>
                    <div className="flex flex-wrap gap-2">
                      {service.database.map((table, i) => (
                        <span key={i} className="px-3 py-1 bg-purple-50 border border-purple-200 rounded-full text-xs text-purple-700">
                          {table}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Cross-Service Communication */}
          <Card className="mt-6 bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">🔄 Cross-Service Communication Pattern</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-white rounded border">
                  <div className="mb-1">Synchronous (Request-Response)</div>
                  <p className="text-sm text-muted-foreground">
                    Used for immediate data needs via REST APIs. Example: Getting patient details during registration.
                  </p>
                </div>
                <div className="p-3 bg-white rounded border">
                  <div className="mb-1">Asynchronous (Event-Driven)</div>
                  <p className="text-sm text-muted-foreground">
                    Used for loose coupling and background processing. Example: Billing service listens for PatientDischarged event.
                  </p>
                </div>
                <div className="p-3 bg-white rounded border">
                  <div className="mb-1">Data Aggregation</div>
                  <p className="text-sm text-muted-foreground">
                    EMR service aggregates data from multiple services to provide comprehensive patient view.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
