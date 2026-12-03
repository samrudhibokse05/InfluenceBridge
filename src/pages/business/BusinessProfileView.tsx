import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const BusinessProfileView: React.FC = () => {
  const { businessProfile, updateBusinessProfile, setBusinessTab } = useMarketplace();

  const [brandName, setBrandName] = useState(businessProfile.brandName);
  const [category, setCategory] = useState(businessProfile.category);
  const [cityState, setCityState] = useState(businessProfile.cityState);
  const [gstinOrUdyam, setGstinOrUdyam] = useState(businessProfile.gstinOrUdyam);
  const [website, setWebsite] = useState(businessProfile.website);
  const [instagramHandle, setInstagramHandle] = useState(businessProfile.instagramHandle);
  const [bio, setBio] = useState(businessProfile.bio);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessProfile({
      brandName: brandName.trim() || businessProfile.brandName,
      category,
      cityState: cityState.trim(),
      gstinOrUdyam: gstinOrUdyam.trim(),
      website: website.trim(),
      instagramHandle: instagramHandle.trim(),
      bio: bio.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-4xl w-full mx-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4"
      >
        <div className="border-b border-light-outline-variant pb-3">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Company &amp; verification details
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Shown to creators when you send paid or barter collaboration invites.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Brand name</span>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            >
              <option value="Skincare & Personal Care">Skincare &amp; Personal Care</option>
              <option value="Fashion & Apparel">Fashion &amp; Apparel</option>
              <option value="Food & Beverage">Food &amp; Beverage</option>
              <option value="Consumer Tech">Consumer Tech</option>
              <option value="Home & Lifestyle">Home &amp; Lifestyle</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              City &amp; state
            </span>
            <input
              type="text"
              value={cityState}
              onChange={(e) => setCityState(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              GSTIN / Udyam ID
            </span>
            <input
              type="text"
              value={gstinOrUdyam}
              onChange={(e) => setGstinOrUdyam(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono text-mono-sm bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Website</span>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              Instagram handle
            </span>
            <input
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">Brand bio</span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-md bg-light-surface-container-lowest"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-success">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Profile changes saved.
            </span>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setBusinessTab('overview')}
              className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Back to overview
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Save changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
