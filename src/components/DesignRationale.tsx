import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CheckCircle2, Lightbulb } from 'lucide-react';

export function DesignRationale() {
  const decisions = [
    {
      category: 'Architecture Pattern',
      decision: 'Microservices-Oriented Modular Monolith',
      rationale: 'Balances modularity with simplicity. Each module (Patient, Doctor, Pharmacy, etc.) is independently developed but deployed together initially. Clear service boundaries enable future extraction into true microservices.',
      benefits: ['Easier development & testing', 'Lower operational complexity', 'Future-proof for scaling', 'Clear module boundaries']
    },
    {
      category: 'Frontend Framework',
      decision: 'React + Next.js 14 (App Router)',
      rationale: 'Next.js provides SSR, API routes, file-based routing, and optimization out-of-the-box. App Router enables server components for better performance. TypeScript ensures type safety across the entire stack.',
      benefits: ['SEO-friendly', 'Fast initial load', 'API routes for BFF pattern', 'Server-side rendering']
    },
    {
      category: 'Backend & Database',
      decision: 'Supabase (PostgreSQL + Auth + Storage)',
      rationale: 'Supabase provides PostgreSQL with built-in authentication, Row-Level Security (RLS), real-time subscriptions, and storage. Eliminates need for separate auth service and reduces infrastructure complexity.',
      benefits: ['Built-in RBAC with RLS', 'Real-time capabilities', 'Secure by default', 'Managed infrastructure']
    },
    {
      category: 'UI Framework',
      decision: 'Tailwind CSS + ShadCN UI',
      rationale: 'ShadCN provides accessible, customizable components built on Radix UI. Tailwind enables rapid styling with design consistency. Components are copied into project for full control.',
      benefits: ['Accessibility built-in', 'Highly customizable', 'No runtime overhead', 'Design system ready']
    },
    {
      category: 'Containerization',
      decision: 'Docker + Docker Compose',
      rationale: 'Docker ensures consistent environments across development, testing, and production. Docker Compose orchestrates multi-container setup (Next.js app, Nginx, monitoring tools). Prepares for Kubernetes migration.',
      benefits: ['Environment consistency', 'Easy local development', 'CI/CD ready', 'Scalable infrastructure']
    },
    {
      category: 'API Gateway & Load Balancer',
      decision: 'Nginx as Reverse Proxy',
      rationale: 'Nginx provides high-performance load balancing, SSL termination, rate limiting, and static file serving. Acts as single entry point implementing API Gateway pattern.',
      benefits: ['SSL termination', 'Load balancing', 'Rate limiting', 'Caching layer']
    },
    {
      category: 'Enterprise Integration',
      decision: 'Event-Driven + Message Queue Pattern',
      rationale: 'Implements Message Router, Aggregator, and Filter patterns using internal event bus. Enables loose coupling between modules (e.g., Billing subscribes to Admission events).',
      benefits: ['Loose coupling', 'Async processing', 'Event sourcing ready', 'Audit trail']
    },
    {
      category: 'State Management',
      decision: 'React Query + Zustand',
      rationale: 'React Query handles server state (caching, invalidation, background updates). Zustand manages client state (UI state, user preferences). Separation of concerns improves maintainability.',
      benefits: ['Automatic caching', 'Optimistic updates', 'Background sync', 'DevTools support']
    },
    {
      category: 'Security',
      decision: 'Multi-Layer Security (RLS + API + Client)',
      rationale: 'Defense in depth: RLS policies at database level, API validation at route level, client-side guards for UX. All API calls go through Next.js API routes (Backend-for-Frontend pattern) to hide Supabase keys.',
      benefits: ['Defense in depth', 'No credential exposure', 'Role-based access', 'Audit logging']
    },
    {
      category: 'Monitoring & Observability',
      decision: 'Prometheus + Grafana + Structured Logging',
      rationale: 'Prometheus scrapes metrics from /api/metrics endpoint. Grafana visualizes dashboards. Structured JSON logs enable easy searching and alerting. Health checks at /api/health for orchestrators.',
      benefits: ['Real-time metrics', 'Historical analysis', 'Alerting capability', 'Troubleshooting']
    },
    {
      category: 'Testing Strategy',
      decision: 'Layered Testing (Unit + Integration + E2E)',
      rationale: 'Jest for unit tests, React Testing Library for component tests, Playwright for E2E tests. API tests using Postman/Newman. Test containers for integration tests with real PostgreSQL.',
      benefits: ['Fast feedback', 'Confidence in changes', 'Documentation as tests', 'CI/CD integration']
    },
    {
      category: 'Data Caching',
      decision: 'Multi-Level Caching Strategy',
      rationale: 'React Query for client-side caching (5min default), Redis for server-side session cache, Nginx for static asset caching, Supabase PostgREST caching headers.',
      benefits: ['Reduced DB load', 'Faster responses', 'Better UX', 'Lower costs']
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="size-6 text-yellow-500" />
            Project Overview & Design Rationale
          </CardTitle>
          <CardDescription>
            Comprehensive architectural decisions and their justifications for the HMIS Integration Project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="mb-2">Project Scope</h3>
              <p className="text-muted-foreground mb-3">
                A modular, secure, scalable Hospital Management Information System supporting 4 user roles (Admin, Staff, Doctors/Nurses, Patients) 
                across 7 core modules with enterprise-grade security, monitoring, and integration patterns.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-white rounded border">
                  <div className="text-blue-600 mb-1">7</div>
                  <div className="text-sm text-muted-foreground">Core Modules</div>
                </div>
                <div className="p-3 bg-white rounded border">
                  <div className="text-green-600 mb-1">4</div>
                  <div className="text-sm text-muted-foreground">User Roles</div>
                </div>
                <div className="p-3 bg-white rounded border">
                  <div className="text-purple-600 mb-1">3+</div>
                  <div className="text-sm text-muted-foreground">Integration Patterns</div>
                </div>
                <div className="p-3 bg-white rounded border">
                  <div className="text-orange-600 mb-1">5+</div>
                  <div className="text-sm text-muted-foreground">Containers</div>
                </div>
              </div>
            </div>

            <h3>Architecture Decisions</h3>
            <div className="space-y-4">
              {decisions.map((item, index) => (
                <Card key={index} className="border-l-4 border-l-blue-500">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg">{item.category}</CardTitle>
                        <CardDescription className="mt-1">
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">
                            {item.decision}
                          </span>
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-muted-foreground">{item.rationale}</p>
                    </div>
                    <div>
                      <p className="text-sm mb-2">Key Benefits:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {item.benefits.map((benefit, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="size-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-muted-foreground">{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
