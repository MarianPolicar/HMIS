import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Layers, Users, Database, Shield, Activity } from 'lucide-react';

export function SystemArchitecture() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="size-6 text-blue-500" />
            System Architecture Diagram
          </CardTitle>
          <CardDescription>
            High-level overview of the HMIS system components and their relationships
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Architecture Diagram */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-lg border-2 border-gray-200">
            {/* Client Layer */}
            <div className="mb-6">
              <div className="text-center mb-3">
                <span className="px-4 py-2 bg-purple-500 text-white rounded-lg">
                  Client Layer
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['Admin Dashboard', 'Staff Portal', 'Doctor/Nurse App', 'Patient Portal'].map((client, idx) => (
                  <div key={idx} className="p-4 bg-white border-2 border-purple-300 rounded-lg text-center shadow-sm">
                    <Users className="size-6 mx-auto mb-2 text-purple-600" />
                    <div className="text-sm">{client}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="h-8 w-1 bg-gray-400"></div>
            </div>

            {/* API Gateway / Load Balancer */}
            <div className="mb-6">
              <div className="p-6 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-lg text-center shadow-lg">
                <div className="mb-2">🔒 API Gateway & Load Balancer</div>
                <div className="text-sm opacity-90">Nginx - SSL Termination, Rate Limiting, Routing</div>
              </div>
            </div>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="h-8 w-1 bg-gray-400"></div>
            </div>

            {/* Application Layer */}
            <div className="mb-6">
              <div className="text-center mb-3">
                <span className="px-4 py-2 bg-blue-500 text-white rounded-lg">
                  Application Layer (Next.js App)
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { name: 'Patient Module', icon: '👥' },
                  { name: 'Doctor/Nurse Module', icon: '⚕️' },
                  { name: 'Pharmacy Module', icon: '💊' },
                  { name: 'Billing Module', icon: '💰' },
                  { name: 'Laboratory Module', icon: '🔬' },
                  { name: 'EMR Module', icon: '📋' },
                  { name: 'Admin/HR Module', icon: '🏢' },
                  { name: 'Integration Bus', icon: '🔄' }
                ].map((module, idx) => (
                  <div key={idx} className="p-3 bg-white border-2 border-blue-300 rounded-lg text-center shadow-sm">
                    <div className="text-2xl mb-1">{module.icon}</div>
                    <div className="text-xs">{module.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bidirectional Arrow */}
            <div className="flex justify-center mb-6">
              <div className="flex flex-col items-center">
                <div className="h-4 w-1 bg-gray-400"></div>
                <div className="text-xs text-gray-600 my-1">API Calls / Real-time</div>
                <div className="h-4 w-1 bg-gray-400"></div>
              </div>
            </div>

            {/* Data Layer */}
            <div className="mb-6">
              <div className="text-center mb-3">
                <span className="px-4 py-2 bg-green-500 text-white rounded-lg">
                  Data & Services Layer
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white border-2 border-green-300 rounded-lg shadow-sm">
                  <Database className="size-8 mx-auto mb-2 text-green-600" />
                  <div className="text-center mb-2">Supabase PostgreSQL</div>
                  <div className="text-xs text-center text-muted-foreground">Primary Database + RLS</div>
                </div>
                <div className="p-4 bg-white border-2 border-green-300 rounded-lg shadow-sm">
                  <Shield className="size-8 mx-auto mb-2 text-green-600" />
                  <div className="text-center mb-2">Supabase Auth</div>
                  <div className="text-xs text-center text-muted-foreground">JWT + RBAC</div>
                </div>
                <div className="p-4 bg-white border-2 border-green-300 rounded-lg shadow-sm">
                  <Activity className="size-8 mx-auto mb-2 text-green-600" />
                  <div className="text-center mb-2">Supabase Storage</div>
                  <div className="text-xs text-center text-muted-foreground">Documents + Images</div>
                </div>
              </div>
            </div>

            {/* Monitoring Layer */}
            <div className="mt-8 pt-6 border-t-2 border-gray-300">
              <div className="text-center mb-3">
                <span className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm">
                  Monitoring & Observability
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-white border border-red-200 rounded-lg text-center">
                  <div className="text-sm">📊 Prometheus</div>
                  <div className="text-xs text-muted-foreground">Metrics Collection</div>
                </div>
                <div className="p-3 bg-white border border-red-200 rounded-lg text-center">
                  <div className="text-sm">📈 Grafana</div>
                  <div className="text-xs text-muted-foreground">Visualization</div>
                </div>
                <div className="p-3 bg-white border border-red-200 rounded-lg text-center">
                  <div className="text-sm">📝 ELK Stack</div>
                  <div className="text-xs text-muted-foreground">Centralized Logging</div>
                </div>
              </div>
            </div>
          </div>

          {/* Architecture Layers Explanation */}
          <div className="mt-6 space-y-4">
            <h3>Layer Descriptions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-l-4 border-l-purple-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Client Layer</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Role-based frontend interfaces built with Next.js and React. Each user type (Admin, Staff, Doctor/Nurse, Patient) 
                    has dedicated views with appropriate access controls.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-orange-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">API Gateway Layer</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Nginx reverse proxy handling SSL termination, load balancing across app instances, rate limiting to prevent abuse, 
                    and request routing to appropriate services.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Application Layer</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Modular monolith with 7 core modules (Patient, Doctor/Nurse, Pharmacy, Billing, Laboratory, EMR, Admin/HR). 
                    Internal event bus enables enterprise integration patterns.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Data Layer</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Supabase providing PostgreSQL database with Row-Level Security, authentication with JWT tokens, 
                    and storage for medical documents and images.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
