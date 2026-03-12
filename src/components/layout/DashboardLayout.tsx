import { ReactNode, useState } from 'react';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Hospital,
  Menu,
  X,
  LogOut,
  User,
  Settings,
  Bell,
  Search,
} from 'lucide-react';
import { Input } from '../ui/input';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { Notifications } from '../ui/notifications';
import { ThemeToggle } from '../ui/theme-toggle';
import { GlobalSearch } from '../ui/global-search';
import { MobileSearchDialog } from '../ui/mobile-search-dialog';
import { DateDisplay } from '../ui/date-display';
import { toast } from 'sonner';

interface DashboardLayoutProps {
  user: SupabaseUser | any;
  role: string;
  navigation: Array<{
    name: string;
    icon: any;
    path: string;
  }>;
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function DashboardLayout({
  user,
  role,
  navigation,
  activeView,
  onViewChange,
  onLogout,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userName =
    user.user_metadata?.name ||
    user.user_metadata?.full_name ||
    user.email?.split('@')[0] ||
    'User';
  const userId =
    user.id ||
    user.user_metadata?.patientId ||
    user.user_metadata?.doctorId ||
    user.user_metadata?.nurseId ||
    'unknown';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40 h-[57px]">
        <div className="flex items-center justify-between px-4 py-3 h-full">
          {/* Left: Logo + Mobile Menu */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>

            <div className="flex items-center gap-2">
              <div className="size-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Hospital className="size-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="text-lg">MediCare Plus</div>
                <div className="text-xs text-muted-foreground">Hospital Management</div>
              </div>
            </div>
          </div>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <GlobalSearch 
              role={role}
              placeholder="Search patients, records, appointments..."
              onResultClick={(result) => {
                toast.success(`Opening ${result.type}: ${result.title}`);
                console.log('Search result clicked:', result);
                // Navigate to the appropriate view based on result type
                const typeToView: Record<string, string> = {
                  patient: 'patients',
                  appointment: 'appointments',
                  doctor: 'doctors',
                  nurse: 'nurses',
                  pharmacy: 'pharmacy',
                  lab: 'laboratory',
                  billing: 'billing',
                  emr: 'emr',
                };
                const targetView = typeToView[result.type];
                if (targetView && navigation.find(n => n.path === targetView)) {
                  onViewChange(targetView);
                }
              }}
            />
          </div>

          {/* Right: Notifications + Profile */}
          <div className="flex items-center gap-2">
            {/* Mobile Search Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileSearchOpen(true)}
            >
              <Search className="size-5" />
            </Button>

            <ThemeToggle />
            <Notifications userId={userId} userRole={role} />

            {/* Logout Button - Visible on desktop */}
            <Button
              variant="outline"
              className="hidden md:flex items-center gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={onLogout}
            >
              <LogOut className="size-4" />
              Logout
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-xs">
                      {getInitials(userName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <div className="text-sm">{userName}</div>
                    <div className="text-xs text-muted-foreground capitalize">{role}</div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm">{userName}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onViewChange('settings')}>
                  <Settings className="size-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-red-600">
                  <LogOut className="size-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Full height from top to bottom */}
        <aside
          className={`
            fixed lg:static top-[57px] lg:top-0 bottom-0 left-0 z-30 w-64 
            bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
            transform transition-transform duration-300 ease-in-out lg:translate-x-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            flex flex-col
          `}
        >
          {/* Navigation Menu */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.path;
              
              return (
                <Button
                  key={item.path}
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={`w-full justify-start ${
                    isActive ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-100 dark:hover:bg-blue-800' : ''
                  }`}
                  onClick={() => {
                    onViewChange(item.path);
                    setSidebarOpen(false);
                  }}
                >
                  <Icon className="size-4 mr-3" />
                  {item.name}
                </Button>
              );
            })}
          </nav>

          {/* Sidebar Footer - User Info */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
            <div className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-sm">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate text-gray-900 dark:text-gray-100">
                  {userName}
                </div>
                <div className="text-xs text-muted-foreground capitalize truncate">
                  {role}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content - Scrollable */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 lg:p-8">
            {/* Date Display */}
            <div className="mb-6 flex items-center justify-between">
              <DateDisplay variant="full" showIcon={true} />
            </div>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Search Dialog */}
      <MobileSearchDialog 
        role={role}
        open={mobileSearchOpen}
        onOpenChange={setMobileSearchOpen}
        onResultClick={(result) => {
          toast.success(`Opening ${result.type}: ${result.title}`);
          console.log('Search result clicked:', result);
          const typeToView: Record<string, string> = {
            patient: 'patients',
            appointment: 'appointments',
            doctor: 'doctors',
            nurse: 'nurses',
            pharmacy: 'pharmacy',
            lab: 'laboratory',
            billing: 'billing',
            emr: 'emr',
          };
          const targetView = typeToView[result.type];
          if (targetView && navigation.find(n => n.path === targetView)) {
            onViewChange(targetView);
          }
        }}
      />
    </div>
  );
}