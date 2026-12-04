import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { JsonStore } from './store/jsonStore';
import { authenticate, authorize, errorHandler, getJwtSecret, HttpError, type AuthRequest } from './middleware';

export function createApp(store = new JsonStore()) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/auth', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }));

  const auth = authenticate(() => store.get().users);
  const appendAudit = (
    actor: string,
    action: string,
    target: string,
    category: 'Verification' | 'Account' | 'Campaign' | 'Collaboration',
  ) => {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      target,
      category,
    };
    store.get().auditLogs = [entry, ...store.get().auditLogs].slice(0, 50);
  };

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.post('/api/auth/register', async (req, res, next) => {
    try {
      const body = z.object({
        role: z.enum(['business', 'influencer']),
        email: z.string().email(),
        password: z.string().min(8).max(72),
        fullName: z.string().trim().min(2).max(100),
      }).parse(req.body);
      const state = store.get();
      if (state.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
        throw new HttpError(409, 'Email already registered', 'EMAIL_EXISTS');
      }
      const id = `usr-${crypto.randomUUID()}`;
      const profileId = body.role === 'business'
        ? `biz-${crypto.randomUUID()}`
        : `cr-${crypto.randomUUID()}`;
      const user = {
        id,
        role: body.role,
        email: body.email.toLowerCase(),
        fullName: body.fullName,
        passwordHash: await bcrypt.hash(body.password, 12),
        profileId,
        verified: false,
        status: body.role === 'business' ? 'Pending' as const : 'Pending' as const,
      };
      state.users.push(user);
      if (body.role === 'business') {
        state.businessProfile = {
          ...state.businessProfile,
          id: profileId,
          brandName: body.fullName,
          contactName: body.fullName,
          contactEmail: body.email,
          verified: false,
        };
      } else {
        state.creators.push({
          id: profileId,
          name: body.fullName,
          handle: `@${body.fullName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          city: '',
          niche: 'Fashion',
          bio: '',
          avatarUrl: '',
          verified: false,
          collabPreference: 'Paid + Barter',
          primaryPlatform: 'Instagram',
          followersCount: 0,
          followersDisplay: '0',
          engagementRate: 0,
          rateNumeric: 0,
          rateLabel: '₹0',
          rateTypeLabel: 'Reel rate',
          languages: '',
          socialAccounts: [],
          audienceCities: [],
          recentWork: [],
        });
      }
      state.verificationQueue.push({
        id: `vq-${crypto.randomUUID()}`,
        applicantName: body.fullName,
        role: body.role === 'business' ? 'Business' : 'Influencer',
        subtitle: 'New registration',
        proofOrHandle: body.email,
        submittedAtLabel: 'Just now',
        status: 'Pending',
        notes: 'New account awaiting admin verification.',
      });
      store.persist();
      appendAudit(body.fullName, 'Registered account', body.fullName, 'Account');
      store.persist();
      res.status(201).json({ data: { user: { id: user.id, role: user.role, email: user.email, fullName: user.fullName }, token: jwt.sign({ sub: user.id, role: user.role }, getJwtSecret(), { expiresIn: '8h' }) } });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });

  app.post('/api/auth/login', async (req, res, next) => {
    try {
      const body = z.object({ email: z.string().email(), password: z.string(), role: z.enum(['business', 'influencer', 'admin']) }).parse(req.body);
      const user = store.get().users.find((item) => item.email.toLowerCase() === body.email.toLowerCase() && item.role === body.role);
      if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
        throw new HttpError(401, 'Invalid email, password or role', 'INVALID_CREDENTIALS');
      }
      if (user.status === 'Suspended') throw new HttpError(403, 'Account suspended', 'ACCOUNT_SUSPENDED');
      res.json({ data: { user: { id: user.id, role: user.role, email: user.email, fullName: user.fullName }, token: jwt.sign({ sub: user.id, role: user.role }, getJwtSecret(), { expiresIn: '8h' }) } });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });

  app.get('/api/auth/me', auth, (req: AuthRequest, res) => {
    const user = req.authUser!;
    res.json({ data: { id: user.id, role: user.role, email: user.email, fullName: user.fullName, profileId: user.profileId, verified: user.verified } });
  });

  app.get('/api/creators', auth, (req, res) => {
    const query = z.object({
      search: z.string().optional(),
      niche: z.string().optional(),
      platform: z.enum(['Instagram', 'YouTube']).optional(),
      collaboration: z.enum(['Paid', 'Barter']).optional(),
      sort: z.enum(['engagement', 'followers', 'rate']).optional(),
      page: z.coerce.number().int().positive().optional(),
      limit: z.coerce.number().int().positive().max(100).optional(),
    }).safeParse(req.query);
    if (!query.success) return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid creator filters', details: query.error.flatten() } });

    const { search, niche, platform, collaboration, sort = 'engagement', page = 1, limit = 20 } = query.data;
    const normalizedSearch = search?.trim().toLowerCase();
    let creators = store.get().creators.filter((creator) => {
      if (niche && niche !== 'all' && creator.niche !== niche) return false;
      if (platform && creator.primaryPlatform !== platform) return false;
      if (collaboration && !creator.collabPreference.includes(collaboration)) return false;
      if (normalizedSearch) {
        const haystack = `${creator.name} ${creator.handle} ${creator.city} ${creator.niche} ${creator.bio}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }
      return true;
    });
    creators = [...creators].sort((a, b) =>
      sort === 'followers' ? b.followersCount - a.followersCount
        : sort === 'rate' ? a.rateNumeric - b.rateNumeric
          : b.engagementRate - a.engagementRate
    );
    const total = creators.length;
    const start = (page - 1) * limit;
    res.json({ data: creators.slice(start, start + limit), meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  });
  app.get('/api/creators/:id', auth, (req, res, next) => {
    const creator = store.get().creators.find((item) => item.id === req.params.id);
    if (!creator) return next(new HttpError(404, 'Creator not found', 'CREATOR_NOT_FOUND'));
    res.json({ data: creator });
  });
  app.patch('/api/creators/:id', auth, authorize('influencer', 'admin'), (req: AuthRequest, res, next) => {
    const creator = store.get().creators.find((item) => item.id === req.params.id);
    if (!creator) return next(new HttpError(404, 'Creator not found', 'CREATOR_NOT_FOUND'));
    if (req.authUser!.role !== 'admin' && req.authUser!.profileId !== creator.id) throw new HttpError(403, 'Cannot modify another creator profile', 'FORBIDDEN');
    const updates = z.record(z.unknown()).parse(req.body);
    Object.assign(creator, updates);
    store.persist();
    res.json({ data: creator });
  });
  app.patch('/api/creators/:id/social-accounts/:accountId', auth, authorize('influencer', 'admin'), (req: AuthRequest, res, next) => {
    const creator = store.get().creators.find((item) => item.id === req.params.id);
    if (!creator) return next(new HttpError(404, 'Creator not found', 'CREATOR_NOT_FOUND'));
    if (req.authUser!.role !== 'admin' && req.authUser!.profileId !== creator.id) throw new HttpError(403, 'Cannot modify another creator account', 'FORBIDDEN');
    const account = creator.socialAccounts.find((item) => item.id === req.params.accountId);
    if (!account) return next(new HttpError(404, 'Social account not found', 'SOCIAL_ACCOUNT_NOT_FOUND'));
    const updates = z.record(z.unknown()).parse(req.body);
    Object.assign(account, updates);
    store.persist();
    res.json({ data: account });
  });
  app.post('/api/creators/:id/refresh-stats', auth, authorize('influencer', 'admin'), (req: AuthRequest, res, next) => {
    const creator = store.get().creators.find((item) => item.id === req.params.id);
    if (!creator) return next(new HttpError(404, 'Creator not found', 'CREATOR_NOT_FOUND'));
    if (req.authUser!.role !== 'admin' && req.authUser!.profileId !== creator.id) throw new HttpError(403, 'Cannot refresh another creator account', 'FORBIDDEN');
    const label = `Synced just now · ${new Date().toISOString()}`;
    creator.socialAccounts.forEach((account) => {
      account.lastSyncedLabel = label;
    });
    store.persist();
    res.json({ data: { creatorId: creator.id, syncedAt: label } });
  });

  app.get('/api/business-profile', auth, authorize('business', 'admin'), (req: AuthRequest, res) => {
    res.json({ data: store.get().businessProfile });
  });
  app.patch('/api/business-profile', auth, authorize('business'), (req: AuthRequest, res) => {
    const updates = z.record(z.unknown()).parse(req.body);
    Object.assign(store.get().businessProfile, updates);
    store.persist();
    appendAudit(req.authUser!.fullName, 'Updated brand profile', store.get().businessProfile.brandName, 'Account');
    store.persist();
    res.json({ data: store.get().businessProfile });
  });

  app.get('/api/campaigns', auth, (req: AuthRequest, res) => {
    const campaigns = req.authUser!.role === 'business'
      ? store.get().campaigns.filter((item) => item.businessId === req.authUser!.profileId)
      : store.get().campaigns;
    res.json({ data: campaigns });
  });
  app.post('/api/campaigns', auth, authorize('business'), (req: AuthRequest, res, next) => {
    try {
      const body = z.object({
        title: z.string().trim().min(2).max(120),
        model: z.enum(['Paid', 'Barter', 'Paid + Barter']),
        budgetDisplay: z.string().trim().min(1),
        deliverables: z.string().trim().min(1),
        platformLine: z.string().optional(),
        niche: z.string().optional(),
        creatorsTarget: z.number().int().positive().max(1000).optional(),
        status: z.enum(['Live', 'Recruiting', 'Draft', 'Completed', 'Paused']).optional(),
        briefNotes: z.string().optional(),
      }).parse(req.body);
      const profile = store.get().businessProfile;
      const budgetNumeric = Number(body.budgetDisplay.replace(/[^\d]/g, '')) || 0;
      const campaign = {
        id: `cmp-${crypto.randomUUID()}`,
        businessId: req.authUser!.profileId || profile.id,
        businessName: profile.brandName,
        title: body.title,
        platformLine: body.platformLine || 'Instagram · Active brief',
        niche: body.niche || 'Skincare',
        model: body.model,
        deliverables: body.deliverables,
        creatorsJoined: 0,
        creatorsTarget: body.creatorsTarget || 5,
        budgetDisplay: body.budgetDisplay,
        budgetNumeric,
        status: body.status || 'Recruiting',
        moderationStatus: 'Pending Review' as const,
        briefNotes: body.briefNotes || '',
      };
      store.update((state) => state.campaigns.unshift(campaign));
      appendAudit(profile.brandName, `Published ${body.model} campaign`, campaign.title, 'Campaign');
      store.persist();
      res.status(201).json({ data: campaign });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });
  app.patch('/api/campaigns/:id', auth, authorize('business', 'admin'), (req: AuthRequest, res, next) => {
    const campaign = store.get().campaigns.find((item) => item.id === req.params.id);
    if (!campaign) return next(new HttpError(404, 'Campaign not found', 'CAMPAIGN_NOT_FOUND'));
    if (req.authUser!.role === 'business' && campaign.businessId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot modify another business campaign', 'FORBIDDEN');
    const updates = z.record(z.unknown()).parse(req.body);
    Object.assign(campaign, updates);
    store.persist();
    res.json({ data: campaign });
  });
  app.patch('/api/campaigns/:id/status', auth, authorize('business'), (req: AuthRequest, res, next) => {
    const body = z.object({ status: z.enum(['Live', 'Recruiting', 'Draft', 'Completed', 'Paused']) }).parse(req.body);
    const campaign = store.get().campaigns.find((item) => item.id === req.params.id);
    if (!campaign) return next(new HttpError(404, 'Campaign not found', 'CAMPAIGN_NOT_FOUND'));
    if (campaign.businessId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot modify another business campaign', 'FORBIDDEN');
    campaign.status = body.status;
    store.persist();
    appendAudit(store.get().businessProfile.brandName, `Changed status to ${body.status}`, campaign.title, 'Campaign');
    store.persist();
    res.json({ data: campaign });
  });
  app.patch('/api/admin/campaigns/:id/moderate', auth, authorize('admin'), (req: AuthRequest, res, next) => {
    try {
      const body = z.object({ moderationStatus: z.enum(['Verified', 'Flagged']) }).parse(req.body);
      const campaign = store.get().campaigns.find((item) => item.id === req.params.id);
      if (!campaign) return next(new HttpError(404, 'Campaign not found', 'CAMPAIGN_NOT_FOUND'));
      campaign.moderationStatus = body.moderationStatus;
      if (body.moderationStatus === 'Flagged') campaign.status = 'Paused';
      else if (campaign.status === 'Paused') campaign.status = 'Live';
      appendAudit(req.authUser!.fullName, body.moderationStatus === 'Verified' ? 'Verified campaign' : 'Flagged and paused campaign', campaign.title, 'Campaign');
      store.persist();
      res.json({ data: campaign });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });

  app.get('/api/requests', auth, (req: AuthRequest, res) => {
    const requests = req.authUser!.role === 'business'
      ? store.get().requests.filter((item) => item.businessId === req.authUser!.profileId)
      : req.authUser!.role === 'influencer'
        ? store.get().requests.filter((item) => item.creatorId === req.authUser!.profileId)
        : store.get().requests;
    res.json({ data: requests });
  });
  app.post('/api/requests', auth, authorize('business'), (req: AuthRequest, res, next) => {
    try {
      const body = z.object({
        campaignId: z.string(),
        creatorId: z.string(),
        offerModel: z.enum(['Paid', 'Barter', 'Paid + Barter']),
        offerDisplay: z.string().min(1),
        deliverablesSummary: z.string().min(1),
      }).parse(req.body);
      const campaign = store.get().campaigns.find((item) => item.id === body.campaignId);
      const creator = store.get().creators.find((item) => item.id === body.creatorId);
      if (!campaign || campaign.businessId !== req.authUser!.profileId) throw new HttpError(404, 'Campaign not found', 'CAMPAIGN_NOT_FOUND');
      if (!creator) throw new HttpError(404, 'Creator not found', 'CREATOR_NOT_FOUND');
      const profile = store.get().businessProfile;
      const request = {
        id: `req-${crypto.randomUUID()}`,
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        businessId: profile.id,
        businessName: profile.brandName,
        businessCity: profile.cityState.split(',')[0] || '',
        creatorId: creator.id,
        creatorName: creator.name,
        creatorHandle: creator.handle,
        creatorFollowers: creator.followersDisplay,
        creatorAvatar: creator.avatarUrl,
        offerModel: body.offerModel,
        offerDisplay: body.offerDisplay,
        offerNumeric: Number(body.offerDisplay.replace(/[^\d]/g, '')) || creator.rateNumeric,
        deliverablesSummary: body.deliverablesSummary,
        status: 'Pending' as const,
        receivedAtLabel: 'Sent just now',
        deliverableStatus: 'Not Submitted' as const,
      };
      store.update((state) => state.requests.unshift(request));
      appendAudit(profile.brandName, `Sent ${body.offerModel} invite`, `${creator.name} (${campaign.title})`, 'Collaboration');
      store.persist();
      res.status(201).json({ data: request });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });
  app.patch('/api/requests/:id/respond', auth, authorize('influencer'), (req: AuthRequest, res, next) => {
    const body = z.object({ outcome: z.enum(['Accepted', 'Declined']), note: z.string().optional() }).parse(req.body);
    const request = store.get().requests.find((item) => item.id === req.params.id);
    if (!request) return next(new HttpError(404, 'Request not found', 'REQUEST_NOT_FOUND'));
    if (request.creatorId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot respond to another creator request', 'FORBIDDEN');
    request.status = body.outcome;
    request.note = body.note;
    request.receivedAtLabel = body.outcome === 'Accepted' ? 'Accepted just now' : 'Declined just now';
    if (body.outcome === 'Accepted') {
      const campaign = store.get().campaigns.find((item) => item.id === request.campaignId);
      if (campaign) campaign.creatorsJoined = Math.min(campaign.creatorsTarget, campaign.creatorsJoined + 1);
    }
    store.persist();
    appendAudit(request.creatorName, `${body.outcome} collaboration offer`, request.campaignTitle, 'Collaboration');
    store.persist();
    res.json({ data: request });
  });
  app.patch('/api/requests/:id/withdraw', auth, authorize('business'), (req: AuthRequest, res, next) => {
    const request = store.get().requests.find((item) => item.id === req.params.id);
    if (!request) return next(new HttpError(404, 'Request not found', 'REQUEST_NOT_FOUND'));
    if (request.businessId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot withdraw another business request', 'FORBIDDEN');
    if (request.status !== 'Pending') throw new HttpError(409, 'Only pending requests can be withdrawn', 'INVALID_REQUEST_STATE');
    request.status = 'Withdrawn';
    store.persist();
    res.json({ data: request });
  });
  app.patch('/api/requests/:id/resend', auth, authorize('business'), (req: AuthRequest, res, next) => {
    try {
      const body = z.object({ offerDisplay: z.string().optional() }).parse(req.body);
      const request = store.get().requests.find((item) => item.id === req.params.id);
      if (!request) return next(new HttpError(404, 'Request not found', 'REQUEST_NOT_FOUND'));
      if (request.businessId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot resend another business request', 'FORBIDDEN');
      if (!['Withdrawn', 'Declined'].includes(request.status)) throw new HttpError(409, 'Request cannot be resent from its current state', 'INVALID_REQUEST_STATE');
      request.status = 'Pending';
      request.receivedAtLabel = 'Resent just now';
      if (body.offerDisplay) request.offerDisplay = `${request.offerModel} · ${body.offerDisplay}`;
      store.persist();
      appendAudit(store.get().businessProfile.brandName, `Resent ${request.offerModel} invite`, `${request.creatorName} (${request.campaignTitle})`, 'Collaboration');
      store.persist();
      res.json({ data: request });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });
  app.patch('/api/requests/:id/deliverable', auth, authorize('influencer'), (req: AuthRequest, res, next) => {
    const body = z.object({ url: z.string().url() }).parse(req.body);
    const request = store.get().requests.find((item) => item.id === req.params.id);
    if (!request) return next(new HttpError(404, 'Request not found', 'REQUEST_NOT_FOUND'));
    if (request.creatorId !== req.authUser!.profileId) throw new HttpError(403, 'Cannot update another creator deliverable', 'FORBIDDEN');
    request.deliverableUrl = body.url;
    request.deliverableStatus = 'Submitted';
    store.persist();
    res.json({ data: request });
  });

  app.get('/api/admin/verification', auth, authorize('admin'), (_req, res) => res.json({ data: store.get().verificationQueue }));
  app.patch('/api/admin/verification/:id', auth, authorize('admin'), (req: AuthRequest, res, next) => {
    try {
      const body = z.object({ outcome: z.enum(['Verified', 'Rejected']), reason: z.string().optional() }).parse(req.body);
      const item = store.get().verificationQueue.find((entry) => entry.id === req.params.id);
      if (!item) return next(new HttpError(404, 'Verification item not found', 'VERIFICATION_NOT_FOUND'));
      item.status = body.outcome;
      if (body.reason) item.notes = `${item.notes} — Admin note: ${body.reason}`;
      if (body.outcome === 'Verified') {
        if (item.role === 'Influencer') {
          const creator = store.get().creators.find((entry) => entry.name === item.applicantName);
          if (creator) creator.verified = true;
        } else {
          store.get().businessProfile.verified = true;
        }
        const directoryUser = store.get().directoryUsers.find((entry) => entry.name === item.applicantName);
        if (directoryUser) {
          directoryUser.verified = true;
          directoryUser.status = 'Active';
        }
      }
      appendAudit(req.authUser!.fullName, `${body.outcome} ${item.role.toLowerCase()} account`, item.applicantName, 'Verification');
      store.persist();
      res.json({ data: item });
    } catch (error) {
      if (error instanceof z.ZodError) return next(new HttpError(422, 'Validation failed', 'VALIDATION_ERROR', error.flatten()));
      next(error);
    }
  });
  app.get('/api/admin/users', auth, authorize('admin'), (_req, res) => res.json({ data: store.get().directoryUsers }));
  app.patch('/api/admin/users/:id/status', auth, authorize('admin'), (req: AuthRequest, res, next) => {
    const body = z.object({ status: z.enum(['Active', 'Suspended', 'Pending']) }).parse(req.body);
    const user = store.get().directoryUsers.find((entry) => entry.id === req.params.id);
    if (!user) return next(new HttpError(404, 'User not found', 'USER_NOT_FOUND'));
    user.status = body.status;
    appendAudit(req.authUser!.fullName, `Changed account status to ${body.status}`, user.name, 'Account');
    store.persist();
    res.json({ data: user });
  });
  app.get('/api/admin/audit', auth, authorize('admin'), (_req, res) => res.json({ data: store.get().auditLogs }));

  app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }));
  app.use(errorHandler);
  return app;
}
