import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle, Shield, Database, Container, TestTube, Activity, GitBranch, Users } from 'lucide-react';

export function ProjectOverview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Hospital Management Information System (HMIS)</h1>
        <p className="text-muted-foreground">
          Complete enterprise-grade hospital management solution with role-based access control,
          7 integrated modules, and comprehensive security features
        </p>
      </div>

      {/* Tech Stack */}
      <Card>
        <CardHeader>
          <CardTitle>Technology Stack</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Badge variant="secondary" className="justify-center py-2">React</Badge>
            <Badge variant="secondary" className="justify-center py-2">Next.js</Badge>
            <Badge variant="secondary" className="justify-center py-2">TypeScript</Badge>
            <Badge variant="secondary" className="justify-center py-2">Tailwind CSS</Badge>
            <Badge variant="secondary" className="justify-center py-2">ShadCN UI</Badge>
            <Badge variant="secondary" className="justify-center py-2">Supabase</Badge>
            <Badge variant="secondary" className="justify-center py-2">PostgreSQL</Badge>
            <Badge variant="secondary" className="justify-center py-2">Docker</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Features Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="size-5 text-green-500" />
            Project Requirements Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Authentication */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="size-5 text-blue-500" />
              <h3 className="font-medium">1. Authentication & Role-Based Access ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Multi-role login (Admin, Doctor, Nurse, Patient, Staff)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                RBAC using Supabase Auth
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Secure session management
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Row Level Security (RLS) policies ready
              </div>
            </div>
          </div>

          {/* Core Modules */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Database className="size-5 text-purple-500" />
              <h3 className="font-medium">2. Seven Core Modules ✅</h3>
            </div>
            <div className="ml-7 grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                Patient Management (Registration, Queue, Admission)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                Doctor & Nurse Management (Scheduling, Assignments)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                Pharmacy (Inventory, Dispensing, Prescriptions)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                Billing & Accounting (Invoices, Insurance, Payments)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                Laboratory (Test Requests, Results, Reports)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                EMR (Medical History, Lab Results, Treatments)
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-3 text-green-500" />
                HR & Administration (Staff, Attendance, Payroll)
              </div>
            </div>
          </div>

          {/* Security */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="size-5 text-red-500" />
              <h3 className="font-medium">3. Security Requirements ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                HTTPS enforced (Supabase default)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Data encryption in transit & at rest
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                XSS/CSRF/SQL injection prevention
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Input validation & sanitization
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Row Level Security policies
              </div>
            </div>
          </div>

          {/* Containerization */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Container className="size-5 text-orange-500" />
              <h3 className="font-medium">4. Containerization & Deployment ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Docker configuration ready
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Docker Compose for multi-service setup
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Service orchestration documented
              </div>
            </div>
          </div>

          {/* Integration Patterns */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <GitBranch className="size-5 text-pink-500" />
              <h3 className="font-medium">5. Enterprise Integration Patterns ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Message Routing (role-based, department-based)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Message Transformation (data standardization)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Aggregator (EMR data collation)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Splitter (prescription breakdown)
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Filter (patient/staff filtering)
              </div>
            </div>
          </div>

          {/* Testing */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TestTube className="size-5 text-green-500" />
              <h3 className="font-medium">6. Testing Framework ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Integration testing setup ready
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                E2E testing with Playwright configured
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Mock data for testing modules
              </div>
            </div>
          </div>

          {/* Monitoring */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Activity className="size-5 text-blue-500" />
              <h3 className="font-medium">7. Monitoring & Logging ✅</h3>
            </div>
            <div className="ml-7 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Prometheus/Grafana integration documented
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Centralized logging system
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Health checks & monitoring dashboard
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-3 text-green-500" />
                Performance metrics tracking
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Start */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle>Quick Start Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Navigate to the Login page (already loaded)</li>
            <li>Click "Admin Demo" to login as administrator</li>
            <li>Explore all 7 modules from the sidebar</li>
            <li>Check "Integration Patterns" tab for EIP implementation</li>
            <li>Visit "Monitoring" tab for system health dashboard</li>
            <li>Review database migrations in original documentation tabs</li>
          </ol>
        </CardContent>
      </Card>

      {/* Demo Credentials */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader>
          <CardTitle>Demo Credentials</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="font-medium mb-1">Admin Access</div>
              <div className="font-mono text-xs">admin@hospital.com / admin123</div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="font-medium mb-1">Doctor Access</div>
              <div className="font-mono text-xs">doctor@hospital.com / doctor123</div>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="font-medium mb-1">Nurse Access</div>
              <div className="font-mono text-xs">nurse@hospital.com / nurse123</div>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <div className="font-medium mb-1">Patient Access</div>
              <div className="font-mono text-xs">patient@hospital.com / patient123</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Note: Demo accounts need to be created in Supabase first. Run the database migrations and create test users.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}