export type UserRole = 'business' | 'influencer' | 'admin';

export type BusinessTab =
  | 'overview'
  | 'discovery'
  | 'campaigns'
  | 'requests'
  | 'profile';

export type InfluencerTab =
  | 'overview'
  | 'requests'
  | 'profile'
  | 'deliverables';

export type AdminTab =
  | 'queue'
  | 'users'
  | 'campaigns'
  | 'analytics';

export type CollaborationModel = 'Paid' | 'Barter' | 'Paid + Barter';

export type CampaignStatus = 'Live' | 'Recruiting' | 'Draft' | 'Completed' | 'Paused';

export type RequestStatus = 'Pending' | 'Accepted' | 'Declined' | 'Withdrawn';

export type VerificationStatus = 'Verified' | 'Pending' | 'Rejected';

export type AccountStatus = 'Active' | 'Suspended' | 'Pending';

export interface SocialAccount {
  id: string;
  platform: 'Instagram' | 'YouTube';
  handle: string;
  accountName: string;
  followersCount: number;
  followersDisplay: string;
  avgViewsDisplay: string;
  engagementRate: number;
  connected: boolean;
  lastSyncedLabel: string;
}

export interface CreatorProfile {
  id: string;
  name: string;
  handle: string;
  city: string;
  niche: 'Fashion' | 'Skincare' | 'Tech' | 'Fitness' | 'Home Decor' | 'Auto & EV';
  bio: string;
  avatarUrl: string;
  verified: boolean;
  collabPreference: 'Paid + Barter' | 'Paid only' | 'Barter only' | 'Barter + Paid';
  primaryPlatform: 'Instagram' | 'YouTube';
  followersCount: number;
  followersDisplay: string;
  engagementRate: number;
  rateNumeric: number;
  rateLabel: string;
  rateTypeLabel: 'Reel rate' | 'Video rate';
  languages: string;
  socialAccounts: SocialAccount[];
  audienceCities: string[];
  recentWork: string[];
}

export interface BusinessProfile {
  id: string;
  brandName: string;
  category: string;
  cityState: string;
  gstinOrUdyam: string;
  website: string;
  instagramHandle: string;
  contactName: string;
  contactEmail: string;
  bio: string;
  verified: boolean;
}

export interface Campaign {
  id: string;
  businessId: string;
  businessName: string;
  title: string;
  platformLine: string;
  niche: string;
  model: CollaborationModel;
  deliverables: string;
  creatorsJoined: number;
  creatorsTarget: number;
  budgetDisplay: string;
  budgetNumeric: number;
  status: CampaignStatus;
  moderationStatus: 'Verified' | 'Pending Review' | 'Flagged';
  briefNotes: string;
}

export interface CollaborationRequest {
  id: string;
  campaignId: string;
  campaignTitle: string;
  businessId: string;
  businessName: string;
  businessCity: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorFollowers: string;
  creatorAvatar: string;
  offerModel: CollaborationModel;
  offerDisplay: string;
  offerNumeric: number;
  deliverablesSummary: string;
  status: RequestStatus;
  receivedAtLabel: string;
  note?: string;
  deliverableUrl?: string;
  deliverableStatus?: 'Not Submitted' | 'Submitted' | 'Approved';
}

export interface VerificationQueueItem {
  id: string;
  applicantName: string;
  role: 'Business' | 'Influencer';
  subtitle: string;
  proofOrHandle: string;
  submittedAtLabel: string;
  status: VerificationStatus;
  notes: string;
}

export interface DirectoryUser {
  id: string;
  name: string;
  displaySub: string;
  role: 'Business' | 'Influencer';
  city: string;
  email: string;
  verified: boolean;
  status: AccountStatus;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'Verification' | 'Account' | 'Campaign' | 'Collaboration';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
