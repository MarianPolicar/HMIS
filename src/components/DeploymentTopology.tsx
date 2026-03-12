import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Container, Server } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function DeploymentTopology() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Container className="size-6 text-orange-500" />
            Deployment Topology & Container Architecture
          </CardTitle>
          <CardDescription>
            Docker containerization strategy with Docker Compose orchestration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="diagram" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="diagram">Container Diagram</TabsTrigger>
              <TabsTrigger value="compose">Docker Compose</TabsTrigger>
              <TabsTrigger value="scaling">Scaling Strategy</TabsTrigger>
            </TabsList>

            <TabsContent value="diagram" className="mt-6">
              {/* Container Architecture Diagram */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg border-2 border-gray-200">
                <div className="space-y-6">
                  {/* External Traffic */}
                  <div className="text-center">
                    <div className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg shadow-lg">
                      🌐 External Traffic (HTTPS)
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-8 w-1 bg-gray-400"></div>
                  </div>

                  {/* Nginx Container */}
                  <div className="p-4 bg-white border-2 border-orange-400 rounded-lg shadow-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <Server className="size-8 text-orange-500" />
                      <div>
                        <div className="font-semibold">nginx-gateway</div>
                        <div className="text-sm text-muted-foreground">Port 80, 443</div>
                      </div>
                    </div>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      <div>• SSL/TLS Termination</div>
                      <div>• Load Balancing (Round Robin)</div>
                      <div>• Rate Limiting (100 req/min)</div>
                      <div>• Static Asset Caching</div>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-8 w-1 bg-gray-400"></div>
                  </div>

                  {/* Application Containers */}
                  <div>
                    <div className="text-center mb-3 text-sm text-muted-foreground">Load Balanced</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['hmis-app-1', 'hmis-app-2', 'hmis-app-3'].map((app, idx) => (
                        <div key={idx} className="p-4 bg-white border-2 border-blue-400 rounded-lg shadow">
                          <div className="flex items-center gap-2 mb-2">
                            <Container className="size-6 text-blue-500" />
                            <div className="font-semibold text-sm">{app}</div>
                          </div>
                          <div className="text-xs space-y-1 text-muted-foreground">
                            <div>Next.js App</div>
                            <div>Port 300{idx + 1}</div>
                            <div>Node.js 20</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-8 w-1 bg-gray-400"></div>
                  </div>

                  {/* Data & Services Layer */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white border-2 border-green-400 rounded-lg shadow">
                      <div className="flex items-center gap-2 mb-2">
                        <Server className="size-6 text-green-500" />
                        <div className="font-semibold">supabase-db</div>
                      </div>
                      <div className="text-sm space-y-1 text-muted-foreground">
                        <div>PostgreSQL 15</div>
                        <div>Port 5432</div>
                        <div>Volume: pgdata:/var/lib/postgresql/data</div>
                        <div>Persistent storage</div>
                      </div>
                    </div>

                    <div className="p-4 bg-white border-2 border-purple-400 rounded-lg shadow">
                      <div className="flex items-center gap-2 mb-2">
                        <Server className="size-6 text-purple-500" />
                        <div className="font-semibold">redis-cache</div>
                      </div>
                      <div className="text-sm space-y-1 text-muted-foreground">
                        <div>Redis 7</div>
                        <div>Port 6379</div>
                        <div>Session caching</div>
                        <div>Query result cache</div>
                      </div>
                    </div>
                  </div>

                  {/* Monitoring Layer */}
                  <div className="pt-6 border-t-2 border-gray-300">
                    <div className="text-center mb-3 text-sm text-muted-foreground">Monitoring Stack</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-3 bg-white border border-red-300 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Container className="size-5 text-red-500" />
                          <div className="text-sm">prometheus</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Port 9090<br />Metrics collection
                        </div>
                      </div>
                      <div className="p-3 bg-white border border-red-300 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Container className="size-5 text-red-500" />
                          <div className="text-sm">grafana</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Port 3001<br />Dashboards
                        </div>
                      </div>
                      <div className="p-3 bg-white border border-red-300 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Container className="size-5 text-red-500" />
                          <div className="text-sm">elasticsearch</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Port 9200<br />Log storage
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Container Summary */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="mb-3">Container Network Configuration</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network Name:</span>
                    <span className="font-mono">hmis-network</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network Driver:</span>
                    <span className="font-mono">bridge</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Containers:</span>
                    <span className="font-mono">9 (3 app + 6 infrastructure)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Restart Policy:</span>
                    <span className="font-mono">unless-stopped</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="compose" className="mt-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Complete docker-compose.yml configuration for the HMIS system with all required services:
                </p>
                
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono">
{`version: '3.9'

services:
  # Nginx API Gateway & Load Balancer
  nginx-gateway:
    image: nginx:alpine
    container_name: hmis-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
    depends_on:
      - hmis-app-1
      - hmis-app-2
      - hmis-app-3
    networks:
      - hmis-network
    restart: unless-stopped

  # Next.js Application Instances (Load Balanced)
  hmis-app-1:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: hmis-app-1
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_SUPABASE_URL=\${SUPABASE_URL}
      - SUPABASE_SERVICE_KEY=\${SUPABASE_SERVICE_KEY}
      - REDIS_URL=redis://redis-cache:6379
      - PORT=3001
    ports:
      - "3001:3001"
    depends_on:
      - redis-cache
      - postgres-db
    networks:
      - hmis-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  hmis-app-2:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: hmis-app-2
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_SUPABASE_URL=\${SUPABASE_URL}
      - SUPABASE_SERVICE_KEY=\${SUPABASE_SERVICE_KEY}
      - REDIS_URL=redis://redis-cache:6379
      - PORT=3002
    ports:
      - "3002:3002"
    depends_on:
      - redis-cache
      - postgres-db
    networks:
      - hmis-network
    restart: unless-stopped

  hmis-app-3:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: hmis-app-3
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_SUPABASE_URL=\${SUPABASE_URL}
      - SUPABASE_SERVICE_KEY=\${SUPABASE_SERVICE_KEY}
      - REDIS_URL=redis://redis-cache:6379
      - PORT=3003
    ports:
      - "3003:3003"
    depends_on:
      - redis-cache
      - postgres-db
    networks:
      - hmis-network
    restart: unless-stopped

  # PostgreSQL Database (Development - Use Supabase in production)
  postgres-db:
    image: postgres:15-alpine
    container_name: hmis-postgres
    environment:
      - POSTGRES_USER=hmis_user
      - POSTGRES_PASSWORD=\${POSTGRES_PASSWORD}
      - POSTGRES_DB=hmis_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - hmis-network
    restart: unless-stopped

  # Redis Cache
  redis-cache:
    image: redis:7-alpine
    container_name: hmis-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - hmis-network
    restart: unless-stopped
    command: redis-server --appendonly yes

  # Prometheus - Metrics Collection
  prometheus:
    image: prom/prometheus:latest
    container_name: hmis-prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus-data:/prometheus
    networks:
      - hmis-network
    restart: unless-stopped
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'

  # Grafana - Monitoring Dashboards
  grafana:
    image: grafana/grafana:latest
    container_name: hmis-grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=\${GRAFANA_PASSWORD}
      - GF_USERS_ALLOW_SIGN_UP=false
    volumes:
      - grafana-data:/var/lib/grafana
      - ./monitoring/grafana/dashboards:/etc/grafana/provisioning/dashboards
    depends_on:
      - prometheus
    networks:
      - hmis-network
    restart: unless-stopped

  # Elasticsearch - Centralized Logging
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: hmis-elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch-data:/usr/share/elasticsearch/data
    networks:
      - hmis-network
    restart: unless-stopped

networks:
  hmis-network:
    driver: bridge

volumes:
  pgdata:
    driver: local
  redis-data:
    driver: local
  prometheus-data:
    driver: local
  grafana-data:
    driver: local
  elasticsearch-data:
    driver: local`}
                  </pre>
                </div>

                {/* Dockerfile */}
                <h4 className="mt-6">Dockerfile (Multi-stage Build)</h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono">
{`# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]`}
                  </pre>
                </div>

                {/* .dockerignore */}
                <h4 className="mt-6">.dockerignore</h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-xs font-mono">
{`node_modules
.next
.git
.gitignore
README.md
.env*.local
npm-debug.log
.DS_Store
coverage
.vscode`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="scaling" className="mt-6">
              <div className="space-y-6">
                <Card className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <CardTitle className="text-lg">Horizontal Scaling Strategy</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="mb-2">Application Layer Scaling</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Next.js app containers can be scaled horizontally by adding more instances:
                      </p>
                      <div className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono">
                        docker-compose up --scale hmis-app=5
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        Nginx automatically load balances across all instances using round-robin algorithm.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-green-50 border border-green-200 rounded">
                        <div className="mb-1">✅ Stateless Design</div>
                        <p className="text-xs text-muted-foreground">
                          Sessions stored in Redis, not in-memory. Any instance can handle any request.
                        </p>
                      </div>
                      <div className="p-3 bg-green-50 border border-green-200 rounded">
                        <div className="mb-1">✅ Shared Cache</div>
                        <p className="text-xs text-muted-foreground">
                          Redis cache shared across all instances for consistency.
                        </p>
                      </div>
                      <div className="p-3 bg-green-50 border border-green-200 rounded">
                        <div className="mb-1">✅ Health Checks</div>
                        <p className="text-xs text-muted-foreground">
                          Nginx removes unhealthy instances from load balancer pool.
                        </p>
                      </div>
                      <div className="p-3 bg-green-50 border border-green-200 rounded">
                        <div className="mb-1">✅ Auto-restart</div>
                        <p className="text-xs text-muted-foreground">
                          restart: unless-stopped ensures high availability.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500">
                  <CardHeader>
                    <CardTitle className="text-lg">Vertical Scaling Strategy</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Resource limits can be adjusted per container for performance optimization:
                    </p>
                    
                    <div className="bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
                      <pre className="text-xs font-mono">
{`hmis-app-1:
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 4G
      reservations:
        cpus: '1.0'
        memory: 2G`}
                      </pre>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="text-sm mb-1">Application Containers</div>
                        <div className="text-xs text-muted-foreground">2 CPU, 4GB RAM each</div>
                      </div>
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="text-sm mb-1">PostgreSQL</div>
                        <div className="text-xs text-muted-foreground">4 CPU, 8GB RAM</div>
                      </div>
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="text-sm mb-1">Redis Cache</div>
                        <div className="text-xs text-muted-foreground">1 CPU, 2GB RAM</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                  <CardHeader>
                    <CardTitle className="text-lg">Migration to Kubernetes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      For production at scale, the Docker Compose setup can be migrated to Kubernetes:
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs">Step 1</div>
                        <div className="text-sm">Convert docker-compose.yml to Kubernetes manifests using Kompose</div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs">Step 2</div>
                        <div className="text-sm">Implement Horizontal Pod Autoscaler (HPA) for auto-scaling</div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs">Step 3</div>
                        <div className="text-sm">Use Kubernetes Ingress for advanced routing and SSL</div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs">Step 4</div>
                        <div className="text-sm">Implement StatefulSets for database with persistent volumes</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
