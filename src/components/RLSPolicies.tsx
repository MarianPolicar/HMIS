import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Shield } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function RLSPolicies() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-6 text-red-500" />
            Row-Level Security (RLS) Policies
          </CardTitle>
          <CardDescription>
            Comprehensive RLS policies for each role ensuring data security at the database level
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="mb-2">🔒 Security Strategy</h4>
            <p className="text-sm text-muted-foreground mb-3">
              Row-Level Security (RLS) enforces access control at the PostgreSQL level, ensuring users can only access 
              data they're authorized to see. This provides defense-in-depth security even if application-level checks fail.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div className="p-2 bg-white border rounded text-center">
                <div className="text-blue-600">Admin</div>
                <div className="text-muted-foreground">Full Access</div>
              </div>
              <div className="p-2 bg-white border rounded text-center">
                <div className="text-purple-600">Doctor/Nurse</div>
                <div className="text-muted-foreground">Assigned Patients</div>
              </div>
              <div className="p-2 bg-white border rounded text-center">
                <div className="text-green-600">Staff</div>
                <div className="text-muted-foreground">Department Data</div>
              </div>
              <div className="p-2 bg-white border rounded text-center">
                <div className="text-orange-600">Patient</div>
                <div className="text-muted-foreground">Own Data Only</div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="setup" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="setup">RLS Setup</TabsTrigger>
              <TabsTrigger value="policies">Policies by Table</TabsTrigger>
              <TabsTrigger value="helpers">Helper Functions</TabsTrigger>
            </TabsList>

            <TabsContent value="setup" className="mt-6 space-y-4">
              <h3>Enable RLS & Create Helper Functions</h3>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nurses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vital_signs ENABLE ROW LEVEL SECURITY;
-- ... enable for all other tables

-- Helper function: Get current user's role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user is doctor
CREATE OR REPLACE FUNCTION public.is_doctor()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'doctor'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user is nurse
CREATE OR REPLACE FUNCTION public.is_nurse()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'nurse'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user is staff
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'staff'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user is patient
CREATE OR REPLACE FUNCTION public.is_patient()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'patient'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if doctor/nurse is assigned to patient
CREATE OR REPLACE FUNCTION public.is_assigned_to_patient(patient_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.patient_assignments pa
    WHERE pa.patient_id = patient_uuid
    AND (
      pa.doctor_id IN (SELECT id FROM public.doctors WHERE user_id = auth.uid())
      OR pa.nurse_id IN (SELECT id FROM public.nurses WHERE user_id = auth.uid())
    )
    AND pa.is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Get patient_id for current user (if patient)
CREATE OR REPLACE FUNCTION public.get_my_patient_id()
RETURNS UUID AS $$
  SELECT id FROM public.patients WHERE user_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: Check if user has permission
CREATE OR REPLACE FUNCTION public.has_permission(
  resource_name VARCHAR,
  action_name VARCHAR
)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.role_permissions rp ON rp.role_id = ur.role_id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = auth.uid()
    AND p.resource = resource_name
    AND p.action = action_name
  );
$$ LANGUAGE sql SECURITY DEFINER;`}
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="policies" className="mt-6 space-y-6">
              {/* Users & Authentication */}
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle className="text-lg">👤 Users Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON public.users FOR SELECT
USING (auth.uid() = id);

-- Admins can view all users
CREATE POLICY "Admins can view all users"
ON public.users FOR SELECT
USING (public.is_admin());

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON public.users FOR UPDATE
USING (auth.uid() = id);

-- Admins can update any user
CREATE POLICY "Admins can update any user"
ON public.users FOR UPDATE
USING (public.is_admin());

-- Only admins can create users
CREATE POLICY "Only admins can create users"
ON public.users FOR INSERT
WITH CHECK (public.is_admin());

-- Only admins can delete users
CREATE POLICY "Only admins can delete users"
ON public.users FOR DELETE
USING (public.is_admin());`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Patients */}
              <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle className="text-lg">👥 Patients Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own record
CREATE POLICY "Patients can view own record"
ON public.patients FOR SELECT
USING (user_id = auth.uid());

-- Doctors and nurses can view assigned patients
CREATE POLICY "Healthcare providers can view assigned patients"
ON public.patients FOR SELECT
USING (
  public.is_admin() OR
  public.is_staff() OR
  public.is_assigned_to_patient(id)
);

-- Staff and admins can create patient records
CREATE POLICY "Staff can create patient records"
ON public.patients FOR INSERT
WITH CHECK (
  public.is_admin() OR 
  public.is_staff()
);

-- Staff and admins can update patient records
CREATE POLICY "Staff can update patient records"
ON public.patients FOR UPDATE
USING (
  public.is_admin() OR 
  public.is_staff()
);

