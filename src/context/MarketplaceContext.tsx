import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BUSINESS_PROFILE,
  INITIAL_CAMPAIGNS,
  INITIAL_CREATORS,
  INITIAL_DIRECTORY_USERS,
  INITIAL_REQUESTS,
  INITIAL_VERIFICATION_QUEUE,
} from '../data/initialData';
import {
  AdminTab,
  AuditLogEntry,
  BusinessProfile,
  BusinessTab,
  Campaign,
  CampaignStatus,
  CollaborationModel,
  CollaborationRequest,
  CreatorProfile,
  DirectoryUser,
  InfluencerTab,
  SocialAccount,
  ToastMessage,
  UserRole,
  VerificationQueueItem,
} from '../types/marketplace';

interface MarketplaceState {
  isAuthenticated: boolean;
  currentRole: UserRole;
  businessTab: BusinessTab;
  influencerTab: InfluencerTab;
  adminTab: AdminTab;
  businessProfile: BusinessProfile;
  creators: CreatorProfile[];
  campaigns: Campaign[];
  requests: CollaborationRequest[];
  verificationQueue: VerificationQueueItem[];
  directoryUsers: DirectoryUser[];
  auditLogs: AuditLogEntry[];
  lastStatsSyncLabel: string;
}

const STORAGE_KEY = 'influencebridge_state_v1';

function getInitialState(): MarketplaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as MarketplaceState;
    }
  } catch {
    // ignore storage errors
  }
  return {
    isAuthenticated: false,
    currentRole: 'business',
    businessTab: 'overview',
    influencerTab: 'overview',
    adminTab: 'queue',
    businessProfile: INITIAL_BUSINESS_PROFILE,
    creators: INITIAL_CREATORS,
    campaigns: INITIAL_CAMPAIGNS,
    requests: INITIAL_REQUESTS,
    verificationQueue: INITIAL_VERIFICATION_QUEUE,
    directoryUsers: INITIAL_DIRECTORY_USERS,
    auditLogs: INITIAL_AUDIT_LOGS,
    lastStatsSyncLabel: 'Synced today · 09:40 IST',
  };
}

