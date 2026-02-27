import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Home, Calendar, Wrench, Shield, Menu, X, Download } from 'lucide-react';
import { useState } from 'react';
import type { AppView, AppMode } from '../App';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  appMode: AppMode;
}

export default function Header({ currentView, onNavigate, appMode }: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';
  const authText = loginStatus === 'logging-in' ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const getAppIcon = () => {
    if (appMode === 'customer') return '/assets/generated/customer-app-icon.dim_200x200.png';
    if (appMode === 'technician') return '/assets/generated/technician-app-icon.dim_200x200.png';
    if (appMode === 'admin') return '/assets/generated/admin-app-icon.dim_200x200.png';
    return '/assets/generated/askfix-logo-transparent.dim_200x200.png';
  };

  const getAppName = () => {
    if (appMode === 'customer') return 'AskFix Customer';
    if (appMode === 'technician') return 'AskFix Technician';
    if (appMode === 'admin') return 'AskFix Admin';
    return 'AskFix';
  };

  const navItems = [
    { label: 'Home', icon: Home, view: 'home' as const, showFor: ['customer', 'technician', 'admin'] },
    { label: 'Bookings', icon: Calendar, view: 'bookings' as const, showFor: ['customer'] },
    { label: 'Provider Portal', icon: Wrench, view: 'provider' as const, showFor: ['technician'] },
    { label: 'Admin Portal', icon: Shield, view: 'admin' as const, showFor: ['admin'] },
    { label: 'Downloads', icon: Download, view: 'downloads' as const, showFor: ['customer', 'technician', 'admin'] },
  ];

  const visibleNavItems = navItems.filter((item) => item.showFor.includes(appMode || ''));

  const handleSwitchApp = () => {
    localStorage.removeItem('askfix-app-mode');
    window.location.href = window.location.origin;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <img src={getAppIcon()} alt={getAppName()} className="h-10 w-10 rounded-lg" />
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-tight">{getAppName()}</span>
              <span className="text-xs text-muted-foreground">Service Marketplace</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.view;
              return (
                <Button
                  key={item.view}
                  variant={isActive ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {
                    onNavigate(item.view);
                    setMobileMenuOpen(false);
                  }}
                  className="gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
          </nav>

          {/* Auth and Mobile Menu */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleAuth}
              disabled={disabled}
              variant={isAuthenticated ? 'outline' : 'default'}
              size="sm"
              className="hidden sm:flex"
            >
              {authText}
            </Button>
            <Button variant="outline" size="sm" onClick={handleSwitchApp} className="hidden sm:flex">
              Switch App
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4 space-y-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.view;
              return (
                <Button
                  key={item.view}
                  variant={isActive ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {
                    onNavigate(item.view);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
            <div className="pt-2 border-t space-y-2">
              <Button onClick={handleAuth} disabled={disabled} variant="outline" size="sm" className="w-full">
                {authText}
              </Button>
              <Button variant="outline" size="sm" onClick={handleSwitchApp} className="w-full">
                Switch App
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
