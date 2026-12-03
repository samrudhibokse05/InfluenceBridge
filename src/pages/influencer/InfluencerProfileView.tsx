import React, { useState } from 'react';
import { Camera, CheckCircle2, RefreshCw, Youtube } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CreatorProfile, SocialAccount } from '../../types/marketplace';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const InfluencerProfileView: React.FC = () => {
  const {
    creators,
    updateCreatorProfile,
    updateSocialAccount,
    refreshCreatorStats,
  } = useMarketplace();

  const creator = creators[0]; // Ananya Verma

  const [name, setName] = useState(creator.name);
  const [niche, setNiche] = useState(creator.niche);
  const [city, setCity] = useState(creator.city);
  const [reelRate, setReelRate] = useState(creator.rateLabel);
  const [collabPref, setCollabPref] = useState(creator.collabPreference);
  const [languages, setLanguages] = useState(creator.languages);
  const [bio, setBio] = useState(creator.bio);
  const [savedMsg, setSavedMsg] = useState(false);

  const [editingAccount, setEditingAccount] = useState<SocialAccount | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseInt(reelRate.replace(/[^0-9]/g, ''), 10) || creator.rateNumeric;
    updateCreatorProfile(creator.id, {
      name: name.trim() || creator.name,
      niche: niche as CreatorProfile['niche'],
      city: city.trim() || creator.city,
      rateNumeric: numeric,
      rateLabel: reelRate.includes('₹') ? reelRate : `₹${numeric.toLocaleString('en-IN')}`,
      collabPreference: collabPref,
      languages: languages.trim(),
      bio: bio.trim(),
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    updateSocialAccount(creator.id, editingAccount.id, {
      handle: editingAccount.handle,
      accountName: editingAccount.accountName,
      followersDisplay: editingAccount.followersDisplay,
      avgViewsDisplay: editingAccount.avgViewsDisplay,
      engagementRate: editingAccount.engagementRate,
    });
    setEditingAccount(null);
  };

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
      {/* Sync Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Verified social metrics and rate card visible to businesses in Discover Creators.
        </p>
        <button
          type="button"
          onClick={() => refreshCreatorStats(creator.id)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Refresh stats</span>
        </button>
      </div>

      {/* Social Account Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {creator.socialAccounts.map((sa) => {
          const isIG = sa.platform === 'Instagram';
          return (
            <article
              key={sa.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-9 h-9 rounded-sm inline-flex items-center justify-center ${
                      isIG
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container text-light-primary'
                    }`}
                  >
                    {isIG ? (
                      <Camera className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Youtube className="w-5 h-5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {sa.platform}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {isIG ? sa.handle : sa.accountName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label="Connected" />
                  <button
                    type="button"
                    onClick={() => setEditingAccount({ ...sa })}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    {isIG ? 'Followers' : 'Subscribers'}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {sa.followersDisplay}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Avg. Views
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {sa.avgViewsDisplay}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Eng. Rate
                  </p>
                  <p className="font-mono text-mono-sm text-success tabular-nums">
                    {sa.engagementRate}%
                  </p>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {sa.lastSyncedLabel}
              </p>
            </article>
          );
        })}
      </section>

      {/* Creator Profile & Rates Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4"
      >
        <h2 className="font-title text-title-lg text-light-on-surface border-b border-light-outline-variant pb-3">
          Creator details &amp; rate card
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Display name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Primary niche</span>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value as CreatorProfile['niche'])}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            >
              <option value="Fashion">Fashion &amp; Lifestyle</option>
              <option value="Skincare">Skincare &amp; Beauty</option>
              <option value="Tech">Tech &amp; Gadgets</option>
              <option value="Fitness">Fitness &amp; Wellness</option>
              <option value="Home Decor">Home Decor</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              Instagram Reel rate (₹)
            </span>
            <input
              type="text"
              value={reelRate}
              onChange={(e) => setReelRate(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              Collaboration preference
            </span>
            <select
              value={collabPref}
              onChange={(e) =>
                setCollabPref(e.target.value as CreatorProfile['collabPreference'])
              }
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            >
              <option value="Paid + Barter">Paid + Barter</option>
              <option value="Paid only">Paid only</option>
              <option value="Barter only">Barter only</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">City</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Languages</span>
            <input
              type="text"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">Bio</span>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
          />
        </label>
        <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
          {savedMsg ? (
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-success">
              <CheckCircle2 className="w-4 h-4" />
              Creator profile &amp; rates updated.
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="ml-auto px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            Save profile
          </button>
        </div>
      </form>

      {/* Edit Social Account Modal */}
      <Modal
        open={Boolean(editingAccount)}
        onClose={() => setEditingAccount(null)}
        title={editingAccount ? `Update ${editingAccount.platform} metrics` : 'Edit social stats'}
        maxWidthClass="max-w-md"
      >
        {editingAccount && (
          <form onSubmit={handleSaveAccount} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">Handle</span>
              <input
                type="text"
                value={editingAccount.handle}
                onChange={(e) =>
                  setEditingAccount({ ...editingAccount, handle: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  Followers / Subs
                </span>
                <input
                  type="text"
                  value={editingAccount.followersDisplay}
                  onChange={(e) =>
                    setEditingAccount({
                      ...editingAccount,
                      followersDisplay: e.target.value,
                    })
                  }
                  className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  Avg. Views
                </span>
                <input
                  type="text"
                  value={editingAccount.avgViewsDisplay}
                  onChange={(e) =>
                    setEditingAccount({
                      ...editingAccount,
                      avgViewsDisplay: e.target.value,
                    })
                  }
                  className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Engagement rate (%)
              </span>
              <input
                type="number"
                step="0.1"
                value={editingAccount.engagementRate}
                onChange={(e) =>
                  setEditingAccount({
                    ...editingAccount,
                    engagementRate: parseFloat(e.target.value) || 0,
                  })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Save metrics
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
