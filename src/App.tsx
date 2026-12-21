import { ErrorBoundary } from './components/ErrorBoundary';
import { SiakadProvider, useSiakad } from './context/SiakadContext';
import { LandingPage } from './components/LandingPage';
import { FiturPage, PengumumanPage, DosenPage } from './components/PublicPages';
import { AuthPage } from './components/AuthPage';
import { PmbPortal } from './components/PmbPortal';
import { PortalShell } from './components/PortalShell';

function AppRouter() {
  const { view, isLoggedIn } = useSiakad();

  if (view === 'login') return <AuthPage />;
  if (view === 'fitur') return <FiturPage />;
  if (view === 'pengumuman') return <PengumumanPage />;
  if (view === 'dosen') return <DosenPage />;
  if (view === 'pmb') return <PmbPortal />;
  if (view === 'dashboard') {
    if (!isLoggedIn) return <AuthPage />;
    return <PortalShell />;
  }
  return <LandingPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiakadProvider>
        <AppRouter />
      </SiakadProvider>
    </ErrorBoundary>
  );
}
