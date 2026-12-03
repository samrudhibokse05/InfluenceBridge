import React from 'react';
import {
  LayoutDashboard,
  Megaphone,
  Send,
  Store,
  UserSearch,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { BusinessTab } from '../../types/marketplace';
import { SidebarShell, SidebarNavItem } from '../../components/common/SidebarShell';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BusinessOverviewView } from './BusinessOverviewView';
import { InfluencerDiscoveryView } from './InfluencerDiscoveryView';
import { CampaignsManagementView } from './CampaignsManagementView';
import { BusinessRequestsView } from './BusinessRequestsView';
import { BusinessProfileView } from './BusinessProfileView';

const PAGE_TITLES: Record<BusinessTab, string> = {
  overview: 'Business overview',
  discovery: 'Discover creators',
  campaigns: 'Campaigns',
  requests: 'Collaboration requests',
  profile: 'Brand profile',
};

export const BusinessWorkspace: React.FC = () => {
  const {
    businessTab,
    setBusinessTab,
    businessProfile,
    requests,
    signOut,
  } = useMarketplace();

  const pendingCount = requests.filter(
    (r) =>
      (r.businessId === businessProfile.id || r.businessName === businessProfile.brandName) &&
      r.status === 'Pending'
  ).length;

  const navItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'discovery',
      label: 'Discover creators',
      icon: <UserSearch className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'campaigns',
      label: 'Campaigns',
      icon: <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'requests',
      label: 'Requests',
      icon: <Send className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badgeCount: pendingCount,
    },
    {
      id: 'profile',
      label: 'Brand profile',
      icon: <Store className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const headerActions =
    businessTab === 'profile' ? (
      <StatusBadge
        label={businessProfile.verified ? 'Verified' : 'Pending Review'}
        showIcon
      />
    ) : null;

  return (
    <SidebarShell
      navItems={navItems}
      activeId={businessTab}
      onSelectNav={(id) => setBusinessTab(id as BusinessTab)}
      navAriaLabel="Business navigation"
      pageTitle={PAGE_TITLES[businessTab]}
      headerActions={headerActions}
      userTitle={businessProfile.brandName}
      userSubtitle={`${businessProfile.cityState.split(',')[0]} · ${
        businessProfile.verified ? 'Verified SMB' : 'Pending KYC'
      }`}
      onSignOut={signOut}
      maxWidthClass={businessTab === 'profile' ? 'max-w-4xl' : 'max-w-7xl'}
    >
      {businessTab === 'overview' && <BusinessOverviewView />}
      {businessTab === 'discovery' && <InfluencerDiscoveryView />}
      {businessTab === 'campaigns' && <CampaignsManagementView />}
      {businessTab === 'requests' && <BusinessRequestsView />}
      {businessTab === 'profile' && <BusinessProfileView />}
    </SidebarShell>
  );
};
