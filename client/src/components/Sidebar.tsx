import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bot,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Save,
  ScrollText,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Chat', href: '/chat', icon: MessageSquare },
  { label: 'Eligible Schemes', href: '/schemes', icon: ScrollText },
  { label: 'Saved Schemes', href: '/saved-schemes', icon: Save },
  { label: 'Reports', href: '/reports', icon: FileText },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast({ type: 'success', title: 'Logged out', description: 'Your session has ended.' });
    navigate('/');
  }

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden border-r border-white/10 bg-slate-950/70 p-4 backdrop-blur-xl transition-all lg:block',
        collapsed ? 'w-24' : 'w-72',
      )}
    >
      <div className="flex h-full flex-col">
        <div className="mb-8 flex items-center justify-between gap-3">
          <NavLink to="/dashboard" className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#FF9933] to-[#FF6B00]">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            {!collapsed ? <span className="font-semibold text-white">AWAAZ AI</span> : null}
          </NavLink>
          <Button variant="ghost" size="icon" onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'flex h-12 items-center gap-3 rounded-2xl px-4 text-sm text-muted-foreground transition hover:bg-white/10 hover:text-white',
                  isActive && 'bg-white/10 text-white shadow-lg shadow-black/10',
                  collapsed && 'justify-center px-0',
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed ? item.label : null}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          {!collapsed ? (
            <div className="rounded-[20px] border border-orange-300/20 bg-orange-400/10 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-orange-100">
                <Bot className="h-4 w-4" />
                Eligibility Engine
              </div>
              <p className="text-xs leading-5 text-orange-100/70">Ready to map profile signals to schemes.</p>
            </div>
          ) : null}
          <Button variant="secondary" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            {!collapsed ? 'Logout' : null}
          </Button>
        </div>
      </div>
    </aside>
  );
}
