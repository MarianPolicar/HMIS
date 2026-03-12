import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Database, CheckCircle2, AlertCircle, Copy } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { ConnectionTest } from './ConnectionTest';
import { QuickActions } from './QuickActions';

export function SupabaseSetup() {
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const copyToClipboard = (text: string, step: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Connection Test */}
      <ConnectionTest />

      {/* Quick Actions */}
      <QuickActions />

      <Card className="border-l-4 border-l-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-6 text-green-500" />
            Supabase Setup Guide for HMIS
          </CardTitle>
          <CardDescription>
            Your project is connected! Follow these steps to set up your database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Connection Info */}
          <div className="p-4 bg-green-50 border-2 border-green-500 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-green-900 mb-2">✅ Connected to Your Supabase Project</h4>
                <div className="space-y-1 text-sm">
                  <div className="font-mono text-xs bg-white p-2 rounded border border-green-200">
                    <div><span className="text-muted-foreground">Project:</span> albonqriyyudfpaadget</div>
                    <div><span className="text-muted-foreground">URL:</span> https://albonqriyyudfpaadget.supabase.co</div>
                    <div className="mt-2 text-green-700">
                      ⚡ Environment variables configured!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 1: Already Connected */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-green-500 text-white">
                <CheckCircle2 className="size-5" />
              </div>
              <h3 className="text-lg">Project Connected ✅</h3>
            </div>
            <div className="ml-10 p-3 bg-gray-50 border border-gray-200 rounded">
              <p className="text-sm text-muted-foreground">
                Your Supabase project is already connected. Environment variables have been configured automatically.
              </p>
            </div>
          </div>

          {/* Step 2: Get API Keys */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">2</div>
              <h3 className="text-lg">Get Your API Keys</h3>
            </div>
            <div className="ml-10 space-y-2">
              <p className="text-sm text-muted-foreground">
                From your Supabase project dashboard:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to Settings → API</li>
                <li>Copy the <strong>Project URL</strong></li>
                <li>Copy the <strong>anon/public key</strong></li>
                <li><strong className="text-red-600">DO NOT share your service_role key publicly!</strong></li>
              </ol>
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded mt-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="size-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <strong>Security Note:</strong> The service_role key bypasses Row-Level Security. 
                    Only use it in secure server-side code, never expose it in client-side code.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Environment Variables */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">3</div>
              <h3 className="text-lg">Set Environment Variables</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Create a <code className="px-2 py-1 bg-gray-100 rounded text-xs">.env.local</code> file in your project root:
              </p>
              <div className="relative">
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                  <pre className="text-xs font-mono">
{`# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Database (for migrations)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres`}
                  </pre>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(`# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Database (for migrations)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres`, 'env')}
                >
                  {copiedStep === 'env' ? <CheckCircle2 className="size-4" /> : <Copy className="size-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Step 4: Run Database Migrations */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">4</div>
              <h3 className="text-lg">Run Database Migrations</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                There are two ways to set up your database:
              </p>
              
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Option A: Using SQL Editor (Recommended for Beginners)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>Go to SQL Editor in your Supabase dashboard</li>
                      <li>Click "New Query"</li>
                      <li>Copy the SQL from the "Database" tab in this documentation</li>
                      <li>Paste it into the editor</li>
                      <li>Click "Run" to execute</li>
                      <li>Repeat for each module (Auth, Patient, Doctor, etc.)</li>
                    </ol>
                    <div className="p-3 bg-green-50 border border-green-200 rounded mt-3">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="size-5 text-green-600 flex-shrink-0" />
                        <div className="text-xs text-green-700">
                          <strong>Tip:</strong> Run migrations in order: Auth → Patient → Doctor → Pharmacy → Billing → Lab → EMR → Admin
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Option B: Using Supabase CLI (Advanced)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">Install and use the Supabase CLI:</p>
                    <div className="relative">
                      <div className="bg-gray-900 text-gray-100 p-3 rounded-lg">
                        <pre className="text-xs font-mono">
{`# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migration (if you have a migration file)
supabase db push

# Or reset and apply all migrations
supabase db reset`}
                        </pre>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2"
                        onClick={() => copyToClipboard(`npm install -g supabase
supabase login
supabase link --project-ref your-project-ref
supabase db push`, 'cli')}
                      >
                        {copiedStep === 'cli' ? <CheckCircle2 className="size-4" /> : <Copy className="size-4" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Step 5: Enable RLS */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">5</div>
              <h3 className="text-lg">Enable Row-Level Security (RLS)</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Copy and run all RLS policies from the "RLS" tab in this documentation:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to SQL Editor in Supabase</li>
                <li>Run the "Enable RLS & Helper Functions" script first</li>
                <li>Then run each table's RLS policies</li>
                <li>Verify RLS is enabled: Go to Table Editor → Select a table → Check "Enable RLS" is toggled ON</li>
              </ol>
              <div className="p-3 bg-red-50 border border-red-200 rounded mt-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-700">
                    <strong>Critical:</strong> RLS must be enabled on all tables containing patient data for HIPAA compliance 
                    and data security. Without RLS, any authenticated user could access all data!
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 6: Set Up Authentication */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">6</div>
              <h3 className="text-lg">Configure Authentication</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Set up authentication providers:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Go to Authentication → Providers in Supabase dashboard</li>
                <li><strong>Email:</strong> Enable "Email" provider (enabled by default)</li>
                <li><strong>Optional:</strong> Enable social providers (Google, GitHub, etc.) for staff login</li>
                <li>Configure email templates: Go to Authentication → Email Templates</li>
                <li>Customize confirmation, password reset, and magic link emails</li>
              </ol>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded mt-3">
                <div className="text-sm">
                  <strong>Recommended Settings:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                    <li>Enable email confirmations for new users</li>
                    <li>Set session timeout to 1 hour for security</li>
                    <li>Enable multi-factor authentication (MFA) for admin accounts</li>
                    <li>Configure allowed redirect URLs for your domain</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Step 7: Set Up Storage */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">7</div>
              <h3 className="text-lg">Set Up Storage Buckets</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Create storage buckets for medical documents:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to Storage in Supabase dashboard</li>
                <li>Create these buckets (all private):
                  <ul className="list-disc list-inside ml-6 mt-1">
                    <li><code className="text-xs bg-gray-100 px-1 py-0.5 rounded">medical-documents</code> - Patient records, reports</li>
                    <li><code className="text-xs bg-gray-100 px-1 py-0.5 rounded">lab-results</code> - Lab test reports and images</li>
                    <li><code className="text-xs bg-gray-100 px-1 py-0.5 rounded">prescriptions</code> - Prescription images/PDFs</li>
                    <li><code className="text-xs bg-gray-100 px-1 py-0.5 rounded">profile-images</code> - User avatars</li>
                  </ul>
                </li>
                <li>Set bucket policies to restrict access based on user role</li>
              </ol>
              <div className="relative mt-3">
                <div className="bg-gray-900 text-gray-100 p-3 rounded-lg">
                  <pre className="text-xs font-mono">
{`-- Storage RLS Policy Example (medical-documents bucket)
CREATE POLICY "Users can view own medical documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'medical-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Healthcare providers can upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'medical-documents' AND
  public.has_permission('documents', 'create')
);`}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Step 8: Install Dependencies */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">8</div>
              <h3 className="text-lg">Install Supabase Client</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Install the Supabase JavaScript client in your project:
              </p>
              <div className="relative">
                <div className="bg-gray-900 text-gray-100 p-3 rounded-lg">
                  <pre className="text-xs font-mono">
{`# Install Supabase client
npm install @supabase/supabase-js

# Or with yarn
yarn add @supabase/supabase-js`}
                  </pre>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard('npm install @supabase/supabase-js', 'install')}
                >
                  {copiedStep === 'install' ? <CheckCircle2 className="size-4" /> : <Copy className="size-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Step 9: Test Connection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">9</div>
              <h3 className="text-lg">Test Your Connection</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Verify everything is working:
              </p>
              <div className="relative">
                <div className="bg-gray-900 text-gray-100 p-3 rounded-lg">
                  <pre className="text-xs font-mono">
{`// utils/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test connection
async function testConnection() {
  const { data, error } = await supabase
    .from('departments')
    .select('count')
    .single();
  
  if (error) {
    console.error('Connection error:', error);
  } else {
    console.log('✅ Successfully connected to Supabase!');
  }
}

testConnection();`}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Step 10: Seed Initial Data */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-8 rounded-full bg-blue-500 text-white">10</div>
              <h3 className="text-lg">Seed Initial Data (Optional)</h3>
            </div>
            <div className="ml-10 space-y-3">
              <p className="text-sm text-muted-foreground">
                Add initial data for testing:
              </p>
              <div className="relative">
                <div className="bg-gray-900 text-gray-100 p-3 rounded-lg">
                  <pre className="text-xs font-mono">
{`-- Create test admin user
INSERT INTO public.users (id, email, role, full_name, is_active)
VALUES (
  gen_random_uuid(),
  'admin@hospital.com',
  'admin',
  'System Administrator',
  true
);

-- Create departments
INSERT INTO public.departments (department_code, department_name, description)
VALUES 
  ('DEPT-001', 'Emergency', 'Emergency Department'),
  ('DEPT-002', 'Cardiology', 'Cardiovascular Care'),
  ('DEPT-003', 'Orthopedics', 'Bone and Joint Care'),
  ('DEPT-004', 'Pediatrics', 'Child Healthcare'),
  ('DEPT-005', 'Laboratory', 'Diagnostic Laboratory');

-- Create sample medications
INSERT INTO public.medications (medication_code, name, generic_name, category, dosage_form, strength, price)
VALUES
  ('MED-001', 'Paracetamol 500mg', 'Paracetamol', 'Analgesic', 'Tablet', '500mg', 0.50),
  ('MED-002', 'Amoxicillin 500mg', 'Amoxicillin', 'Antibiotic', 'Capsule', '500mg', 2.50),
  ('MED-003', 'Ibuprofen 400mg', 'Ibuprofen', 'NSAID', 'Tablet', '400mg', 1.00);

-- Create sample lab tests
INSERT INTO public.lab_tests (test_code, test_name, test_category, sample_type, price)
VALUES
  ('LAB-001', 'Complete Blood Count', 'Hematology', 'Blood', 25.00),
  ('LAB-002', 'Blood Glucose', 'Biochemistry', 'Blood', 10.00),
  ('LAB-003', 'Urinalysis', 'Clinical Pathology', 'Urine', 15.00);`}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Success Message */}
          <div className="p-4 bg-green-50 border-2 border-green-500 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-green-900 mb-2">🎉 Setup Complete!</h4>
                <p className="text-sm text-green-700">
                  Your HMIS database is now connected to Supabase! You can start building your application.
                  Check the other tabs in this documentation for detailed queries and integration patterns.
                </p>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="text-lg">📚 Next Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Review the RLS policies to ensure they match your security requirements</li>
                <li>Test authentication flows with different user roles</li>
                <li>Start building your frontend components using the example queries</li>
                <li>Set up monitoring and logging for your application</li>
                <li>Implement real-time subscriptions for critical events</li>
                <li>Configure backup and disaster recovery procedures</li>
                <li>Review HIPAA compliance requirements if handling real patient data</li>
              </ol>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}