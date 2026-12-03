import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  LineChart,
  Megaphone,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { AdminTab, VerificationQueueItem } from '../../types/marketplace';
import { SidebarShell, SidebarNavItem } from '../../components/common/SidebarShell';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const AdminConsolePage: React.FC = () => {
  const {
    adminTab,
    setAdminTab,
    verificationQueue,
    directoryUsers,
    campaigns,
    requests,
    auditLogs,
    verifyQueueItem,
    toggleDirectoryUserStatus,
    moderateCampaign,
    resetDemoData,
    signOut,
  } = useMarketplace();

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'Business' | 'Influencer'>('all');
  const [inspectItem, setInspectItem] = useState<VerificationQueueItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const pendingQueueCount = verificationQueue.filter((v) => v.status === 'Pending').length;
  const verifiedCreatorsCount =
    612 +
    verificationQueue.filter((v) => v.role === 'Influencer' && v.status === 'Verified').length;
  const registeredBusinessesCount =
    184 +
    verificationQueue.filter((v) => v.role === 'Business' && v.status === 'Verified').length;
  const activeCampaignsCount =
    43 + campaigns.filter((c) => c.status === 'Live' || c.status === 'Recruiting').length;

  const decidedRequests = requests.filter(
    (r) => r.status === 'Accepted' || r.status === 'Declined'
  );
  const acceptedCount = requests.filter((r) => r.status === 'Accepted').length;
  const acceptanceRate =
    decidedRequests.length > 0
      ? ((acceptedCount / decidedRequests.length) * 100).toFixed(1)
      : '71.4';

  const filteredDirectory = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return directoryUsers.filter((u) => {
      const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [directoryUsers, userSearch, userRoleFilter]);

  const navItems: SidebarNavItem[] = [
    {
      id: 'queue',
      label: 'Verification queue',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badgeCount: pendingQueueCount,
    },
    {
      id: 'users',
      label: 'Users directory',
      icon: <Users className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'campaigns',
      label: 'Campaign monitor',
      icon: <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'analytics',
      label: 'Platform analytics',
      icon: <LineChart className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={resetDemoData}
        title="Reset demo state"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm whitespace-nowrap"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Reset data</span>
      </button>
      <span className="font-label text-label-sm px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant whitespace-nowrap shrink-0">
        India Ops · Live
      </span>
    </div>
  );

  const hubStats = [
    { city: 'Mumbai', share: 31 },
    { city: 'Bengaluru', share: 24 },
    { city: 'Delhi NCR', share: 19 },
    { city: 'Pune', share: 9 },
    { city: 'Jaipur', share: 7 },
  ];

  return (
    <SidebarShell
      navItems={navItems}
      activeId={adminTab}
      onSelectNav={(id) => setAdminTab(id as AdminTab)}
      navAriaLabel="Admin navigation"
      pageTitle="Admin console"
      headerActions={headerActions}
      userTitle="Raghavendra Rao"
      userSubtitle="Platform Admin"
      onSignOut={signOut}
    >
      {/* 4 Platform KPIs */}
      <section
        aria-label="Platform analytics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Registered businesses
            </span>
            <Store className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {registeredBusinessesCount}
            </span>
            <span className="font-body text-body-sm text-success">+14 this week</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Verified creators
            </span>
            <BadgeCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {verifiedCreatorsCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Across 18 cities
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Active campaigns
            </span>
            <Megaphone className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {activeCampaignsCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              62% Paid · 38% Barter
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Request acceptance
            </span>
            <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
          </header>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {acceptanceRate}%
            </span>
            <span className="font-body text-body-sm text-success">Healthy liquidity</span>
          </div>
        </article>
      </section>

      {/* Panel 1: Verification Queue */}
      {adminTab === 'queue' && (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Pending verification queue
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Review GST/business registration or creator social handles before granting verified
              status.
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Applicant
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Role
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Proof / Handle
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                  >
                    Submitted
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
                {verificationQueue.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-100"
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectItem(item);
                          setRejectReason('');
                        }}
                        className="text-left group"
                      >
                        <p className="font-body text-body-md text-light-on-surface font-semibold group-hover:text-light-primary">
                          {item.applicantName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {item.subtitle}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={item.role} />
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface">
                      {item.proofOrHandle}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                      {item.submittedAtLabel}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectItem(item);
                              setRejectReason('');
                            }}
                            className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface whitespace-nowrap"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyQueueItem(item.id, 'Rejected')}
                            className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-error-container hover:text-light-on-error-container whitespace-nowrap"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyQueueItem(item.id, 'Verified')}
                            className="px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
                          >
                            Verify account
                          </button>
                        </div>
                      ) : (
                        <StatusBadge label={item.status} showIcon />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Panel 2: Users Directory */}
      {adminTab === 'users' && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-title text-title-lg text-light-on-surface">Users directory</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user or city..."
                  className="pl-9 pr-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) =>
                  setUserRoleFilter(e.target.value as 'all' | 'Business' | 'Influencer')
                }
                aria-label="Filter users by role"
                className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
              >
                <option value="all">All roles</option>
                <option value="Business">Businesses</option>
                <option value="Influencer">Influencers</option>
              </select>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    User
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Role
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    City
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Status
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {filteredDirectory.map((u) => (
                  <tr key={u.id} className="hover:bg-light-surface-container-low">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-light-on-surface">{u.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {u.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={u.role} />
                    </td>
                    <td className="px-4 py-3 text-light-on-surface-variant">{u.city}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleDirectoryUserStatus(u.id)}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        {u.status === 'Suspended' ? 'Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Panel 3: Campaign Monitor */}
      {adminTab === 'campaigns' && (
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-light-on-surface">Campaign monitor</h2>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Campaign
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Business
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Model &amp; Budget
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                    Status
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                    Moderation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {campaigns.map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-light-surface-container-low">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-light-on-surface">{cmp.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {cmp.platformLine}
                      </p>
                    </td>
                    <td className="px-4 py-3">{cmp.businessName}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm tabular-nums">
                      {cmp.model} · {cmp.budgetDisplay}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={cmp.moderationStatus} showIcon />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {cmp.moderationStatus === 'Flagged' ? (
                        <button
                          type="button"
                          onClick={() => moderateCampaign(cmp.id, 'Verified')}
                          className="px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                        >
                          Approve &amp; resume
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateCampaign(cmp.id, 'Flagged')}
                          className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-error-container hover:text-light-on-error-container whitespace-nowrap"
                        >
                          Flag &amp; pause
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

      {/* Panel 4: Platform Analytics & Audit Log */}
      {adminTab === 'analytics' && (
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
              <h3 className="font-title text-title-md text-light-on-surface">
                Top creator hubs (India)
              </h3>
              <div className="flex flex-col gap-2.5">
                {hubStats.map((hub) => (
                  <div key={hub.city} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-body-sm">
                      <span className="text-light-on-surface">{hub.city}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {hub.share}%
                      </span>
                    </div>
                    <div className="h-2 rounded-sm bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-full bg-light-primary rounded-sm"
                        style={{ width: `${hub.share * 2.5}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Collaboration mix
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  62% Paid campaigns (avg ₹16,500) · 38% Barter product gifting campaigns across
                  Skincare, Fashion, Tech, and Fitness niches.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Avg. creator response
                  </p>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    14.2h
                  </p>
                </div>
                <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Verified SLA
                  </p>
                  <p className="font-mono text-mono-lg text-success tabular-nums">98.4%</p>
                </div>
              </div>
            </article>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-lg text-light-on-surface">
              Audit &amp; operational activity log
            </h3>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                      Timestamp
                    </th>
                    <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                      Actor
                    </th>
                    <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                      Action
                    </th>
                    <th className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase">
                      Target Entity
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-2.5 text-light-on-surface font-semibold">
                        {log.actor}
                      </td>
                      <td className="px-4 py-2.5 text-light-on-surface-variant">{log.action}</td>
                      <td className="px-4 py-2.5 text-light-on-surface">{log.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Verification Inspection Modal */}
      <Modal
        open={Boolean(inspectItem)}
        onClose={() => setInspectItem(null)}
        title={inspectItem ? `Inspect ${inspectItem.applicantName}` : 'Inspect applicant'}
        maxWidthClass="max-w-md"
      >
        {inspectItem && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <StatusBadge label={inspectItem.role} />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Submitted {inspectItem.submittedAtLabel}
              </span>
            </div>
            <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                Submitted proof / social handle
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface">
                {inspectItem.proofOrHandle}
              </p>
            </div>
            <div>
              <p className="font-label text-label-lg text-light-on-surface mb-1">
                Verification notes
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {inspectItem.notes}
              </p>
            </div>
            {inspectItem.status === 'Pending' && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Optional rejection note / reviewer remark
                </span>
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g., Please upload clear GST certificate"
                  className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-sm bg-light-surface-container-lowest"
                />
              </label>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Close
              </button>
              {inspectItem.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      verifyQueueItem(inspectItem.id, 'Rejected', rejectReason);
                      setInspectItem(null);
                    }}
                    className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-error font-label text-label-lg hover:bg-light-error-container"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      verifyQueueItem(inspectItem.id, 'Verified');
                      setInspectItem(null);
                    }}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                  >
                    Verify account
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </SidebarShell>
  );
};
