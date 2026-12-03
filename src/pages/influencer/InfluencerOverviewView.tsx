import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Mail,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CollaborationRequest } from '../../types/marketplace';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

interface InfluencerOverviewViewProps {
  focusSection?: 'all' | 'requests' | 'deliverables';
}

export const InfluencerOverviewView: React.FC<InfluencerOverviewViewProps> = ({
  focusSection = 'all',
}) => {
  const {
    creators,
    requests,
    respondToRequest,
    submitDeliverable,
    setInfluencerTab,
  } = useMarketplace();

  const creator = creators[0]; // Ananya Verma
  const creatorRequests = requests.filter((r) => r.creatorId === creator.id);
  const incomingRequests = creatorRequests.filter(
    (r) => r.status === 'Pending' || r.receivedAtLabel.includes('just now')
  );
  const pendingCount = creatorRequests.filter((r) => r.status === 'Pending').length;
  const acceptedCollabs = creatorRequests.filter((r) => r.status === 'Accepted');
  const agreedValue = acceptedCollabs.reduce((sum, r) => sum + r.offerNumeric, 0);

  const paidPending = creatorRequests.filter(
    (r) => r.status === 'Pending' && r.offerModel !== 'Barter'
  ).length;
  const barterPending = creatorRequests.filter(
    (r) => r.status === 'Pending' && r.offerModel === 'Barter'
  ).length;

  const [briefModalReq, setBriefModalReq] = useState<CollaborationRequest | null>(null);
  const [submitModalReq, setSubmitModalReq] = useState<CollaborationRequest | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState('');

  const igAccount = creator.socialAccounts.find((s) => s.platform === 'Instagram');
  const ytAccount = creator.socialAccounts.find((s) => s.platform === 'YouTube');

  const handleOpenSubmit = (req: CollaborationRequest) => {
    setSubmitModalReq(req);
    setDeliverableUrl(req.deliverableUrl || 'https://instagram.com/reel/');
  };

  const handleConfirmDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitModalReq || !deliverableUrl.trim()) return;
    submitDeliverable(submitModalReq.id, deliverableUrl.trim());
    setSubmitModalReq(null);
  };

  return (
    <>
      {/* 3 Creator KPI Cards */}
      {focusSection === 'all' && (
        <section
          aria-label="Creator metrics"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch"
        >
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                New invitations
              </span>
              <Mail className="w-4 h-4 text-light-secondary" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                {String(pendingCount).padStart(2, '0')}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {paidPending} Paid · {barterPending} Barter
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Instagram reach (30d)
              </span>
              <TrendingUp className="w-4 h-4 text-light-primary" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                {creator.followersDisplay}
              </span>
              <span className="font-body text-body-sm text-success">
                {creator.engagementRate}% avg engagement
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Agreed collaborations
              </span>
              <Handshake className="w-4 h-4 text-light-primary" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                ₹{agreedValue.toLocaleString('en-IN')}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {acceptedCollabs.length} active campaign{acceptedCollabs.length === 1 ? '' : 's'}
              </span>
            </div>
          </article>
        </section>
      )}

      {/* Split: Incoming Collaboration Requests + Connected Social Stats */}
      {(focusSection === 'all' || focusSection === 'requests') && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-8 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Incoming collaboration requests
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Respond within 72h
              </span>
            </div>

            {incomingRequests.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 text-center">
                <p className="font-title text-title-md text-light-on-surface mb-1">
                  All invitations reviewed
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  New paid and barter invitations from verified Indian brands will appear here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {incomingRequests.map((req) => (
                  <article
                    key={req.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3"
                  >
                    <header className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-title text-title-md text-light-on-surface text-balance">
                          {req.campaignTitle}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {req.businessName} · {req.businessCity} · {req.offerModel}
                        </p>
                      </div>
                      <StatusBadge label={req.offerDisplay} />
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {req.deliverablesSummary}
                    </p>

                    <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {req.receivedAtLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setBriefModalReq(req)}
                          className="px-3 py-1.5 rounded-sm border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface"
                        >
                          View brief
                        </button>
                        {req.status === 'Pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => respondToRequest(req.id, 'Declined')}
                              className="px-3 py-1.5 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-error-container hover:text-light-on-error-container whitespace-nowrap transition-colors"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToRequest(req.id, 'Accepted')}
                              className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container whitespace-nowrap transition-colors"
                            >
                              Accept offer
                            </button>
                          </>
                        ) : (
                          <StatusBadge label={req.status} showIcon />
                        )}
                      </div>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Connected Social Stats */}
          <section className="xl:col-span-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Connected social stats
              </h2>
              <button
                type="button"
                onClick={() => setInfluencerTab('profile')}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Edit
              </button>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
              {igAccount && (
                <>
                  <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-sm bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                        <Camera className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-title text-title-md text-light-on-surface">Instagram</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {igAccount.handle}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {creator.followersDisplay}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        Avg. Reel Views
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {igAccount.avgViewsDisplay}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        Engagement
                      </p>
                      <p className="font-mono text-mono-sm text-success tabular-nums">
                        {igAccount.engagementRate}%
                      </p>
                    </div>
                  </div>
                </>
              )}

              {ytAccount && (
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-sm bg-light-surface-container text-light-primary inline-flex items-center justify-center">
                      <Youtube className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">YouTube</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {ytAccount.accountName}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {ytAccount.followersDisplay}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Active Campaigns & Deliverables Section */}
      {(focusSection === 'all' || focusSection === 'deliverables') && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Active campaigns &amp; deliverables
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {acceptedCollabs.length} active collaboration{acceptedCollabs.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Campaign &amp; Brand
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Deliverables
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Agreed Fee
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Deliverable Status
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {acceptedCollabs.map((collab) => (
                  <tr key={collab.id} className="hover:bg-light-surface-container-low">
                    <td className="px-4 py-3">
                      <p className="font-body text-body-md text-light-on-surface font-semibold">
                        {collab.campaignTitle}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {collab.businessName} · {collab.businessCity}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                      {collab.deliverablesSummary}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {collab.offerDisplay}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={collab.deliverableStatus || 'Not Submitted'}
                        showIcon={collab.deliverableStatus === 'Approved'}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {collab.deliverableStatus === 'Approved' ? (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenSubmit(collab)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>
                            {collab.deliverableStatus === 'Submitted'
                              ? 'Update link'
                              : 'Submit link'}
                          </span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Brief Inspection Modal */}
      <Modal
        open={Boolean(briefModalReq)}
        onClose={() => setBriefModalReq(null)}
        title={briefModalReq?.campaignTitle || 'Collaboration brief'}
      >
        {briefModalReq && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                From <strong className="text-light-on-surface">{briefModalReq.businessName}</strong> ·{' '}
                {briefModalReq.businessCity}
              </p>
              <StatusBadge label={briefModalReq.offerDisplay} />
            </div>
            <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                Requested deliverables
              </p>
              <p className="font-body text-body-md text-light-on-surface">
                {briefModalReq.deliverablesSummary}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setBriefModalReq(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Close
              </button>
              {briefModalReq.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => {
                    respondToRequest(briefModalReq.id, 'Accepted');
                    setBriefModalReq(null);
                  }}
                  className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                >
                  Accept offer
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Deliverable URL Modal */}
      <Modal
        open={Boolean(submitModalReq)}
        onClose={() => setSubmitModalReq(null)}
        title="Submit deliverable link"
        maxWidthClass="max-w-md"
      >
        {submitModalReq && (
          <form onSubmit={handleConfirmDeliverable} className="flex flex-col gap-3">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Campaign:{' '}
              <strong className="text-light-on-surface">{submitModalReq.campaignTitle}</strong>
            </p>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Published Reel / Video URL
              </span>
              <input
                type="url"
                required
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://instagram.com/reel/..."
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setSubmitModalReq(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Submit deliverable
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
};
