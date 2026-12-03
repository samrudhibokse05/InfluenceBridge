import React from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { ToastRegion } from './components/common/ToastRegion';
import { LoginPortalPage } from './pages/LoginPortalPage';
import { LandingPage } from './pages/LandingPage';
import { BusinessWorkspace } from './pages/business/BusinessWorkspace';
import { InfluencerWorkspace } from './pages/influencer/InfluencerWorkspace';
import { AdminConsolePage } from './pages/admin/AdminConsolePage';

const AppRouter: React.FC = () => {
  const { isAuthenticated, currentRole, unauthView } = useMarketplace();

  if (!isAuthenticated) {
    return unauthView === 'auth' ? <LoginPortalPage /> : <LandingPage />;
  }

  if (currentRole === 'business') {
    return <BusinessWorkspace />;
  }

  if (currentRole === 'influencer') {
    return <InfluencerWorkspace />;
  }

  return <AdminConsolePage />;
};

export default function App() {
  return (
    <MarketplaceProvider>
      <AppRouter />
      <ToastRegion />
    </MarketplaceProvider>
  );
}
