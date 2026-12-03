import React, { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Megaphone,
  Network,
  ShieldCheck,
  Sparkles,
  Store,
  Youtube,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';

export const LandingPage: React.FC = () => {
  const { creators, campaigns, openAuthPortal } = useMarketplace();
  const [previewTab, setPreviewTab] = useState<'creators' | 'campaigns'>('creators');
  const [legalModal, setLegalModal] = useState<{
    open: boolean;
    title: string;
    body: string;
  }>({ open: false, title: '', body: '' });

  const featuredCreators = creators.slice(0, 3);
  const featuredCampaigns = campaigns.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-light-on-surface whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <Network className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">
              InfluenceBridge
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 font-label text-label-lg text-light-on-surface-variant"
          >
            <a
              href="#businesses"
              className="hover:text-light-on-surface hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              For Businesses
            </a>
            <a
              href="#creators"
              className="hover:text-light-on-surface hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              For Influencers
            </a>
            <a
              href="#how-it-works"
              className="hover:text-light-on-surface hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              How It Works
            </a>
          </nav>

          {/* Zone 3: Login and Sign Up Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openAuthPortal('business', 'login')}
              className="px-3.5 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuthPortal('business', 'signup')}
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Proposition & Role CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <p className="font-label text-label-lg text-light-primary">
                  India Creator &amp; Brand Marketplace
                </p>
                <h1
                  className="font-headline text-light-on-surface text-balance"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                    lineHeight: '1.1',
                    letterSpacing: '-0.02em',
                    fontWeight: 600,
                  }}
                >
                  Connect Brands with the Right Creators
                </h1>
                <p className="font-body text-body-md sm:text-base text-light-on-surface-variant max-w-xl leading-relaxed text-pretty">
                  InfluenceBridge helps small and medium businesses discover verified Indian
                  creators, compare audience metrics and rate cards side-by-side, and manage paid
                  or barter collaborations from brief to final deliverable.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openAuthPortal('business', 'signup')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap transition-colors"
                  >
                    <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Join as a Business</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthPortal('influencer', 'signup')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                    <span>Join as an Influencer</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-light-on-surface-variant">
                  <span>Already registered?</span>
                  <button
                    type="button"
                    onClick={() => openAuthPortal('business', 'login')}
                    className="font-label text-label-lg text-light-primary hover:underline"
                  >
                    Business Login
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => openAuthPortal('influencer', 'login')}
                    className="font-label text-label-lg text-light-primary hover:underline"
                  >
                    Influencer Login
                  </button>
                </div>
              </div>

              {/* Grounded Marketplace Summary Strip */}
              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-light-outline-variant">
                <div>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">612+</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Verified creators
                  </p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">184</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Indian SMB brands
                  </p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    Paid &amp; Barter
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Flexible deal formats
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive Product Preview */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      Marketplace workspace preview
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Explore verified Indian profiles and live campaign briefs
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('creators')}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
                        previewTab === 'creators'
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                          : 'text-light-on-surface-variant hover:text-light-on-surface border border-transparent'
                      }`}
                    >
                      Creators
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('campaigns')}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
                        previewTab === 'campaigns'
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                          : 'text-light-on-surface-variant hover:text-light-on-surface border border-transparent'
                      }`}
                    >
                      Campaigns
                    </button>
                  </div>
                </div>

                {previewTab === 'creators' ? (
                  <div className="flex flex-col gap-3">
                    {featuredCreators.map((creator) => (
                      <div
                        key={creator.id}
                        className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar src={creator.avatarUrl} name={creator.name} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-title text-title-md text-light-on-surface truncate">
                                {creator.name}
                              </p>
                              {creator.verified && (
                                <BadgeCheck
                                  className="w-4 h-4 text-light-primary shrink-0"
                                  aria-label="Verified"
                                />
                              )}
                            </div>
                            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                              {creator.handle} · {creator.city} · {creator.niche}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right hidden sm:block">
                            <p className="font-mono text-mono-sm text-success tabular-nums">
                              {creator.engagementRate}% eng.
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                              {creator.rateLabel}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                            {creator.primaryPlatform === 'YouTube' ? (
                              <Youtube className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Camera className="w-4 h-4" aria-hidden="true" />
                            )}
                            <span>{creator.followersDisplay}</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {featuredCampaigns.map((cmp) => (
                      <div
                        key={cmp.id}
                        className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-light-on-surface truncate">
                            {cmp.title}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {cmp.businessName} · {cmp.platformLine}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge label={cmp.model} />
                          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                            {cmp.budgetDisplay}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    GSTIN/Udyam business verification &amp; creator metric checks included
                  </span>
                  <button
                    type="button"
                    onClick={() => openAuthPortal('business', 'signup')}
                    className="font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
                  >
                    Open full marketplace →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Paid & Barter Collaboration Value Explanation */}
        <section className="border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-2">
              <p className="font-label text-label-sm text-light-primary">Verified Discovery</p>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Filter creators by real metrics
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Search across skincare, fashion, tech, fitness, and regional niches with transparent
                follower counts, engagement rates, and city breakdowns.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-2">
              <p className="font-label text-label-sm text-light-secondary">Flexible Models</p>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Paid, barter, or hybrid deals
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Launch direct paid campaigns, product-gifting barter campaigns, or combined offers
                with clear deliverables before a single DM is sent.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-2">
              <p className="font-label text-label-sm text-success">Accountability</p>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Structured requests &amp; delivery
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Track invitations, creator responses, and submitted Reel or YouTube links in one
                shared workflow moderated by platform administrators.
              </p>
            </article>
          </div>
        </section>

        {/* Separate Sections for Businesses and Influencers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col gap-12">
          {/* For Businesses */}
          <div
            id="businesses"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-light-primary font-label text-label-lg">
                <Store className="w-4 h-4" aria-hidden="true" />
                <span>For Businesses &amp; Brands</span>
              </div>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Run creator campaigns without agency overhead
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Built for Indian D2C brands and growing SMBs that need reliable local reach. Verify
                your business once with GSTIN or Udyam ID and start recruiting creators right away.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openAuthPortal('business', 'signup')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap transition-colors"
                >
                  <span>Register as Business</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openAuthPortal('business', 'login')}
                  className="px-4 py-2.5 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors"
                >
                  Business Login
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-primary">01</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Discover &amp; Filter
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Search by city, niche, Instagram or YouTube reach, engagement rate, and budget fit.
                </p>
              </div>
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-primary">02</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Compare Profiles
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Compare shortlisted creators side-by-side on followers, average views, and Reel
                  rates.
                </p>
              </div>
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-primary">03</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Manage Requests
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Send paid or barter invites, monitor pending replies, and review submitted
                  deliverable links.
                </p>
              </div>
            </div>
          </div>

          {/* For Influencers */}
          <div
            id="creators"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-light-secondary font-label text-label-lg">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>For Influencers &amp; Creators</span>
              </div>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Showcase your metrics and receive clear brand briefs
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Keep your Instagram and YouTube statistics, niche focus, and standard rate card in
                one verified media profile so brands come to you with structured offers.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openAuthPortal('influencer', 'signup')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap transition-colors"
                >
                  <span>Register as Influencer</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openAuthPortal('influencer', 'login')}
                  className="px-4 py-2.5 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors"
                >
                  Influencer Login
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-secondary">01</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Verified Media Kit
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Display Instagram and YouTube followers, average views, engagement, and Reel
                  rates.
                </p>
              </div>
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-secondary">02</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Transparent Offers
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Accept or decline paid and barter invitations with exact deliverables stated up
                  front.
                </p>
              </div>
              <div className="p-4 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <p className="font-mono text-mono-sm text-light-secondary">03</p>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Deliverable Tracking
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Manage accepted campaigns and submit live Reel or YouTube URLs directly from your
                  workspace.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="border-t border-b border-light-outline-variant bg-light-surface-container-low"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col gap-8">
            <div className="max-w-2xl">
              <p className="font-label text-label-lg text-light-primary mb-1">How It Works</p>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Four steps from verified onboarding to published content
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-lg text-light-primary">01</span>
                  <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Create &amp; Verify Account
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Sign up as a Business or Influencer. Platform admins verify GSTIN/Udyam details and
                  creator social handles.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-lg text-light-primary">02</span>
                  <Megaphone className="w-4 h-4 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Publish Brief or Discover
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Brands create paid or barter campaign briefs and filter verified creators by niche,
                  city, and engagement.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-lg text-light-primary">03</span>
                  <CheckCircle2 className="w-4 h-4 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Send &amp; Accept Offers
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Businesses send structured collaboration invites; creators review deliverables and
                  accept or decline in one click.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-lg text-light-primary">04</span>
                  <BadgeCheck className="w-4 h-4 text-success" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Submit &amp; Track Results
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Creators submit published Reel or video links while businesses track campaign slots
                  and status in real time.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom Conversion Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Ready to start your next brand or creator collaboration?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Choose your workspace role to create an account or sign in to an existing
                InfluenceBridge profile.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openAuthPortal('business', 'login')}
                className="px-4 py-2.5 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuthPortal('business', 'signup')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap transition-colors"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-body-sm text-light-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="font-headline text-title-md text-light-on-surface">
              InfluenceBridge
            </span>
            <span aria-hidden="true">·</span>
            <span>© 2026 InfluenceBridge India · Verified Creator Marketplace</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => openAuthPortal('business', 'login')}
              className="hover:text-light-on-surface"
            >
              Business Portal
            </button>
            <button
              type="button"
              onClick={() => openAuthPortal('influencer', 'login')}
              className="hover:text-light-on-surface"
            >
              Influencer Portal
            </button>
            <button
              type="button"
              onClick={() => openAuthPortal('admin', 'login')}
              className="hover:text-light-on-surface"
            >
              Admin Console
            </button>
            <button
              type="button"
              onClick={() =>
                setLegalModal({
                  open: true,
                  title: 'Terms of Service',
                  body: 'InfluenceBridge connects verified Indian small and medium businesses with content creators. Paid and barter deliverables, timelines, and usage rights are governed by mutually accepted campaign briefs inside the workspace. Accounts found misrepresenting social metrics or business registration details may be suspended by Platform Administration.',
                })
              }
              className="hover:text-light-on-surface"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() =>
                setLegalModal({
                  open: true,
                  title: 'Privacy Policy',
                  body: 'We collect only essential profile information, GSTIN/Udyam registration identifiers for Indian SMB verification, and creator-submitted social media metrics required for marketplace discovery. Private account credentials are never shared with third parties.',
                })
              }
              className="hover:text-light-on-surface"
            >
              Privacy
            </button>
          </div>
        </div>
      </footer>

      <Modal
        open={legalModal.open}
        onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
        title={legalModal.title}
        maxWidthClass="max-w-md"
      >
        <p className="font-body text-body-md text-light-on-surface-variant">{legalModal.body}</p>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => setLegalModal((prev) => ({ ...prev, open: false }))}
            className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            Done
          </button>
        </div>
      </Modal>
    </div>
  );
};
