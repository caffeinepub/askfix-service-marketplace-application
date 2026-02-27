import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin } from './hooks/useQueries';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import UserProfileSetup from './components/UserProfileSetup';
import BookingsPage from './pages/BookingsPage';
import ProviderPortalPage from './pages/ProviderPortalPage';
import AdminPortalPage from './pages/AdminPortalPage';
import ServiceCategoryPage from './pages/ServiceCategoryPage';
import DownloadsPage from './pages/DownloadsPage';
import InstallPrompt from './components/InstallPrompt';
import AppSelector from './components/AppSelector';
import { useState, useEffect } from 'react';

export type View = 'home' | 'bookings' | 'provider' | 'admin' | 'category' | 'downloads';

export interface CategoryView {
  view: 'category';
  category: string;
}

export type AppView = View | CategoryView;

export type AppMode = 'customer' | 'technician' | 'admin' | null;

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [appMode, setAppMode] = useState<AppMode>(null);

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Detect app mode from URL parameters or localStorage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('mode') as AppMode;
    const storedMode = localStorage.getItem('askfix-app-mode') as AppMode;

    if (urlMode && ['customer', 'technician', 'admin'].includes(urlMode)) {
      setAppMode(urlMode);
      localStorage.setItem('askfix-app-mode', urlMode);
    } else if (storedMode) {
      setAppMode(storedMode);
    }
  }, []);

  // Set default view based on app mode
  useEffect(() => {
    if (appMode === 'technician') {
      setCurrentView('provider');
    } else if (appMode === 'admin') {
      setCurrentView('admin');
    } else if (appMode === 'customer') {
      setCurrentView('home');
    }
  }, [appMode]);

  // Apply app mode theme class to document
  useEffect(() => {
    if (appMode) {
      document.documentElement.setAttribute('data-app-mode', appMode);
    } else {
      document.documentElement.removeAttribute('data-app-mode');
    }
  }, [appMode]);

  if (isInitializing) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading AskFix...</p>
          </div>
        </div>
        <Toaster />
      </ThemeProvider>
    );
  }

  // Show app selector if no mode is selected
  if (!appMode) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AppSelector onSelectMode={setAppMode} />
        <Toaster />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="flex min-h-screen flex-col">
        <Header currentView={currentView} onNavigate={setCurrentView} appMode={appMode} />
        <main className="flex-1">
          {showProfileSetup ? (
            <UserProfileSetup />
          ) : (
            <>
              {currentView === 'home' && <HomePage onNavigate={setCurrentView} appMode={appMode} />}
              {currentView === 'bookings' && <BookingsPage />}
              {currentView === 'provider' && <ProviderPortalPage />}
              {currentView === 'admin' && <AdminPortalPage />}
              {currentView === 'downloads' && <DownloadsPage />}
              {typeof currentView === 'object' && currentView.view === 'category' && (
                <ServiceCategoryPage category={currentView.category} onNavigate={setCurrentView} />
              )}
            </>
          )}
        </main>
        <Footer appMode={appMode} />
        <InstallPrompt appMode={appMode} />
      </div>
      <Toaster />
    </ThemeProvider>
  );
}
