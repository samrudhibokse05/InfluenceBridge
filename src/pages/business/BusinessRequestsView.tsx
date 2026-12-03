import React, { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CollaborationRequest, RequestStatus } from '../../types/marketplace';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const BusinessRequestsView: React.FC = () => {
  const {
    requests,
    businessProfile,
    withdrawRequest,
    resendRequest,
    setBusinessTab,
  } = useMarketplace();

  const [filterStatus, setFilterStatus] = useState<'all' | RequestStatus>('all');
  const [resendTarget, setResendTarget] = useState<CollaborationRequest | null>(null);
  const [revisedOffer, setRevisedOffer] = useState('');

  const brandRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.businessId === businessProfile.id || r.businessName === businessProfile.brandName
      ),
    [requests, businessProfile]
  );

  const counts = useMemo(
    () => ({
      all: brandRequests.length,
      Pending: brandRequests.filter((r) => r.status === 'Pending').length,
      Accepted: brandRequests.filter((r) => r.status === 'Accepted').length,
      Declined: brandRequests.filter((r) => r.status === 'Declined').length,
    }),
    [brandRequests]
  );

  const visibleRequests = useMemo(
    () =>
      brandRequests.filter(
        (r) => filterStatus === 'all' || r.status === filterStatus
      ),
    [brandRequests, filterStatus]
  );

  const openResend = (req: CollaborationRequest) => {
    setResendTarget(req);
    setRevisedOffer(`₹${req.offerNumeric.toLocaleString('en-IN')}`);
  };

  const handleResendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendTarget) return;
    resendRequest(resendTarget.id, revisedOffer.trim() || undefined);
    setResendTarget(null);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'Pending', label: `Pending (${counts.Pending})` },
              { key: 'Accepted', label: `Accepted (${counts.Accepted})` },
              { key: 'Declined', label: `Declined (${counts.Declined})` },
            ] as const
          ).map((tab) => {
            const active = filterStatus === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                className={`px-3 py-1.5 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setBusinessTab('discovery')}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Send new request</span>
        </button>
      </div>

      {/* Requests Table */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th
                scope="col"
                className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
              >
                Creator
              </th>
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
                Offer
              </th>
              <th
                scope="col"
                className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {visibleRequests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant mb-3">
                    No collaboration requests in this category.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBusinessTab('discovery')}
                    className="px-3.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg"
                  >
                    Discover creators
                  </button>
                </td>
              </tr>
            ) : (
              visibleRequests.map((req) => (
                <tr key={req.id} className="hover:bg-light-surface-container-low">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={req.creatorAvatar} name={req.creatorName} size="sm" />
                      <div>
                        <p className="font-body text-body-md text-light-on-surface font-semibold">
                          {req.creatorName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {req.creatorHandle} · {req.creatorFollowers}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-body text-body-md text-light-on-surface">
                      {req.campaignTitle}
                    </p>
                    {req.deliverableUrl && (
                      <p className="font-mono text-mono-sm text-success mt-0.5">
                        Deliverable: {req.deliverableUrl}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {req.offerDisplay}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={req.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {req.status === 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => setBusinessTab('campaigns')}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        View campaign
                      </button>
                    )}
                    {req.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => withdrawRequest(req.id)}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-error-container hover:text-light-on-error-container whitespace-nowrap"
                      >
                        Withdraw
                      </button>
                    )}
                    {(req.status === 'Declined' || req.status === 'Withdrawn') && (
                      <button
                        type="button"
                        onClick={() => openResend(req)}
                        className="px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
                      >
                        Resend offer
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Resend Offer Modal */}
      <Modal
        open={Boolean(resendTarget)}
        onClose={() => setResendTarget(null)}
        title={resendTarget ? `Resend offer to ${resendTarget.creatorName}` : 'Resend offer'}
        maxWidthClass="max-w-md"
      >
        {resendTarget && (
          <form onSubmit={handleResendSubmit} className="flex flex-col gap-3">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Campaign: <strong className="text-light-on-surface">{resendTarget.campaignTitle}</strong>
            </p>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Updated offer amount / kit value
              </span>
              <input
                type="text"
                value={revisedOffer}
                onChange={(e) => setRevisedOffer(e.target.value)}
                className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setResendTarget(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Send revised offer
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
};
