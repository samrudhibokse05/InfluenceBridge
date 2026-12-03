import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Network,
  Sparkles,
  Store,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { UserRole } from '../types/marketplace';
import { Modal } from '../components/common/Modal';

const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    email: string;
    hintTitle: string;
    hintText: string;
    ctaIn: string;
    ctaUp: string;
  }
> = {
  business: {
    label: 'Business',
    email: 'meera@kalaaribotanicals.in',
    hintTitle: 'Business workspace:',
    hintText:
      'Create paid or barter campaigns, filter verified Indian creators, and track deliverables.',
    ctaIn: 'Sign in as Business',
    ctaUp: 'Register as Business',
  },
  influencer: {
    label: 'Influencer',
    email: 'ananya.verma@creatorhub.in',
    hintTitle: 'Creator workspace:',
    hintText:
      'Showcase Instagram & YouTube metrics, respond to brand invites, and manage active briefs.',
    ctaIn: 'Sign in as Influencer',
    ctaUp: 'Register as Influencer',
  },
  admin: {
    label: 'Admin',
    email: 'raghav@influencebridge.in',
    hintTitle: 'Admin console:',
    hintText:
      'Verify creator & SMB accounts, moderate campaign activity, and monitor platform health.',
    ctaIn: 'Sign in as Admin',
    ctaUp: 'Register as Admin',
  },
};

export const LoginPortalPage: React.FC = () => {
  const { signIn, authInitialRole, authInitialMode, openLandingPage } = useMarketplace();

  const [role, setRole] = useState<UserRole>(authInitialRole);
  const [isSignUp, setIsSignUp] = useState(authInitialMode === 'signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(ROLE_CONFIG[authInitialRole].email);
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  React.useEffect(() => {
    setRole(authInitialRole);
    setEmail(ROLE_CONFIG[authInitialRole].email);
    setIsSignUp(authInitialMode === 'signup');
    setFormError('');
  }, [authInitialRole, authInitialMode]);

  const [infoModal, setInfoModal] = useState<{
    open: boolean;
    mode: 'reset' | 'terms' | 'privacy';
    title: string;
    body: string;
  }>({ open: false, mode: 'terms', title: '', body: '' });
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSelectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setEmail(ROLE_CONFIG[nextRole].email);
    setFormError('');
  };

  const handleToggleMode = () => {
    const nextMode = !isSignUp;
    setIsSignUp(nextMode);
    setFormError('');
    if (nextMode) {
      setFullName('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp && !fullName.trim()) {
      setFormError('Please enter your full name or brand name to create an account.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    if (!password.trim()) {
      setFormError('Please enter your password.');
      return;
    }
    setFormError('');
    signIn(role, email.trim(), fullName.trim(), isSignUp);
  };

  const openReset = () => {
    setResetEmail(email);
    setResetSent(false);
    setInfoModal({
      open: true,
      mode: 'reset',
      title: 'Reset your password',
      body: 'Enter your registered email address and we will send a one-time verification link.',
    });
  };

  const cfg = ROLE_CONFIG[role];

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 sm:px-6 bg-light-surface text-light-on-surface">
      {/* Top Brand Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={openLandingPage}
          className="inline-flex items-center gap-2.5 text-light-on-surface shrink-0 hover:opacity-85 transition-opacity"
        >
          <span className="w-8 h-8 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center">
            <Network className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-title-lg text-light-on-surface">
            InfluenceBridge
          </span>
        </button>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openLandingPage}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
          >
            Back to home
          </button>
          <span className="font-label text-label-sm px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant whitespace-nowrap shrink-0">
            India Marketplace · MVP
          </span>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="w-full max-w-md mx-auto my-6">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="font-headline text-headline-lg text-light-on-surface mb-1.5 text-balance">
              {isSignUp ? 'Create your InfluenceBridge account' : 'Sign in to your workspace'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Choose your account role to manage campaigns, creator collaborations, or platform
              verification.
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant mb-6"
            role="tablist"
            aria-label="Account role"
          >
            {(['business', 'influencer', 'admin'] as UserRole[]).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectRole(r)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-100 whitespace-nowrap ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface border border-transparent'
                  }`}
                >
                  {ROLE_CONFIG[r].label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isSignUp && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Full name or Brand name
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    role === 'business' ? 'e.g., Kalaari Botanicals' : 'e.g., Devika Krishnan'
                  }
                  className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Work email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
                className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                required
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-light-on-surface">Password</span>
                <button
                  type="button"
                  onClick={openReset}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pr-10 px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 text-light-outline hover:text-light-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </label>

            {formError && (
              <p
                role="alert"
                className="px-3 py-2 rounded-sm bg-light-error-container text-light-on-error-container font-body text-body-sm"
              >
                {formError}
              </p>
            )}

            {/* Role Context Hint */}
            <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
              {role === 'business' ? (
                <Store className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              ) : role === 'influencer' ? (
                <Sparkles
                  className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <UserCheck
                  className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <p className="font-body text-body-sm text-light-on-surface-variant">
                <strong className="text-light-on-surface font-semibold">{cfg.hintTitle}</strong>{' '}
                {cfg.hintText}
              </p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container transition-colors duration-100 whitespace-nowrap"
            >
              <span className="font-label text-label-lg">
                {isSignUp ? cfg.ctaUp : cfg.ctaIn}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <footer className="mt-6 pt-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {isSignUp ? 'Already have an account?' : 'New to InfluenceBridge?'}
            </span>
            <button
              type="button"
              onClick={handleToggleMode}
              className="font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
            >
              {isSignUp ? 'Sign in instead' : 'Create an account'}
            </button>
          </footer>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-light-on-surface-variant">
        <span className="font-body text-body-sm">
          © 2026 InfluenceBridge India · Verified Creator Marketplace
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() =>
              setInfoModal({
                open: true,
                mode: 'terms',
                title: 'Terms of Service',
                body: 'InfluenceBridge connects verified Indian small and medium businesses with content creators. Paid and barter deliverables, timelines, and usage rights are governed by mutually accepted campaign briefs inside the workspace. Accounts found misrepresenting social metrics or business registration details may be suspended by Platform Administration.',
              })
            }
            className="font-body text-body-sm hover:text-light-on-surface"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() =>
              setInfoModal({
                open: true,
                mode: 'privacy',
                title: 'Privacy Policy',
                body: 'We collect only essential profile information, GSTIN/Udyam registration identifiers for Indian SMB verification, and creator-submitted social media metrics required for marketplace discovery. Private account credentials are never shared with third parties.',
              })
            }
            className="font-body text-body-sm hover:text-light-on-surface"
          >
            Privacy
          </button>
        </div>
      </footer>

      {/* Password Reset / Terms / Privacy Modal */}
      <Modal
        open={infoModal.open}
        onClose={() => setInfoModal((prev) => ({ ...prev, open: false }))}
        title={infoModal.title}
        maxWidthClass="max-w-md"
      >
        <p className="font-body text-body-md text-light-on-surface-variant">{infoModal.body}</p>
        {infoModal.mode === 'reset' && (
          <div className="flex flex-col gap-3">
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
            {resetSent && (
              <p className="px-3 py-2 rounded-sm bg-success-container text-on-success-container font-body text-body-sm">
                Verification link sent to <strong>{resetEmail || 'your inbox'}</strong>.
              </p>
            )}
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          {infoModal.mode === 'reset' && !resetSent ? (
            <>
              <button
                type="button"
                onClick={() => setInfoModal((prev) => ({ ...prev, open: false }))}
                className="px-4 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setResetSent(true)}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Send reset link
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setInfoModal((prev) => ({ ...prev, open: false }))}
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Done
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
};
