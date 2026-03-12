import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ExternalLink, Database, Shield, Settings, FileCode, Table } from 'lucide-react';

export function QuickActions() {
  const projectRef = 'albonqriyyudfpaadget';
  
  const actions = [
    {
      title: 'SQL Editor',
      description: 'Run database migrations and queries',
      icon: Database,
      url: `https://supabase.com/dashboard/project/${projectRef}/editor`,
      color: 'blue'
    },
    {
      title: 'Table Editor',
      description: 'View and edit database tables',
      icon: Table,
      url: `https://supabase.com/dashboard/project/${projectRef}/editor`,
      color: 'green'
    },
    {
      title: 'Authentication',
      description: 'Configure auth providers and settings',
      icon: Shield,
      url: `https://supabase.com/dashboard/project/${projectRef}/auth/users`,
      color: 'purple'
    },
    {
      title: 'API Settings',
      description: 'View API keys and configuration',
      icon: Settings,
      url: `https://supabase.com/dashboard/project/${projectRef}/settings/api`,
      color: 'orange'
    },
    {
      title: 'Storage',
      description: 'Manage file storage buckets',
      icon: FileCode,
      url: `https://supabase.com/dashboard/project/${projectRef}/storage/buckets`,
      color: 'pink'
    },
    {
      title: 'Project Settings',
      description: 'General project configuration',
      icon: Settings,
      url: `https://supabase.com/dashboard/project/${projectRef}/settings/general`,
      color: 'gray'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; text: string; hover: string }> = {
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', hover: 'hover:bg-blue-100' },
      green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', hover: 'hover:bg-green-100' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', hover: 'hover:bg-purple-100' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', hover: 'hover:bg-orange-100' },
      pink: { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700', hover: 'hover:bg-pink-100' },
      gray: { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', hover: 'hover:bg-gray-100' }
    };
    return colors[color];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ExternalLink className="size-5" />
          Quick Actions - Your Supabase Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((action, idx) => {
            const Icon = action.icon;
            const colors = getColorClasses(action.color);
            
            return (
              <Button
                key={idx}
                variant="outline"
                className={`h-auto p-4 flex flex-col items-start gap-2 ${colors.bg} ${colors.border} ${colors.hover}`}
                onClick={() => window.open(action.url, '_blank')}
              >
                <div className="flex items-center gap-2 w-full">
                  <Icon className={`size-5 ${colors.text}`} />
                  <span className="font-medium">{action.title}</span>
                  <ExternalLink className="size-4 ml-auto opacity-50" />
                </div>
                <p className="text-xs text-muted-foreground text-left">
                  {action.description}
                </p>
              </Button>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm mb-2">📌 Project Details</h4>
          <div className="space-y-1 text-xs font-mono">
            <div><span className="text-muted-foreground">Project Ref:</span> {projectRef}</div>
            <div><span className="text-muted-foreground">Region:</span> Check in Supabase Dashboard</div>
            <div><span className="text-muted-foreground">Database:</span> PostgreSQL 15</div>
            <div className="mt-3 pt-3 border-t border-blue-200">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => window.open(`https://supabase.com/dashboard/project/${projectRef}`, '_blank')}
              >
                Open Full Dashboard
                <ExternalLink className="size-3 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
