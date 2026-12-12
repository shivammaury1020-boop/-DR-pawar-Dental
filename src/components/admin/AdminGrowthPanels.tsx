import React, { useState } from 'react';
import { Check, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { BlogPostItem, CampaignItem, TestimonialItem } from '../../types/site';
import { BLOG_CATEGORIES } from '../../shared/validation';
import { CLINIC_IMAGES } from '../../shared/seedData';

/* ============================================================================
 * 1. TESTIMONIALS MANAGER
 * ============================================================================ */
interface TestimonialsManagerProps {
  testimonials: TestimonialItem[];
  onSaved: () => Promise<void>;
}

export function TestimonialsManager({ testimonials, onSaved }: TestimonialsManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [patientName, setPatientName] = useState('');
  const [treatmentName, setTreatmentName] = useState('');
  const [quote, setQuote] = useState('');
  const [visitDateLabel, setVisitDateLabel] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [source, setSource] = useState('Verified Patient');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setPatientName('');
    setTreatmentName('');
    setQuote('');
    setVisitDateLabel('');
    setVideoUrl('');
    setSource('Verified Patient');
    setIsPublished(true);
  };

  const startEdit = (item: TestimonialItem) => {
    setEditingId(item.id);
    setPatientName(item.patientName);
    setTreatmentName(item.treatmentName);
    setQuote(item.quote);
    setVisitDateLabel(item.visitDateLabel);
    setVideoUrl(item.videoUrl);
    setSource(item.source);
    setIsPublished(item.isPublished);
    setMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const url = editingId
        ? `/api/admin/testimonials/${editingId}`
        : '/api/admin/testimonials';
      const res = await authFetch(url, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          patientName,
          treatmentName,
          quote,
          visitDateLabel,
          videoUrl,
          source,
          isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save testimonial.');
      resetForm();
      await onSaved();
      setMessage(editingId ? 'Testimonial updated.' : 'Verified testimonial added.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unable to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: TestimonialItem) => {
    await authFetch(`/api/admin/testimonials/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...item, isPublished: !item.isPublished }),
    });
    await onSaved();
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    if (res.ok) await onSaved();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[2px] border border-[#E8E7E2] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E8E7E2]">
          <div>
            <h3 className="font-display font-medium text-base text-[#142B3B]">
              {editingId ? 'Edit Verified Patient Testimonial' : 'Add Genuine Patient Testimonial'}
            </h3>
            <p className="text-xs text-[#68747B] mt-0.5">
              Publish only authentic patient feedback approved with explicit patient consent.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#68747B] hover:text-[#142B3B] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Verified patient name"
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Treatment / Visit Type
            </label>
            <input
              type="text"
              value={treatmentName}
              onChange={(e) => setTreatmentName(e.target.value)}
              placeholder="e.g., Root Canal Treatment"
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Visit Month / Label
            </label>
            <input
              type="text"
              value={visitDateLabel}
              onChange={(e) => setVisitDateLabel(e.target.value)}
              placeholder="e.g., December 2026"
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Verified Patient Quote *
          </label>
          <textarea
            rows={3}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Exact patient feedback approved for publication..."
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Optional Video Testimonial URL (YouTube / Google Drive / HTTPS)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Source Label</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] bg-white"
            >
              <option value="Verified Patient">Verified Patient</option>
              <option value="Google Review">Google Review</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#142B3B] cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          <span>Publish immediately on public hospital website</span>
        </label>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
          >
            {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Testimonial'}</span>
          </button>
          {message && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#35726A]">
              <Check className="w-3.5 h-3.5" />
              {message}
            </span>
          )}
        </div>
      </form>

      <div className="bg-white rounded-[2px] border border-[#E8E7E2] divide-y divide-[#E8E7E2]">
        {testimonials.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#68747B]">
            No hospital testimonials stored yet. The public homepage links visitors directly to your
            official Google Business Profile until you publish verified reviews here.
          </div>
        ) : (
          testimonials.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-sm text-[#142B3B]">{item.patientName}</span>
                  <span className="text-[#68747B]">·</span>
                  <span className="text-[#35726A]">{item.treatmentName || item.source}</span>
                  <span
                    className={`px-2 py-0.5 text-[11px] rounded-[2px] border ${
                      item.isPublished
                        ? 'bg-[#F1F7F6] text-[#35726A] border-[#438C83]/30'
                        : 'bg-[#FAF9F6] text-[#68747B] border-[#E8E7E2]'
                    }`}
                  >
                    {item.isPublished ? 'Published' : 'Unpublished'}
                  </span>
                </div>
                <p className="text-sm text-[#525E65] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs">
                <button
                  type="button"
                  onClick={() => void togglePublish(item)}
                  className="text-[#35726A] hover:text-[#142B3B] font-medium cursor-pointer"
                >
                  {item.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex items-center gap-1 text-[#142B3B] hover:text-[#35726A] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1 text-red-700 hover:text-red-900 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. PROMOTIONAL CAMPAIGNS MANAGER
 * ============================================================================ */
interface CampaignsManagerProps {
  campaigns: CampaignItem[];
  onSaved: () => Promise<void>;
}

export function CampaignsManager({ campaigns, onSaved }: CampaignsManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [badgeLabel, setBadgeLabel] = useState('Hospital Offer');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Book Consultation');
  const [ctaUrl, setCtaUrl] = useState('#appointment');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setBadgeLabel('Hospital Offer');
    setSummary('');
    setDescription('');
    setCtaLabel('Book Consultation');
    setCtaUrl('#appointment');
    setStartDate('');
    setEndDate('');
    setIsActive(false);
  };

  const startEdit = (c: CampaignItem) => {
    setEditingId(c.id);
    setTitle(c.title);
    setBadgeLabel(c.badgeLabel);
    setSummary(c.summary);
    setDescription(c.description);
    setCtaLabel(c.ctaLabel);
    setCtaUrl(c.ctaUrl);
    setStartDate(c.startDate);
    setEndDate(c.endDate);
    setIsActive(c.isActive);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(
        editingId ? `/api/admin/campaigns/${editingId}` : '/api/admin/campaigns',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify({
            title,
            badgeLabel,
            summary,
            description,
            ctaLabel,
            ctaUrl,
            startDate,
            endDate,
            isActive,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save campaign.');
      reset();
      await onSaved();
      setFeedback(editingId ? 'Campaign updated.' : 'Campaign created.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save campaign.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CampaignItem) => {
    await authFetch(`/api/admin/campaigns/${c.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...c, isActive: !c.isActive }),
    });
    await onSaved();
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/admin/campaigns/${id}`, { method: 'DELETE' });
    if (res.ok) await onSaved();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[2px] border border-[#E8E7E2] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E8E7E2]">
          <div>
            <h3 className="font-display font-medium text-base text-[#142B3B]">
              {editingId ? 'Edit Promotional Campaign' : 'Create Hospital Promotional Campaign'}
            </h3>
            <p className="text-xs text-[#68747B] mt-0.5">
              Activate only for real hospital-approved dental check-up camps or verified patient
              offers. Inactive or expired campaigns stay hidden from the public website.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-[#68747B] hover:text-[#142B3B] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Campaign Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Preventive Oral Health Camp"
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Kicker Label</label>
            <input
              type="text"
              value={badgeLabel}
              onChange={(e) => setBadgeLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Headline Summary (shown before reveal) *
          </label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief factual summary of the hospital offer..."
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Revealed Offer Description & Terms *
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full details revealed when the patient clicks 'Reveal Offer Details'..."
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">CTA Button Text</label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">CTA Link</label>
            <input
              type="text"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              placeholder="#appointment or https://..."
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#142B3B] cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <span>Active (visible on homepage during valid date window)</span>
        </label>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
          >
            {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : editingId ? 'Save Campaign' : 'Create Campaign'}</span>
          </button>
          {feedback && <span className="text-xs text-[#35726A]">{feedback}</span>}
        </div>
      </form>

      <div className="bg-white rounded-[2px] border border-[#E8E7E2] divide-y divide-[#E8E7E2]">
        {campaigns.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#68747B]">
            No promotional campaigns configured. The public site remains clean with zero promotional
            banners until you activate a real offer here.
          </div>
        ) : (
          campaigns.map((c) => (
            <div
              key={c.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display font-medium text-sm text-[#142B3B]">{c.title}</h4>
                  <span
                    className={`px-2 py-0.5 text-[11px] rounded-[2px] border ${
                      c.isActive
                        ? 'bg-[#F1F7F6] text-[#35726A] border-[#438C83]/30'
                        : 'bg-[#FAF9F6] text-[#68747B] border-[#E8E7E2]'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {(c.startDate || c.endDate) && (
                    <span className="font-mono text-xs text-[#68747B] tabular-nums">
                      {c.startDate || 'Any'} → {c.endDate || 'Open'}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#525E65]">{c.summary}</p>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => void toggleActive(c)}
                  className="text-[#35726A] hover:text-[#142B3B] font-medium cursor-pointer"
                >
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="text-[#142B3B] hover:text-[#35726A] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(c.id)}
                  className="text-red-700 hover:text-red-900 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. BLOG & EDUCATION MANAGER
 * ============================================================================ */
interface BlogManagerProps {
  posts: BlogPostItem[];
  onSaved: () => Promise<void>;
}

export function BlogManager({ posts, onSaved }: BlogManagerProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(BLOG_CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string>(CLINIC_IMAGES.operatory);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setCategory(BLOG_CATEGORIES[0]);
    setExcerpt('');
    setContent('');
    setFeaturedImageUrl(CLINIC_IMAGES.operatory);
    setSeoTitle('');
    setSeoDescription('');
    setIsPublished(true);
  };

  const startEdit = (post: BlogPostItem) => {
    setEditingId(post.id);
    setTitle(post.title);
    setCategory(post.category);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setFeaturedImageUrl(post.featuredImageUrl);
    setSeoTitle(post.seoTitle);
    setSeoDescription(post.seoDescription);
    setIsPublished(post.isPublished);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(
        editingId ? `/api/admin/blog/${editingId}` : '/api/admin/blog',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify({
            title,
            category,
            excerpt,
            content,
            featuredImageUrl,
            seoTitle,
            seoDescription,
            isPublished,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save article.');
      reset();
      await onSaved();
      setFeedback(editingId ? 'Article updated.' : 'Article created.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (post: BlogPostItem) => {
    await authFetch(`/api/admin/blog/${post.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...post, isPublished: !post.isPublished }),
    });
    await onSaved();
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/admin/blog/${id}`, { method: 'DELETE' });
    if (res.ok) await onSaved();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[2px] border border-[#E8E7E2] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E8E7E2]">
          <div>
            <h3 className="font-display font-medium text-base text-[#142B3B]">
              {editingId ? 'Edit Dental Education Article' : 'Publish New Dental Education Article'}
            </h3>
            <p className="text-xs text-[#68747B] mt-0.5">
              Separate paragraphs with a blank line. Reading time is calculated automatically.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-[#68747B] hover:text-[#142B3B] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#525E65] mb-1">Article Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] bg-white"
            >
              {BLOG_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Short Excerpt *</label>
          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Article Body (plain text paragraphs separated by blank lines) *
          </label>
          <textarea
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Featured Image URL
            </label>
            <input
              type="text"
              value={featuredImageUrl}
              onChange={(e) => setFeaturedImageUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">SEO Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              SEO Meta Description
            </label>
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#142B3B] cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          <span>Published on /blog</span>
        </label>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
          >
            {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : editingId ? 'Save Article' : 'Publish Article'}</span>
          </button>
          {feedback && <span className="text-xs text-[#35726A]">{feedback}</span>}
        </div>
      </form>

      <div className="bg-white rounded-[2px] border border-[#E8E7E2] divide-y divide-[#E8E7E2]">
        {posts.map((post) => (
          <div
            key={post.id}
            className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#35726A] font-medium">{post.category}</span>
                <span className="text-[#68747B]">·</span>
                <span className="font-mono text-[#68747B]">{post.readingTimeMinutes} min</span>
                <span
                  className={`px-2 py-0.5 text-[11px] rounded-[2px] border ${
                    post.isPublished
                      ? 'bg-[#F1F7F6] text-[#35726A] border-[#438C83]/30'
                      : 'bg-[#FAF9F6] text-[#68747B] border-[#E8E7E2]'
                  }`}
                >
                  {post.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <h4 className="mt-1 font-display font-medium text-sm text-[#142B3B]">{post.title}</h4>
              <p className="mt-1 text-xs text-[#68747B] line-clamp-1">{post.excerpt}</p>
            </div>
            <div className="flex items-center gap-3 text-xs shrink-0">
              <button
                type="button"
                onClick={() => void togglePublish(post)}
                className="text-[#35726A] hover:text-[#142B3B] font-medium cursor-pointer"
              >
                {post.isPublished ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => startEdit(post)}
                className="text-[#142B3B] hover:text-[#35726A] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(post.id)}
                className="text-red-700 hover:text-red-900 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
