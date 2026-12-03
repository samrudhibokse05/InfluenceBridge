import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  Camera,
  Check,
  Plus,
  Search,
  Youtube,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CollaborationModel, CreatorProfile } from '../../types/marketplace';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const InfluencerDiscoveryView: React.FC = () => {
  const {
    creators,
    campaigns,
    requests,
    businessProfile,
    sendCollaborationRequest,
    setBusinessTab,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [nicheFilter, setNicheFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [collabFilter, setCollabFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'engagement' | 'followers' | 'rate'>('engagement');

  const [compareIds, setCompareIds] = useState<string[]>(['cr-ananya', 'cr-meera']);
  const [compareOpen, setCompareOpen] = useState(false);

  const [inviteTarget, setInviteTarget] = useState<CreatorProfile | null>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState(
    campaigns[0]?.id || 'cmp-monsoon-serum'
  );
  const [offerModel, setOfferModel] = useState<CollaborationModel>('Paid');
  const [proposedRate, setProposedRate] = useState('₹12,000');
  const [deliverablesNote, setDeliverablesNote] = useState('1 Instagram Reel + 2 Story frames');

  const [detailCreator, setDetailCreator] = useState<CreatorProfile | null>(null);

  const brandCampaigns = campaigns.filter(
    (c) => c.businessId === businessProfile.id || c.businessName === businessProfile.brandName
  );

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creators
      .filter((c) => {
        const matchesQuery =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.niche.toLowerCase().includes(q) ||
          c.bio.toLowerCase().includes(q);
        const matchesNiche = nicheFilter === 'all' || c.niche === nicheFilter;
        const matchesPlatform =
          platformFilter === 'all' || c.primaryPlatform === platformFilter;
        const matchesCollab =
          collabFilter === 'all' ||
          (collabFilter === 'Paid' && c.collabPreference.includes('Paid')) ||
          (collabFilter === 'Barter' && c.collabPreference.includes('Barter'));
        return matchesQuery && matchesNiche && matchesPlatform && matchesCollab;
      })
      .sort((a, b) => {
        if (sortBy === 'followers') return b.followersCount - a.followersCount;
        if (sortBy === 'rate') return a.rateNumeric - b.rateNumeric;
        return b.engagementRate - a.engagementRate;
      });
  }, [creators, searchQuery, nicheFilter, platformFilter, collabFilter, sortBy]);

  const compareCreators = creators.filter((c) => compareIds.includes(c.id));

  const toggleCompare = (creatorId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(creatorId)) return prev.filter((id) => id !== creatorId);
      if (prev.length >= 3) return [...prev.slice(1), creatorId];
      return [...prev, creatorId];
    });
  };

  const openInviteModal = (creator: CreatorProfile) => {
    setInviteTarget(creator);
    setProposedRate(creator.rateLabel);
    setOfferModel(creator.collabPreference === 'Barter only' ? 'Barter' : 'Paid');
    if (brandCampaigns.length > 0) {
      setSelectedCampaignId(brandCampaigns[0].id);
    }
  };

  const handleConfirmInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget) return;
    const cmp =
      brandCampaigns.find((c) => c.id === selectedCampaignId) ||
      campaigns[0];
    sendCollaborationRequest({
      creator: inviteTarget,
      campaignId: cmp?.id || 'cmp-custom',
      campaignTitle: cmp?.title || 'Brand Collaboration',
      offerModel,
      offerDisplay: proposedRate || inviteTarget.rateLabel,
      deliverablesSummary: deliverablesNote,
    });
    setInviteTarget(null);
  };

  const hasInvitedCreator = (creatorId: string) =>
    requests.some(
      (r) =>
        r.creatorId === creatorId &&
        (r.businessId === businessProfile.id || r.businessName === businessProfile.brandName) &&
        r.status === 'Pending'
    );

  return (
    <>
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Filter Indian creators by niche, platform, engagement rate, and paid/barter preference.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            disabled={compareCreators.length < 2}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low disabled:opacity-50 whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Compare ({compareCreators.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setBusinessTab('campaigns')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Create campaign</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Filter creators"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative flex items-center">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by creator name, @handle, city, or niche..."
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <select
            value={nicheFilter}
            onChange={(e) => setNicheFilter(e.target.value)}
            aria-label="Filter by niche"
            className="md:col-span-2 px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface"
          >
            <option value="all">All niches</option>
            <option value="Skincare">Skincare</option>
            <option value="Fashion">Fashion</option>
            <option value="Tech">Tech</option>
            <option value="Fitness">Fitness</option>
            <option value="Home Decor">Home Decor</option>
          </select>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter by platform"
            className="md:col-span-2 px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface"
          >
            <option value="all">All platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
          </select>
          <select
            value={collabFilter}
            onChange={(e) => setCollabFilter(e.target.value)}
            aria-label="Filter by collaboration type"
            className="md:col-span-3 px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface"
          >
            <option value="all">Paid &amp; Barter</option>
            <option value="Paid">Paid only</option>
            <option value="Barter">Open to Barter</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Showing {filteredCreators.length} Indian creator
            {filteredCreators.length === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-2">
            <label className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'engagement' | 'followers' | 'rate')
                }
                className="px-2 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface"
              >
                <option value="engagement">Engagement Rate (High → Low)</option>
                <option value="followers">Followers (High → Low)</option>
                <option value="rate">Rate Card (Low → High)</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Creator Grid */}
      {filteredCreators.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-3">
          <p className="font-title text-title-md text-light-on-surface">
            No creators match your current filters
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Try clearing the niche, platform, or search query to browse all creators.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setNicheFilter('all');
              setPlatformFilter('all');
              setCollabFilter('all');
            }}
            className="px-3.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section
          aria-label="Creator results"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch"
        >
          {filteredCreators.map((creator) => {
            const isCompared = compareIds.includes(creator.id);
            const alreadyInvited = hasInvitedCreator(creator.id);
            return (
              <article
                key={creator.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <header className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setDetailCreator(creator)}
                      className="flex items-center gap-3 min-w-0 text-left group"
                    >
                      <Avatar src={creator.avatarUrl} name={creator.name} size="lg" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-title text-title-md text-light-on-surface truncate group-hover:text-light-primary">
                            {creator.name}
                          </h2>
                          {creator.verified && (
                            <BadgeCheck
                              className="w-4 h-4 text-light-primary shrink-0"
                              aria-label="Verified creator"
                            />
                          )}
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {creator.handle} · {creator.city}
                        </p>
                      </div>
                    </button>
                    <StatusBadge label={creator.collabPreference} />
                  </header>

                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {creator.bio}
                  </p>

                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {creator.primaryPlatform === 'YouTube' ? 'Subscribers' : 'Followers'}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {creator.followersDisplay}
                      </p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        Eng. rate
                      </p>
                      <p className="font-mono text-mono-sm text-success tabular-nums">
                        {creator.engagementRate}%
                      </p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {creator.rateTypeLabel}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {creator.rateLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                      {creator.primaryPlatform === 'YouTube' ? (
                        <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {creator.primaryPlatform}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(creator.id)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border font-label text-label-sm transition-colors ${
                        isCompared
                          ? 'bg-light-surface-container border-light-primary text-light-primary'
                          : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {isCompared && <Check className="w-3 h-3" />}
                      <span>{isCompared ? 'Compared' : 'Compare'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openInviteModal(creator)}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors ${
                      alreadyInvited
                        ? 'bg-success-container text-on-success-container hover:opacity-90'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {alreadyInvited ? 'Request sent' : 'Send request'}
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Send Collaboration Request Modal */}
      <Modal
        open={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        title={inviteTarget ? `Invite ${inviteTarget.name}` : 'Send collaboration request'}
        maxWidthClass="max-w-md"
      >
        {inviteTarget && (
          <form onSubmit={handleConfirmInvite} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Select campaign
              </span>
              <select
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              >
                {brandCampaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Offer type</span>
                <select
                  value={offerModel}
                  onChange={(e) => setOfferModel(e.target.value as CollaborationModel)}
                  className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
                >
                  <option value="Paid">Paid</option>
                  <option value="Barter">Barter</option>
                  <option value="Paid + Barter">Paid + Barter</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  Proposed fee / kit (₹)
                </span>
                <input
                  type="text"
                  value={proposedRate}
                  onChange={(e) => setProposedRate(e.target.value)}
                  className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Deliverables &amp; brief note
              </span>
              <textarea
                rows={2}
                value={deliverablesNote}
                onChange={(e) => setDeliverablesNote(e.target.value)}
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Send invite
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Compare Creators Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare creators"
        maxWidthClass="max-w-2xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-3 py-2 font-label text-label-sm text-light-on-surface-variant">
                  Metric
                </th>
                {compareCreators.map((c) => (
                  <th key={c.id} className="px-3 py-2 font-title text-title-md text-light-on-surface">
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">City &amp; Niche</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2">
                    {c.city} · {c.niche}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Primary Platform</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2">
                    {c.primaryPlatform}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Followers / Subs</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2 font-mono tabular-nums">
                    {c.followersDisplay}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Engagement Rate</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2 font-mono text-success tabular-nums">
                    {c.engagementRate}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Standard Rate</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2 font-mono tabular-nums">
                    {c.rateLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Collaboration</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2">
                    <StatusBadge label={c.collabPreference} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-light-on-surface-variant">Action</td>
                {compareCreators.map((c) => (
                  <td key={c.id} className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareOpen(false);
                        openInviteModal(c);
                      }}
                      className="px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Send request
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => setCompareOpen(false)}
            className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Close comparison
          </button>
        </div>
      </Modal>

      {/* Creator Media Kit / Profile Modal */}
      <Modal
        open={Boolean(detailCreator)}
        onClose={() => setDetailCreator(null)}
        title={detailCreator ? `${detailCreator.name} · Media kit` : 'Creator profile'}
        maxWidthClass="max-w-xl"
      >
        {detailCreator && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar src={detailCreator.avatarUrl} name={detailCreator.name} size="lg" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {detailCreator.name}
                    </h3>
                    {detailCreator.verified && (
                      <BadgeCheck className="w-4 h-4 text-light-primary" />
                    )}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {detailCreator.handle} · {detailCreator.city} · {detailCreator.niche}
                  </p>
                </div>
              </div>
              <StatusBadge label={detailCreator.collabPreference} />
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              {detailCreator.bio}
            </p>

            <div className="flex flex-col gap-2">
              <p className="font-label text-label-lg text-light-on-surface">
                Connected social channels
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailCreator.socialAccounts.map((sa) => (
                  <div
                    key={sa.id}
                    className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-title text-title-md text-light-on-surface">
                        {sa.platform}
                      </span>
                      <span className="font-mono text-mono-sm text-success tabular-nums">
                        {sa.engagementRate}% eng.
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {sa.handle} · {sa.followersDisplay} followers
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Avg. views: <span className="font-mono">{sa.avgViewsDisplay}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div>
                <p className="font-label text-label-lg text-light-on-surface mb-1">
                  Top audience cities
                </p>
                <p className="text-light-on-surface-variant">
                  {detailCreator.audienceCities.join(' · ')}
                </p>
              </div>
              <div>
                <p className="font-label text-label-lg text-light-on-surface mb-1">
                  Languages &amp; recent brands
                </p>
                <p className="text-light-on-surface-variant">
                  {detailCreator.languages} — {detailCreator.recentWork.join(', ')}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setDetailCreator(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailCreator;
                  setDetailCreator(null);
                  openInviteModal(target);
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Send collaboration request
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