interface MarketplaceContextValue extends MarketplaceState {
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  openAuthPortal: (role?: UserRole, mode?: 'login' | 'signup') => void;
  openLandingPage: () => void;
  unauthView: 'landing' | 'auth';
  authInitialRole: UserRole;
  authInitialMode: 'login' | 'signup';
  signIn: (role: UserRole, email?: string, fullName?: string, isSignUp?: boolean) => void;
  signOut: () => void;
  setBusinessTab: (tab: BusinessTab) => void;
  setInfluencerTab: (tab: InfluencerTab) => void;
  setAdminTab: (tab: AdminTab) => void;
  createCampaign: (payload: {
    title: string;
    model: CollaborationModel;
    budgetDisplay: string;
    deliverables: string;
    platformLine?: string;
    niche?: string;
    creatorsTarget?: number;
    status?: CampaignStatus;
    briefNotes?: string;
  }) => Campaign;
  updateCampaignStatus: (campaignId: string, status: CampaignStatus) => void;
  updateCampaign: (campaignId: string, updates: Partial<Campaign>) => void;
  sendCollaborationRequest: (payload: {
    creator: CreatorProfile;
    campaignTitle: string;
    campaignId: string;
    offerModel: CollaborationModel;
    offerDisplay: string;
    deliverablesSummary: string;
  }) => void;
  withdrawRequest: (requestId: string) => void;
  resendRequest: (requestId: string, updatedOffer?: string) => void;
  respondToRequest: (requestId: string, outcome: 'Accepted' | 'Declined', note?: string) => void;
  submitDeliverable: (requestId: string, url: string) => void;
  updateBusinessProfile: (updates: Partial<BusinessProfile>) => void;
  updateCreatorProfile: (creatorId: string, updates: Partial<CreatorProfile>) => void;
  updateSocialAccount: (creatorId: string, accountId: string, updates: Partial<SocialAccount>) => void;
  refreshCreatorStats: (creatorId: string) => void;
  verifyQueueItem: (itemId: string, outcome: 'Verified' | 'Rejected', reason?: string) => void;
  toggleDirectoryUserStatus: (userId: string) => void;
  moderateCampaign: (campaignId: string, moderationStatus: 'Verified' | 'Flagged') => void;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MarketplaceState>(getInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [unauthView, setUnauthView] = useState<'landing' | 'auth'>(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/login') {
      return 'auth';
    }
    return 'landing';
  });
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>('business');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname === '/login') {
        setUnauthView('auth');
      } else {
        setUnauthView('landing');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openAuthPortal = (role: UserRole = 'business', mode: 'login' | 'signup' = 'login') => {
    setAuthInitialRole(role);
    setAuthInitialMode(mode);
    setUnauthView('auth');
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      try {
        window.history.pushState({}, '', '/login');
      } catch {
        // ignore history errors in sandboxed frames
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLandingPage = () => {
    setUnauthView('landing');
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      try {
        window.history.pushState({}, '', '/');
      } catch {
        // ignore history errors in sandboxed frames
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (
    title: string,
    description?: string,
    variant: ToastMessage['variant'] = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const appendLog = (
    prev: MarketplaceState,
    actor: string,
    action: string,
    target: string,
    category: AuditLogEntry['category']
  ): AuditLogEntry[] => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: `Today · ${hh}:${mm} IST`,
      actor,
      action,
      target,
      category,
    };
    return [entry, ...prev.auditLogs].slice(0, 20);
  };

  const signIn = (role: UserRole, email?: string, fullName?: string, isSignUp?: boolean) => {
    setState((prev) => {
      let nextBiz = prev.businessProfile;
      let nextCreators = prev.creators;
      let nextQueue = prev.verificationQueue;
      let nextDirectory = prev.directoryUsers;

      if (isSignUp && fullName && fullName.trim()) {
        if (role === 'business') {
          nextBiz = {
            ...prev.businessProfile,
            brandName: fullName.trim(),
            contactEmail: email || prev.businessProfile.contactEmail,
            verified: false,
          };
          nextQueue = [
            {
              id: `vq-${Date.now()}`,
              applicantName: fullName.trim(),
              role: 'Business',
              subtitle: 'New Registration · India SMB',
              proofOrHandle: email || 'Pending GSTIN upload',
              submittedAtLabel: 'Just now',
              status: 'Pending',
              notes: 'Self-registered business workspace awaiting admin verification.',
            },
            ...prev.verificationQueue,
          ];
          nextDirectory = [
            {
              id: `du-${Date.now()}`,
              name: fullName.trim(),
              displaySub: email || 'business@company.in',
              role: 'Business',
              city: 'Bengaluru',
              email: email || 'business@company.in',
              verified: false,
              status: 'Pending',
            },
            ...prev.directoryUsers,
          ];
        } else if (role === 'influencer') {
          const handle = '@' + fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);
          nextCreators = prev.creators.map((c, idx) =>
            idx === 0 ? { ...c, name: fullName.trim(), handle } : c
          );
          nextQueue = [
            {
              id: `vq-${Date.now()}`,
              applicantName: fullName.trim(),
              role: 'Influencer',
              subtitle: 'New Creator · Pending Review',
              proofOrHandle: `${handle} · IG`,
              submittedAtLabel: 'Just now',
              status: 'Pending',
              notes: 'New creator account awaiting social handle verification.',
            },
            ...prev.verificationQueue,
          ];
        }
      }

      return {
        ...prev,
        isAuthenticated: true,
        currentRole: role,
        businessTab: 'overview',
        influencerTab: 'overview',
        adminTab: 'queue',
        businessProfile: nextBiz,
        creators: nextCreators,
        verificationQueue: nextQueue,
        directoryUsers: nextDirectory,
      };
    });

    const roleTitle =
      role === 'business'
        ? 'Business workspace ready'
        : role === 'influencer'
        ? 'Creator workspace ready'
        : 'Admin console ready';
    pushToast(roleTitle, isSignUp ? 'Account registered and workspace initialized.' : 'Signed in successfully.', 'success');
  };

  const signOut = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    openLandingPage();
    pushToast('Signed out', 'Returned to InfluenceBridge home.', 'info');
  };

  const setBusinessTab = (businessTab: BusinessTab) =>
    setState((prev) => ({ ...prev, businessTab }));

  const setInfluencerTab = (influencerTab: InfluencerTab) =>
    setState((prev) => ({ ...prev, influencerTab }));

  const setAdminTab = (adminTab: AdminTab) =>
    setState((prev) => ({ ...prev, adminTab }));

  const createCampaign: MarketplaceContextValue['createCampaign'] = (payload) => {
    const numMatch = payload.budgetDisplay.replace(/,/g, '').match(/\d+/);
    const budgetNumeric = numMatch ? parseInt(numMatch[0], 10) : 20000;
    const formattedBudget = payload.budgetDisplay.includes('₹')
      ? payload.budgetDisplay
      : `₹${budgetNumeric.toLocaleString('en-IN')}`;

    const newCampaign: Campaign = {
      id: `cmp-${Date.now()}`,
      businessId: state.businessProfile.id,
      businessName: state.businessProfile.brandName,
      title: payload.title.trim(),
      platformLine: payload.platformLine || 'Instagram · Active brief',
      niche: payload.niche || 'Skincare',
      model: payload.model,
      deliverables: payload.deliverables || `1 Reel + 2 Stories (0/${payload.creatorsTarget || 5} creators)`,
      creatorsJoined: 0,
      creatorsTarget: payload.creatorsTarget || 5,
      budgetDisplay: formattedBudget,
      budgetNumeric,
      status: payload.status || 'Recruiting',
      moderationStatus: 'Verified',
      briefNotes: payload.briefNotes || 'Standard InfluenceBridge collaboration brief.',
    };

    setState((prev) => ({
      ...prev,
      campaigns: [newCampaign, ...prev.campaigns],
      auditLogs: appendLog(
        prev,
        prev.businessProfile.brandName,
        `Published ${newCampaign.model} campaign`,
        newCampaign.title,
        'Campaign'
      ),
    }));
    pushToast('Campaign published', `${newCampaign.title} is now live in your campaigns table.`, 'success');
    return newCampaign;
  };

  const updateCampaignStatus = (campaignId: string, status: CampaignStatus) => {
    setState((prev) => {
      const target = prev.campaigns.find((c) => c.id === campaignId);
      return {
        ...prev,
        campaigns: prev.campaigns.map((c) => (c.id === campaignId ? { ...c, status } : c)),
        auditLogs: target
          ? appendLog(prev, prev.businessProfile.brandName, `Changed status to ${status}`, target.title, 'Campaign')
          : prev.auditLogs,
      };
    });
    pushToast('Campaign updated', `Campaign status set to ${status}.`, 'success');
  };

  const updateCampaign = (campaignId: string, updates: Partial<Campaign>) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => (c.id === campaignId ? { ...c, ...updates } : c)),
    }));
    pushToast('Campaign saved', 'Brief details have been updated.', 'success');
  };

  const sendCollaborationRequest: MarketplaceContextValue['sendCollaborationRequest'] = ({
    creator,
    campaignTitle,
    campaignId,
    offerModel,
    offerDisplay,
    deliverablesSummary,
  }) => {
    const numMatch = offerDisplay.replace(/,/g, '').match(/\d+/);
    const offerNumeric = numMatch ? parseInt(numMatch[0], 10) : creator.rateNumeric;
    const formattedOffer = offerDisplay.includes('Paid') || offerDisplay.includes('Barter')
      ? offerDisplay
      : `${offerModel} · ${offerDisplay.includes('₹') ? offerDisplay : `₹${offerNumeric.toLocaleString('en-IN')}`}`;

    const newReq: CollaborationRequest = {
      id: `req-${Date.now()}`,
      campaignId,
      campaignTitle,
      businessId: state.businessProfile.id,
      businessName: state.businessProfile.brandName,
      businessCity: state.businessProfile.cityState.split(',')[0] || 'Bengaluru',
      creatorId: creator.id,
      creatorName: creator.name,
      creatorHandle: creator.handle,
      creatorFollowers: creator.followersDisplay,
      creatorAvatar: creator.avatarUrl,
      offerModel,
      offerDisplay: formattedOffer,
      offerNumeric,
      deliverablesSummary: deliverablesSummary || `Deliverables for ${campaignTitle}`,
      status: 'Pending',
      receivedAtLabel: 'Sent just now',
      deliverableStatus: 'Not Submitted',
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      auditLogs: appendLog(
        prev,
        prev.businessProfile.brandName,
        `Sent ${offerModel} invite`,
        `${creator.name} (${campaignTitle})`,
        'Collaboration'
      ),
    }));
    pushToast('Collaboration request sent', `Invited ${creator.name} to ${campaignTitle}.`, 'success');
  };

  const withdrawRequest = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => (r.id === requestId ? { ...r, status: 'Withdrawn' } : r)),
    }));
    pushToast('Request withdrawn', 'The pending invitation has been withdrawn.', 'info');
  };

  const resendRequest = (requestId: string, updatedOffer?: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Pending',
              receivedAtLabel: 'Resent just now',
              offerDisplay: updatedOffer ? `${r.offerModel} · ${updatedOffer}` : r.offerDisplay,
            }
          : r
      ),
    }));
    pushToast('Offer resent', 'Invitation moved back to Pending status.', 'success');
  };

  const respondToRequest = (requestId: string, outcome: 'Accepted' | 'Declined', note?: string) => {
    setState((prev) => {
      const target = prev.requests.find((r) => r.id === requestId);
      const nextCampaigns =
        outcome === 'Accepted' && target
          ? prev.campaigns.map((c) =>
              c.id === target.campaignId
                ? { ...c, creatorsJoined: Math.min(c.creatorsTarget, c.creatorsJoined + 1) }
                : c
            )
          : prev.campaigns;

      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: outcome,
                receivedAtLabel: outcome === 'Accepted' ? 'Accepted just now' : 'Declined just now',
                note: note || r.note,
              }
            : r
        ),
        campaigns: nextCampaigns,
        auditLogs: target
          ? appendLog(
              prev,
              target.creatorName,
              `${outcome} collaboration offer`,
              `${target.campaignTitle} (${target.businessName})`,
              'Collaboration'
            )
          : prev.auditLogs,
      };
    });
    pushToast(
      outcome === 'Accepted' ? 'Offer accepted' : 'Offer declined',
      outcome === 'Accepted'
        ? 'Campaign added to your Active campaigns & deliverables list.'
        : 'Brand has been notified of your decision.',
      outcome === 'Accepted' ? 'success' : 'info'
    );
  };

  const submitDeliverable = (requestId: string, url: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? { ...r, deliverableUrl: url, deliverableStatus: 'Submitted' }
          : r
      ),
    }));
    pushToast('Deliverable link submitted', 'The brand can now review your published content.', 'success');
  };

  const updateBusinessProfile = (updates: Partial<BusinessProfile>) => {
    setState((prev) => ({
      ...prev,
      businessProfile: { ...prev.businessProfile, ...updates },
      auditLogs: appendLog(
        prev,
        updates.brandName || prev.businessProfile.brandName,
        'Updated brand profile',
        updates.gstinOrUdyam || prev.businessProfile.gstinOrUdyam,
        'Account'
      ),
    }));
    pushToast('Profile changes saved', 'Your brand details are updated across InfluenceBridge.', 'success');
  };

  const updateCreatorProfile = (creatorId: string, updates: Partial<CreatorProfile>) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((c) => (c.id === creatorId ? { ...c, ...updates } : c)),
    }));
    pushToast('Creator profile updated', 'Your rate card and bio are now live for brands.', 'success');
  };

  const updateSocialAccount = (
    creatorId: string,
    accountId: string,
    updates: Partial<SocialAccount>
  ) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((c) =>
        c.id === creatorId
          ? {
              ...c,
              socialAccounts: c.socialAccounts.map((sa) =>
                sa.id === accountId ? { ...sa, ...updates } : sa
              ),
            }
          : c
      ),
    }));
    pushToast('Social metrics updated', 'Your connected channel stats have been saved.', 'success');
  };

  const refreshCreatorStats = (creatorId: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const label = `Synced just now · ${hh}:${mm} IST`;
    setState((prev) => ({
      ...prev,
      lastStatsSyncLabel: label,
      creators: prev.creators.map((c) =>
        c.id === creatorId
          ? {
              ...c,
              socialAccounts: c.socialAccounts.map((sa) => ({
                ...sa,
                lastSyncedLabel: label,
              })),
            }
          : c
      ),
    }));
    pushToast('Social stats refreshed', 'Latest follower and engagement snapshots fetched.', 'success');
  };

  const verifyQueueItem = (
    itemId: string,
    outcome: 'Verified' | 'Rejected',
    reason?: string
  ) => {
    setState((prev) => {
      const target = prev.verificationQueue.find((v) => v.id === itemId);
      const nextQueue = prev.verificationQueue.map((v) =>
        v.id === itemId
          ? { ...v, status: outcome, notes: reason ? `${v.notes} — Admin note: ${reason}` : v.notes }
          : v
      );

      // Reflect verified creator/business in directory and creator pool
      let nextCreators = prev.creators;
      let nextDirectory = prev.directoryUsers;

      if (target && outcome === 'Verified') {
        nextCreators = prev.creators.map((c) =>
          c.name === target.applicantName ? { ...c, verified: true } : c
        );
        const alreadyInDir = prev.directoryUsers.some((u) => u.name.includes(target.applicantName));
        if (!alreadyInDir) {
          nextDirectory = [
            {
              id: `du-${Date.now()}`,
              name: target.applicantName,
              displaySub: target.proofOrHandle,
              role: target.role,
              city: target.subtitle.split('·')[0].trim(),
              email: `${target.applicantName.toLowerCase().replace(/[^a-z0-9]/g, '')}@influencebridge.in`,
              verified: true,
              status: 'Active',
            },
            ...prev.directoryUsers,
          ];
        } else {
          nextDirectory = prev.directoryUsers.map((u) =>
            u.name.includes(target.applicantName) ? { ...u, verified: true, status: 'Active' } : u
          );
        }
      }

      return {
        ...prev,
        verificationQueue: nextQueue,
        creators: nextCreators,
        directoryUsers: nextDirectory,
        auditLogs: target
          ? appendLog(
              prev,
              'Raghavendra Rao (Admin)',
              `${outcome} ${target.role.toLowerCase()} account`,
              target.applicantName,
              'Verification'
            )
          : prev.auditLogs,
      };
    });
    pushToast(
      outcome === 'Verified' ? 'Account verified' : 'Application rejected',
      outcome === 'Verified'
        ? 'Verified badge granted and account activated in directory.'
        : 'Applicant notified of verification rejection.',
      outcome === 'Verified' ? 'success' : 'warning'
    );
  };

  const toggleDirectoryUserStatus = (userId: string) => {
    setState((prev) => {
      const target = prev.directoryUsers.find((u) => u.id === userId);
      const nextStatus = target?.status === 'Suspended' ? 'Active' : 'Suspended';
      return {
        ...prev,
        directoryUsers: prev.directoryUsers.map((u) =>
          u.id === userId ? { ...u, status: nextStatus } : u
        ),
        auditLogs: target
          ? appendLog(
              prev,
              'Raghavendra Rao (Admin)',
              `${nextStatus === 'Suspended' ? 'Suspended' : 'Reactivated'} user`,
              target.name,
              'Account'
            )
          : prev.auditLogs,
      };
    });
    pushToast('User status updated', 'Directory access state updated.', 'info');
  };

  const moderateCampaign = (campaignId: string, moderationStatus: 'Verified' | 'Flagged') => {
    setState((prev) => {
      const target = prev.campaigns.find((c) => c.id === campaignId);
      return {
        ...prev,
        campaigns: prev.campaigns.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                moderationStatus,
                status: moderationStatus === 'Flagged' ? 'Paused' : c.status === 'Paused' ? 'Live' : c.status,
              }
            : c
        ),
        auditLogs: target
          ? appendLog(
              prev,
              'Raghavendra Rao (Admin)',
              moderationStatus === 'Verified' ? 'Verified campaign' : 'Flagged & paused campaign',
              target.title,
              'Campaign'
            )
          : prev.auditLogs,
      };
    });
    pushToast(
      moderationStatus === 'Verified' ? 'Campaign approved' : 'Campaign flagged',
      moderationStatus === 'Verified'
        ? 'Campaign marked as verified for creator discovery.'
        : 'Campaign paused pending brand clarification.',
      moderationStatus === 'Verified' ? 'success' : 'warning'
    );
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      isAuthenticated: true,
      currentRole: state.currentRole,
      businessTab: 'overview',
      influencerTab: 'overview',
      adminTab: 'queue',
      businessProfile: INITIAL_BUSINESS_PROFILE,
      creators: INITIAL_CREATORS,
      campaigns: INITIAL_CAMPAIGNS,
      requests: INITIAL_REQUESTS,
      verificationQueue: INITIAL_VERIFICATION_QUEUE,
      directoryUsers: INITIAL_DIRECTORY_USERS,
      auditLogs: INITIAL_AUDIT_LOGS,
      lastStatsSyncLabel: 'Synced today · 09:40 IST',
    });
    pushToast('Workspace reset', 'Demo marketplace data restored to initial state.', 'info');
  };

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      ...state,
      toasts,
      unauthView,
      authInitialRole,
      authInitialMode,
      openAuthPortal,
      openLandingPage,
      dismissToast,
      pushToast,
      signIn,
      signOut,
      setBusinessTab,
      setInfluencerTab,
      setAdminTab,
      createCampaign,
      updateCampaignStatus,
      updateCampaign,
      sendCollaborationRequest,
      withdrawRequest,
      resendRequest,
      respondToRequest,
      submitDeliverable,
      updateBusinessProfile,
      updateCreatorProfile,
      updateSocialAccount,
      refreshCreatorStats,
      verifyQueueItem,
      toggleDirectoryUserStatus,
      moderateCampaign,
      resetDemoData,
    }),
    [state, toasts, unauthView, authInitialRole, authInitialMode]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
};

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
