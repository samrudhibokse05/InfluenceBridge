import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Pencil,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { InfluencerTab } from '../../types/marketplace';
import { SidebarShell, SidebarNavItem } from '../../components/common/SidebarShell';
import { StatusBadge } from '../../components/common/StatusBadge';
import { InfluencerOverviewView } from './InfluencerOverviewView';
import { InfluencerProfileView } from './InfluencerProfileView';

const PAGE_TITLES: Record<InfluencerTab, string> = {
  overview: 'Creator workspace',
  requests: 'Collaboration requests',
  profile: 'Profile & social stats',
  deliverables: 'Active campaigns',
};

export const InfluencerWorkspace: React.FC = () => {
  const {
    influencerTab,
    setInfluencerTab,
    creators,
    requests,
    signOut,
  } = useMarketplace();

  const creator = creators[0];
  const pendingCount = requests.filter(
    (r) => r.creatorId === creator.id && r.status === 'Pending'
  ).length;

  const navItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'requests',
      label: 'Collaboration requests',
      icon: <Inbox className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badgeCount: pendingCount,
    },
    {
      id: 'profile',
      label: 'Profile & social stats',
      icon: <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'deliverables',
      label: 'Active campaigns',
      icon: <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-2">
      {creator.verified && (
        <span className="hidden sm:inline-flex">
          <StatusBadge label="Verified" showIcon />
        </span>
      )}
      {influencerTab !== 'profile' && (
        <button
          type="button"
          onClick={() => setInfluencerTab('profile')}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-label text-label-lg">Update rates</span>
        </button>
      )}
    </div>
  );

  return (
    <SidebarShell
      navItems={navItems}
      activeId={influencerTab}
      onSelectNav={(id) => setInfluencerTab(id as InfluencerTab)}
      navAriaLabel="Creator navigation"
      pageTitle={PAGE_TITLES[influencerTab]}
      headerActions={headerActions}
      userTitle={creator.name}
      userSubtitle={`${creator.handle} · ${creator.city}`}
      userAvatar={creator.avatarUrl}
      onSignOut={signOut}
      maxWidthClass={influencerTab === 'profile' ? 'max-w-5xl' : 'max-w-7xl'}
    >
      {influencerTab === 'overview' && <InfluencerOverviewView focusSection="all" />}
      {influencerTab === 'requests' && <InfluencerOverviewView focusSection="requests" />}
      {influencerTab === 'deliverables' && <InfluencerOverviewView focusSection="deliverables" />}
      {influencerTab === 'profile' && <InfluencerProfileView />}
    </SidebarShell>
  );
};
