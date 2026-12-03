import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Campaign, CampaignStatus, CollaborationModel } from '../../types/marketplace';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const CampaignsManagementView: React.FC = () => {
  const {
    campaigns,
    businessProfile,
    createCampaign,
    updateCampaignStatus,
    updateCampaign,
    setBusinessTab,
  } = useMarketplace();

  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newModel, setNewModel] = useState<CollaborationModel>('Paid');
  const [newBudget, setNewBudget] = useState('');
  const [newDeliverables, setNewDeliverables] = useState('');
  const [newPlatformLine, setNewPlatformLine] = useState('Instagram · Ends 30 Dec');
  const [newBriefNotes, setNewBriefNotes] = useState('');
  const [newAsDraft, setNewAsDraft] = useState(false);

  const brandCampaigns = useMemo(
    () =>
      campaigns.filter(
        (c) => c.businessId === businessProfile.id || c.businessName === businessProfile.brandName
      ),
    [campaigns, businessProfile]
  );

  const counts = useMemo(
    () => ({
      all: brandCampaigns.length,
      Live: brandCampaigns.filter((c) => c.status === 'Live').length,
      Recruiting: brandCampaigns.filter((c) => c.status === 'Recruiting').length,
      Draft: brandCampaigns.filter((c) => c.status === 'Draft').length,
      Completed: brandCampaigns.filter((c) => c.status === 'Completed').length,
    }),
    [brandCampaigns]
  );

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brandCampaigns.filter((c) => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.deliverables.toLowerCase().includes(q) ||
        c.platformLine.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [brandCampaigns, statusFilter, searchQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createCampaign({
      title: newTitle.trim(),
      model: newModel,
      budgetDisplay: newBudget.trim() || '₹25,000',
      deliverables: newDeliverables.trim() || '1 Instagram Reel + 2 Stories (0/5)',
      platformLine: newPlatformLine.trim() || 'Instagram · Active brief',
      briefNotes: newBriefNotes.trim() || 'Creator brief managed via InfluenceBridge.',
      status: newAsDraft ? 'Draft' : 'Recruiting',
    });
    setNewTitle('');
    setNewBudget('');
    setNewDeliverables('');
    setNewBriefNotes('');
    setNewAsDraft(false);
    setCreateOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    updateCampaign(editingCampaign.id, {
      title: editingCampaign.title,
      model: editingCampaign.model,
      budgetDisplay: editingCampaign.budgetDisplay,
      deliverables: editingCampaign.deliverables,
      briefNotes: editingCampaign.briefNotes,
      status: editingCampaign.status,
    });
    setEditingCampaign(null);
  };

  return (
    <>
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter campaigns by status">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'Live', label: `Live (${counts.Live})` },
              { key: 'Recruiting', label: `Recruiting (${counts.Recruiting})` },
              { key: 'Draft', label: `Draft (${counts.Draft})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBusinessTab('discovery')}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Find creators</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">New campaign</span>
          </button>
        </div>
      </div>

      {/* Search & Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex items-center w-full sm:w-80">
          <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-9 pr-3 py-1.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline"
          />
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Showing {filteredCampaigns.length} campaign{filteredCampaigns.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Campaigns Table */}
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
                Deliverables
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
              <th
                scope="col"
                className="px-4 py-2.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filteredCampaigns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant mb-3">
                    No campaigns found for this filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className="px-3.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg"
                  >
                    Create first campaign
                  </button>
                </td>
              </tr>
            ) : (
              filteredCampaigns.map((cmp) => (
                <tr
                  key={cmp.id}
                  className="hover:bg-light-surface-container-low transition-colors duration-100"
                >
                  <td className="px-4 py-3">
                    <p className="font-body text-body-md text-light-on-surface font-semibold">
                      {cmp.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {cmp.platformLine}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={cmp.model} />
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                    {cmp.deliverables}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {cmp.budgetDisplay}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={cmp.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCampaign(cmp)}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        Edit brief
                      </button>
                      {cmp.status === 'Draft' ? (
                        <button
                          type="button"
                          onClick={() => updateCampaignStatus(cmp.id, 'Recruiting')}
                          className="px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setBusinessTab('discovery')}
                          className="px-2.5 py-1 rounded-sm border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                        >
                          Invite creators
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Campaign Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new campaign"
      >
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Campaign title
            </span>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Summer SPF Gel Launch"
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Collaboration model
              </span>
              <select
                value={newModel}
                onChange={(e) => setNewModel(e.target.value as CollaborationModel)}
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              >
                <option value="Paid">Paid</option>
                <option value="Barter">Barter</option>
                <option value="Paid + Barter">Paid + Barter</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Total budget (₹)
              </span>
              <input
                type="text"
                required
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                placeholder="₹25,000"
                className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Deliverables &amp; slots
            </span>
            <input
              type="text"
              required
              value={newDeliverables}
              onChange={(e) => setNewDeliverables(e.target.value)}
              placeholder="e.g., 1 Instagram Reel + 2 Stories (0/6 creators)"
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Platform &amp; timeline
            </span>
            <input
              type="text"
              value={newPlatformLine}
              onChange={(e) => setNewPlatformLine(e.target.value)}
              placeholder="Instagram · Ends 30 Dec"
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              Campaign brief notes
            </span>
            <textarea
              rows={2}
              value={newBriefNotes}
              onChange={(e) => setNewBriefNotes(e.target.value)}
              placeholder="Key talking points, hashtags, or product shipping guidelines..."
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant">
            <input
              type="checkbox"
              checked={newAsDraft}
              onChange={(e) => setNewAsDraft(e.target.checked)}
              className="rounded-sm border-light-outline-variant text-light-primary"
            />
            <span>Save as Draft instead of publishing immediately</span>
          </label>
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              {newAsDraft ? 'Save draft' : 'Publish campaign'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Brief Modal */}
      <Modal
        open={Boolean(editingCampaign)}
        onClose={() => setEditingCampaign(null)}
        title="Edit campaign brief"
      >
        {editingCampaign && (
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Campaign title
              </span>
              <input
                type="text"
                required
                value={editingCampaign.title}
                onChange={(e) =>
                  setEditingCampaign({ ...editingCampaign, title: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Status</span>
                <select
                  value={editingCampaign.status}
                  onChange={(e) =>
                    setEditingCampaign({
                      ...editingCampaign,
                      status: e.target.value as CampaignStatus,
                    })
                  }
                  className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
                >
                  <option value="Live">Live</option>
                  <option value="Recruiting">Recruiting</option>
                  <option value="Draft">Draft</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Budget</span>
                <input
                  type="text"
                  value={editingCampaign.budgetDisplay}
                  onChange={(e) =>
                    setEditingCampaign({ ...editingCampaign, budgetDisplay: e.target.value })
                  }
                  className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Deliverables
              </span>
              <input
                type="text"
                value={editingCampaign.deliverables}
                onChange={(e) =>
                  setEditingCampaign({ ...editingCampaign, deliverables: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                Brief instructions
              </span>
              <textarea
                rows={3}
                value={editingCampaign.briefNotes}
                onChange={(e) =>
                  setEditingCampaign({ ...editingCampaign, briefNotes: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Save brief
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
};
