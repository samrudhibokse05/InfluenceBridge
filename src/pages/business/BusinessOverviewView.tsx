import React, { useState } from 'react';
import {
  Clock,
  Eye,
  IndianRupee,
  Megaphone,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Campaign, CollaborationModel } from '../../types/marketplace';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const BusinessOverviewView: React.FC = () => {
  const {
    businessProfile,
    campaigns,
    requests,
    createCampaign,
    setBusinessTab,
  } = useMarketplace();

  const [showQuickComposer, setShowQuickComposer] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickType, setQuickType] = useState<CollaborationModel>('Paid');
  const [quickBudget, setQuickBudget] = useState('₹20,000');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const brandCampaigns = campaigns.filter(
    (c) => c.businessId === businessProfile.id || c.businessName === businessProfile.brandName
  );
  const brandRequests = requests.filter(
    (r) => r.businessId === businessProfile.id || r.businessName === businessProfile.brandName
  );

  const activeCampaignsCount = brandCampaigns.filter(
    (c) => c.status === 'Live' || c.status === 'Recruiting'
  ).length;
  const paidCount = brandCampaigns.filter(
    (c) => c.status !== 'Draft' && (c.model === 'Paid' || c.model === 'Paid + Barter')
  ).length;
  const barterCount = brandCampaigns.filter(
    (c) => c.status !== 'Draft' && c.model === 'Barter'
  ).length;
  const pendingRequestsCount = brandRequests.filter((r) => r.status === 'Pending').length;
  const totalCommittedBudget = brandCampaigns
    .filter((c) => c.status !== 'Draft')
    .reduce((sum, c) => sum + c.budgetNumeric, 0);

  const handlePublishQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    createCampaign({
      title: quickName.trim(),
      model: quickType,
      budgetDisplay: quickBudget || '₹20,000',
      deliverables: '1 Reel + 2 Stories (0/5 creators)',
      platformLine: 'Instagram · Just published',
      status: 'Recruiting',
    });
    setQuickName('');
    setQuickBudget('₹20,000');
    setShowQuickComposer(false);
  };

  return (
    <>
      {/* Header action strip rendered inside main or via parent? We render quick composer & sections here */}
      {showQuickComposer && (
        <section className="bg-light-surface-container-lowest border border-light-primary rounded p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-title text-title-md text-light-on-surface">Quick campaign brief</h2>
            <button
              type="button"
              onClick={() => setShowQuickComposer(false)}
              className="text-light-outline hover:text-light-on-surface p-1"
              aria-label="Close quick campaign brief"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form
            onSubmit={handlePublishQuick}
            className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Campaign name
              </span>
              <input
                type="text"
                required
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="e.g., Monsoon Hair Oil Launch"
                className="px-3 py-1.5 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Collaboration type
              </span>
              <select
                value={quickType}
                onChange={(e) => setQuickType(e.target.value as CollaborationModel)}
                className="px-3 py-1.5 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              >
                <option value="Paid">Paid</option>
                <option value="Barter">Barter</option>
                <option value="Paid + Barter">Paid + Barter</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Budget (₹)
              </span>
              <input
                type="text"
                value={quickBudget}
                onChange={(e) => setQuickBudget(e.target.value)}
                placeholder="₹20,000"
                className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container whitespace-nowrap"
            >
              Publish brief
            </button>
          </form>
        </section>
      )}

      {/* Quick Trigger Bar if quick composer closed — matches header triggers cleanly */}
      {!showQuickComposer && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-low border border-light-outline-variant rounded px-4 py-3">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Signed in as <strong className="text-light-on-surface">{businessProfile.brandName}</strong> ·{' '}
            {businessProfile.cityState}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBusinessTab('discovery')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-label text-label-lg whitespace-nowrap"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Find creators</span>
            </button>
            <button
              type="button"
              onClick={() => setShowQuickComposer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create campaign</span>
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Metric Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Active campaigns
            </span>
            <Megaphone className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {String(activeCampaignsCount).padStart(2, '0')}
            </span>
            <span className="font-body text-body-sm text-success">
              {paidCount} Paid · {barterCount} Barter
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Pending requests
            </span>
            <Clock className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {String(pendingRequestsCount).padStart(2, '0')}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Awaiting creator reply
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Est. campaign reach
            </span>
            <Eye className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">4.8L</span>
            <span className="font-body text-body-sm text-success">+18.4% vs last mo</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Committed budget
            </span>
            <IndianRupee className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              ₹{totalCommittedBudget.toLocaleString('en-IN')}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">Q4 FY26</span>
          </div>
        </article>
      </section>

      {/* Main Two-Column Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Active campaigns</h2>
            <button
              type="button"
              onClick={() => setBusinessTab('campaigns')}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              View all
            </button>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Campaign
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Model
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Creators
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Budget
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {brandCampaigns.slice(0, 5).map((cmp) => (
                  <tr
                    key={cmp.id}
                    onClick={() => setSelectedCampaign(cmp)}
                    className="hover:bg-light-surface-container-low transition-colors duration-100 cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <p className="font-body text-body-md text-light-on-surface font-semibold text-balance">
                        {cmp.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {cmp.platformLine}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={cmp.model} />
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {cmp.creatorsJoined} / {cmp.creatorsTarget}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {cmp.budgetDisplay}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={cmp.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Recent creator replies
            </h2>
            <button
              type="button"
              onClick={() => setBusinessTab('requests')}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              Manage all
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {brandRequests.slice(0, 4).map((req) => (
              <article
                key={req.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={req.creatorAvatar} name={req.creatorName} size="md" />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {req.creatorName}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {req.creatorHandle} · {req.creatorFollowers}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={req.status} />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {req.status === 'Accepted'
                    ? 'Confirmed for '
                    : req.status === 'Declined'
                    ? 'Unavailable for '
                    : 'Invited to '}
                  <strong className="text-light-on-surface">{req.campaignTitle}</strong> ·{' '}
                  {req.offerDisplay}.
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Campaign Brief Modal */}
      <Modal
        open={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        title={selectedCampaign?.title || 'Campaign brief'}
      >
        {selectedCampaign && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={selectedCampaign.status} showIcon />
              <StatusBadge label={selectedCampaign.model} />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {selectedCampaign.platformLine}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Total budget
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {selectedCampaign.budgetDisplay}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Creators confirmed
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {selectedCampaign.creatorsJoined} / {selectedCampaign.creatorsTarget}
                </p>
              </div>
            </div>
            <div>
              <p className="font-label text-label-lg text-light-on-surface mb-1">Deliverables</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {selectedCampaign.deliverables}
              </p>
            </div>
            <div>
              <p className="font-label text-label-lg text-light-on-surface mb-1">Brief notes</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {selectedCampaign.briefNotes}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setSelectedCampaign(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCampaign(null);
                  setBusinessTab('discovery');
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Invite creators
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