-- Patients can update their own contact information
CREATE POLICY "Patients can update own contact info"
ON public.patients FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (
  user_id = auth.uid() AND
  -- Only allow updating specific columns
  (phone IS NOT DISTINCT FROM OLD.phone OR
   email IS NOT DISTINCT FROM OLD.email OR
   address IS NOT DISTINCT FROM OLD.address)
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Admissions */}
              <Card className="border-l-4 border-l-indigo-500">
                <CardHeader>
                  <CardTitle className="text-lg">🏥 Admissions Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own admissions
CREATE POLICY "Patients can view own admissions"
ON public.admissions FOR SELECT
USING (
  patient_id IN (
    SELECT id FROM public.patients WHERE user_id = auth.uid()
  )
);

-- Healthcare providers can view admissions of assigned patients
CREATE POLICY "Providers can view assigned patient admissions"
ON public.admissions FOR SELECT
USING (
  public.is_admin() OR
  public.is_staff() OR
  public.is_assigned_to_patient(patient_id)
);

-- Staff can create admissions
CREATE POLICY "Staff can create admissions"
ON public.admissions FOR INSERT
WITH CHECK (
  public.is_admin() OR 
  public.is_staff()
);

-- Staff and assigned doctors can update admissions
CREATE POLICY "Authorized users can update admissions"
ON public.admissions FOR UPDATE
USING (
  public.is_admin() OR
  public.is_staff() OR
  (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Lab Results */}
              <Card className="border-l-4 border-l-yellow-500">
                <CardHeader>
                  <CardTitle className="text-lg">🔬 Lab Results Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own lab results (only verified ones)
CREATE POLICY "Patients can view own verified lab results"
ON public.lab_results FOR SELECT
USING (
  patient_id = public.get_my_patient_id() AND
  status = 'verified'
);

-- Doctors can view lab results of assigned patients
CREATE POLICY "Doctors can view assigned patient lab results"
ON public.lab_results FOR SELECT
USING (
  public.is_doctor() AND 
  public.is_assigned_to_patient(patient_id)
);

-- Lab technicians can view all lab results
CREATE POLICY "Lab staff can view all lab results"
ON public.lab_results FOR SELECT
USING (
  public.is_admin() OR
  public.has_permission('lab_results', 'read')
);

-- Lab technicians can create and update lab results
CREATE POLICY "Lab staff can create lab results"
ON public.lab_results FOR INSERT
WITH CHECK (
  public.has_permission('lab_results', 'create')
);

CREATE POLICY "Lab staff can update lab results"
ON public.lab_results FOR UPDATE
USING (
  public.has_permission('lab_results', 'update') AND
  status != 'verified' -- Can't update verified results
);

-- Only supervisors can verify results
CREATE POLICY "Supervisors can verify lab results"
ON public.lab_results FOR UPDATE
USING (
  public.has_permission('lab_results', 'verify')
)
WITH CHECK (
  status = 'verified' AND verified_by = auth.uid()
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Prescriptions */}
              <Card className="border-l-4 border-l-lime-500">
                <CardHeader>
                  <CardTitle className="text-lg">💊 Prescriptions Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own prescriptions
CREATE POLICY "Patients can view own prescriptions"
ON public.prescriptions FOR SELECT
USING (
  patient_id = public.get_my_patient_id()
);

-- Doctors can view prescriptions of assigned patients
CREATE POLICY "Doctors can view assigned patient prescriptions"
ON public.prescriptions FOR SELECT
USING (
  public.is_doctor() AND 
  public.is_assigned_to_patient(patient_id)
);

-- Pharmacists can view all prescriptions
CREATE POLICY "Pharmacists can view all prescriptions"
ON public.prescriptions FOR SELECT
USING (
  public.is_admin() OR
  public.has_permission('prescriptions', 'read')
);

-- Only doctors can create prescriptions
CREATE POLICY "Doctors can create prescriptions"
ON public.prescriptions FOR INSERT
WITH CHECK (
  public.is_doctor() AND
  prescribed_by IN (
    SELECT id FROM public.doctors WHERE user_id = auth.uid()
  )
);

-- Doctors can update their own prescriptions (if not filled)
CREATE POLICY "Doctors can update own prescriptions"
ON public.prescriptions FOR UPDATE
USING (
  prescribed_by IN (
    SELECT id FROM public.doctors WHERE user_id = auth.uid()
  ) AND
  status = 'pending'
);

-- Pharmacists can update prescription status (filling)
CREATE POLICY "Pharmacists can update prescription status"
ON public.prescriptions FOR UPDATE
USING (
  public.has_permission('prescriptions', 'update')
)
WITH CHECK (
  status IN ('partially-filled', 'filled')
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Bills */}
              <Card className="border-l-4 border-l-red-500">
                <CardHeader>
                  <CardTitle className="text-lg">💰 Bills Table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own bills
CREATE POLICY "Patients can view own bills"
ON public.bills FOR SELECT
USING (
  patient_id = public.get_my_patient_id()
);

-- Billing staff can view all bills
CREATE POLICY "Billing staff can view all bills"
ON public.bills FOR SELECT
USING (
  public.is_admin() OR
  public.has_permission('bills', 'read')
);

-- Billing staff can create bills
CREATE POLICY "Billing staff can create bills"
ON public.bills FOR INSERT
WITH CHECK (
  public.is_admin() OR
  public.has_permission('bills', 'create')
);

-- Billing staff can update bills
CREATE POLICY "Billing staff can update bills"
ON public.bills FOR UPDATE
USING (
  public.is_admin() OR
  public.has_permission('bills', 'update')
);

-- Can't delete paid bills
CREATE POLICY "Can't delete paid bills"
ON public.bills FOR DELETE
USING (
  public.is_admin() AND
  status != 'paid'
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Medical Records & EMR */}
              <Card className="border-l-4 border-l-violet-500">
                <CardHeader>
                  <CardTitle className="text-lg">📋 Medical Records & EMR</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Patients can view their own medical records
CREATE POLICY "Patients can view own medical records"
ON public.medical_records FOR SELECT
USING (
  patient_id = public.get_my_patient_id()
);

-- Healthcare providers can view medical records of assigned patients
CREATE POLICY "Providers can view assigned patient EMR"
ON public.medical_records FOR SELECT
USING (
  public.is_admin() OR
  public.is_assigned_to_patient(patient_id)
);

-- Healthcare providers can update medical records of assigned patients
CREATE POLICY "Providers can update assigned patient EMR"
ON public.medical_records FOR UPDATE
USING (
  (public.is_doctor() OR public.is_nurse()) AND
  public.is_assigned_to_patient(patient_id)
);

-- Clinical Notes: Only assigned providers can view
CREATE POLICY "Providers can view clinical notes"
ON public.clinical_notes FOR SELECT
USING (
  public.is_admin() OR
  author_id = auth.uid() OR
  public.is_assigned_to_patient(patient_id)
);

-- Clinical Notes: Only providers can create
CREATE POLICY "Providers can create clinical notes"
ON public.clinical_notes FOR INSERT
WITH CHECK (
  (public.is_doctor() OR public.is_nurse()) AND
  author_id = auth.uid() AND
  public.is_assigned_to_patient(patient_id)
);

-- Clinical Notes: Only author can update within 24 hours
CREATE POLICY "Authors can update own clinical notes"
ON public.clinical_notes FOR UPDATE
USING (
  author_id = auth.uid() AND
  created_at > NOW() - INTERVAL '24 hours'
);

-- Vital Signs: Healthcare providers can view and record
CREATE POLICY "Providers can view vital signs"
ON public.vital_signs FOR SELECT
USING (
  public.is_admin() OR
  patient_id = public.get_my_patient_id() OR
  public.is_assigned_to_patient(patient_id)
);

CREATE POLICY "Providers can record vital signs"
ON public.vital_signs FOR INSERT
WITH CHECK (
  (public.is_doctor() OR public.is_nurse()) AND
  recorded_by = auth.uid() AND
  public.is_assigned_to_patient(patient_id)
);

-- Diagnoses: Only doctors can create/update
CREATE POLICY "Doctors can manage diagnoses"
ON public.diagnoses FOR ALL
USING (
  public.is_admin() OR
  (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Admin & HR */}
              <Card className="border-l-4 border-l-gray-500">
                <CardHeader>
                  <CardTitle className="text-lg">🏢 Admin & HR Tables</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Staff can view their own attendance
CREATE POLICY "Staff can view own attendance"
ON public.attendance FOR SELECT
USING (user_id = auth.uid());

-- HR and admins can view all attendance
CREATE POLICY "HR can view all attendance"
ON public.attendance FOR SELECT
USING (
  public.is_admin() OR
  public.has_permission('attendance', 'read')
);

-- Staff can mark their own attendance
CREATE POLICY "Staff can mark own attendance"
ON public.attendance FOR INSERT
WITH CHECK (user_id = auth.uid());

-- HR can manage all attendance
CREATE POLICY "HR can manage attendance"
ON public.attendance FOR ALL
USING (
  public.is_admin() OR
  public.has_permission('attendance', 'update')
);

-- Staff can view and apply for leaves
CREATE POLICY "Staff can view own leaves"
ON public.leaves FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Staff can apply for leaves"
ON public.leaves FOR INSERT
WITH CHECK (user_id = auth.uid());

-- HR and managers can view and approve leaves
CREATE POLICY "HR can manage leaves"
ON public.leaves FOR ALL
USING (
  public.is_admin() OR
  public.has_permission('leaves', 'approve')
);

-- Departments: Admins only
CREATE POLICY "Admins can manage departments"
ON public.departments FOR ALL
USING (public.is_admin());

-- All authenticated users can view departments
CREATE POLICY "All can view departments"
ON public.departments FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Roles & Permissions: Admins only
CREATE POLICY "Admins can manage roles"
ON public.roles FOR ALL
USING (public.is_admin());

CREATE POLICY "Admins can manage permissions"
ON public.permissions FOR ALL
USING (public.is_admin());

-- Users can view their own roles
CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT
USING (user_id = auth.uid());

-- Admins can manage user roles
CREATE POLICY "Admins can manage user roles"
ON public.user_roles FOR ALL
USING (public.is_admin());`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="helpers" className="mt-6 space-y-4">
              <h3>Security Helper Functions & Best Practices</h3>
              
              <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle className="text-lg">Audit Logging Function</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Automatic audit logging for sensitive tables
CREATE OR REPLACE FUNCTION public.audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (
      table_name, record_id, action, user_id, old_values
    ) VALUES (
      TG_TABLE_NAME, OLD.id, TG_OP, auth.uid(), to_jsonb(OLD)
    );
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.audit_logs (
      table_name, record_id, action, user_id, old_values, new_values
    ) VALUES (
      TG_TABLE_NAME, NEW.id, TG_OP, auth.uid(), to_jsonb(OLD), to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (
      table_name, record_id, action, user_id, new_values
    ) VALUES (
      TG_TABLE_NAME, NEW.id, TG_OP, auth.uid(), to_jsonb(NEW)
    );
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit trigger to sensitive tables
CREATE TRIGGER audit_medical_records
  AFTER INSERT OR UPDATE OR DELETE ON public.medical_records
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();

CREATE TRIGGER audit_prescriptions
  AFTER INSERT OR UPDATE OR DELETE ON public.prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();

CREATE TRIGGER audit_lab_results
  AFTER INSERT OR UPDATE OR DELETE ON public.lab_results
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();

CREATE TRIGGER audit_bills
  AFTER INSERT OR UPDATE OR DELETE ON public.bills
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle className="text-lg">RLS Best Practices</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Use SECURITY DEFINER Functions</div>
                      <p className="text-xs text-muted-foreground">
                        Helper functions should use SECURITY DEFINER to ensure consistent permission checks regardless of caller.
                      </p>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Separate Policies by Operation</div>
                      <p className="text-xs text-muted-foreground">
                        Create separate policies for SELECT, INSERT, UPDATE, DELETE for fine-grained control.
                      </p>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Use WITH CHECK for INSERT/UPDATE</div>
                      <p className="text-xs text-muted-foreground">
                        WITH CHECK clause ensures new/modified rows also meet the policy conditions.
                      </p>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Index Columns Used in Policies</div>
                      <p className="text-xs text-muted-foreground">
                        Ensure columns used in RLS policies have indexes to avoid performance issues.
                      </p>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Test Policies Thoroughly</div>
                      <p className="text-xs text-muted-foreground">
                        Test with actual user contexts (auth.uid()) to ensure policies work as expected.
                      </p>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="mb-1">✅ Audit Sensitive Operations</div>
                      <p className="text-xs text-muted-foreground">
                        Use triggers to log all changes to sensitive data for compliance and troubleshooting.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-orange-500">
                <CardHeader>
                  <CardTitle className="text-lg">Testing RLS Policies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
{`-- Test as patient (set JWT context)
SET request.jwt.claims.sub = 'patient-uuid-here';

-- Should only see own records
SELECT * FROM public.patients; -- Should return 1 row
SELECT * FROM public.medical_records; -- Should return own record
SELECT * FROM public.bills; -- Should return own bills

-- Test as doctor
SET request.jwt.claims.sub = 'doctor-uuid-here';

-- Should see assigned patients
SELECT * FROM public.patients; -- Should return assigned patients
SELECT * FROM public.clinical_notes; -- Should return notes for assigned patients

-- Test as admin
SET request.jwt.claims.sub = 'admin-uuid-here';

-- Should see everything
SELECT * FROM public.patients; -- Should return all patients
SELECT * FROM public.users; -- Should return all users

-- Reset
RESET request.jwt.claims.sub;

-- Check policy definitions
SELECT schemaname, tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
