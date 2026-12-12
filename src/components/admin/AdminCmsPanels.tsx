import React, { useState } from 'react';
import { Check, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type {
  DoctorProfile,
  GalleryItem,
  SiteSettings,
  TreatmentItem,
} from '../../types/site';
import type {
  ClinicStat,
  ClinicTiming,
  ProcedureStep,
  TreatmentFaq,
  TreatmentOption,
} from '../../shared/seedData';
import { ClinicImage } from '../ClinicImage';

/* ============================================================================
 * 1. FULL TREATMENTS CMS (Add, Edit All Sections, Publish/Unpublish, Delete)
 * ============================================================================ */
interface TreatmentsEditorProps {
  treatments: TreatmentItem[];
  onSaved: () => Promise<void>;
}

export function TreatmentsEditor({ treatments, onSaved }: TreatmentsEditorProps) {
  const [creatingNew, setCreatingNew] = useState(false);
  const [selectedId, setSelectedId] = useState<number>(treatments[0]?.id || 0);
  const current = creatingNew
    ? null
    : treatments.find((t) => t.id === selectedId) || treatments[0] || null;

  const [title, setTitle] = useState(current?.title || '');
  const [category, setCategory] = useState(current?.category || 'Restorative');
  const [shortDescription, setShortDescription] = useState(current?.shortDescription || '');
  const [overview, setOverview] = useState(current?.overview || '');
  const [benefitsText, setBenefitsText] = useState((current?.benefits || []).join('\n'));
  const [options, setOptions] = useState<TreatmentOption[]>(current?.options || []);
  const [procedureSteps, setProcedureSteps] = useState<ProcedureStep[]>(
    current?.procedureSteps || [],
  );
  const [recoveryNotes, setRecoveryNotes] = useState(current?.recoveryNotes || '');
  const [suitabilityNotes, setSuitabilityNotes] = useState(current?.suitabilityNotes || '');
  const [faqs, setFaqs] = useState<TreatmentFaq[]>(current?.faqs || []);
  const [seoTitle, setSeoTitle] = useState(current?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(current?.seoDescription || '');
  const [imageUrl, setImageUrl] = useState(current?.imageUrl || '');
  const [isActive, setIsActive] = useState(current?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectTreatment = (item: TreatmentItem) => {
    setCreatingNew(false);
    setSelectedId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setShortDescription(item.shortDescription);
    setOverview(item.overview);
    setBenefitsText((item.benefits || []).join('\n'));
    setOptions(item.options || []);
    setProcedureSteps(item.procedureSteps || []);
    setRecoveryNotes(item.recoveryNotes || '');
    setSuitabilityNotes(item.suitabilityNotes || '');
    setFaqs(item.faqs || []);
    setSeoTitle(item.seoTitle || '');
    setSeoDescription(item.seoDescription || '');
    setImageUrl(item.imageUrl || '');
    setIsActive(item.isActive);
    setFeedback(null);
  };

  const startNewTreatment = () => {
    setCreatingNew(true);
    setTitle('');
    setCategory('Restorative');
    setShortDescription('');
    setOverview('');
    setBenefitsText('');
    setOptions([{ name: '', description: '' }]);
    setProcedureSteps([{ title: '', detail: '' }]);
    setRecoveryNotes('');
    setSuitabilityNotes('');
    setFaqs([{ q: '', a: '' }]);
    setSeoTitle('');
    setSeoDescription('');
    setImageUrl('');
    setIsActive(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const benefits = benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const url = creatingNew
        ? '/api/admin/treatments'
        : `/api/admin/treatments/${current?.id}`;
      const res = await authFetch(url, {
        method: creatingNew ? 'POST' : 'PUT',
        body: JSON.stringify({
          title,
          category,
          shortDescription,
          overview,
          benefits,
          options: options.filter((o) => o.name.trim()),
          procedureSteps: procedureSteps.filter((s) => s.title.trim()),
          recoveryNotes,
          suitabilityNotes,
          faqs: faqs.filter((f) => f.q.trim() && f.a.trim()),
          seoTitle,
          seoDescription,
          imageUrl,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save treatment.');
      await onSaved();
      if (creatingNew && data.treatment) {
        selectTreatment(data.treatment as TreatmentItem);
      }
      setFeedback(creatingNew ? 'New treatment created.' : 'Treatment updated and published.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save treatment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!current) return;
    const res = await authFetch(`/api/admin/treatments/${current.id}`, { method: 'DELETE' });
    if (res.ok) {
      await onSaved();
      const next = treatments.find((t) => t.id !== current.id);
      if (next) selectTreatment(next);
      else startNewTreatment();
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-white rounded-[2px] border border-[#E8E7E2] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E8E7E2] bg-[#FAF9F6] flex items-center justify-between gap-2">
          <h3 className="font-display font-medium text-sm text-[#142B3B]">
            Treatments ({treatments.length})
          </h3>
          <button
            type="button"
            onClick={startNewTreatment}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
        <div className="divide-y divide-[#E8E7E2] max-h-[680px] overflow-y-auto">
          {treatments.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTreatment(t)}
              className={`w-full text-left px-4 py-3 text-sm transition-colors cursor-pointer ${
                !creatingNew && t.id === current?.id
                  ? 'bg-[#FAF9F6] text-[#142B3B] font-medium border-l-2 border-[#438C83]'
                  : 'text-[#525E65] hover:bg-[#FAF9F6]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">{t.title}</span>
                <span className="text-[11px] text-[#68747B] shrink-0">
                  {t.isActive ? t.category : 'Hidden'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white rounded-[2px] border border-[#E8E7E2] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E8E7E2]">
          <h3 className="font-display font-medium text-base text-[#142B3B]">
            {creatingNew ? 'Add New Dental Treatment' : `Edit: ${current?.title || ''}`}
          </h3>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#142B3B] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Published on Public Site</span>
            </label>
            {!creatingNew && current && (
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-900 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Treatment Title *
            </label>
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
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Short Directory Description *
          </label>
          <textarea
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Treatment Overview / Clinical Introduction *
          </label>
          <textarea
            rows={3}
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Clinical Benefits (one benefit per line)
          </label>
          <textarea
            rows={4}
            value={benefitsText}
            onChange={(e) => setBenefitsText(e.target.value)}
            placeholder="Preserves neighbouring teeth..."
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>

        {/* Treatment Options */}
        <div className="pt-2 border-t border-[#E8E7E2] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#142B3B]">Available Treatment Options</span>
            <button
              type="button"
              onClick={() => setOptions([...options, { name: '', description: '' }])}
              className="text-xs text-[#35726A] hover:text-[#142B3B] font-medium cursor-pointer"
            >
              + Add Option
            </button>
          </div>
          {options.map((opt, idx) => (
            <div key={idx} className="grid sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={opt.name}
                onChange={(e) => {
                  const next = [...options];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setOptions(next);
                }}
                placeholder="Option name"
                className="sm:col-span-4 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
              />
              <input
                type="text"
                value={opt.description}
                onChange={(e) => {
                  const next = [...options];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setOptions(next);
                }}
                placeholder="Clinical description"
                className="sm:col-span-7 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
              />
              <button
                type="button"
                onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                className="sm:col-span-1 text-xs text-red-700 cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* Recovery & Suitability */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8E7E2]">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Recovery & Aftercare Notes
            </label>
            <textarea
              rows={3}
              value={recoveryNotes}
              onChange={(e) => setRecoveryNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Suitability Considerations
            </label>
            <textarea
              rows={3}
              value={suitabilityNotes}
              onChange={(e) => setSuitabilityNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        {/* Treatment FAQs */}
        <div className="pt-2 border-t border-[#E8E7E2] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#142B3B]">Treatment FAQs</span>
            <button
              type="button"
              onClick={() => setFaqs([...faqs, { q: '', a: '' }])}
              className="text-xs text-[#35726A] hover:text-[#142B3B] font-medium cursor-pointer"
            >
              + Add FAQ
            </button>
          </div>
          {faqs.map((faq, idx) => (
            <div key={idx} className="grid sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={faq.q}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx] = { ...next[idx], q: e.target.value };
                  setFaqs(next);
                }}
                placeholder="Question"
                className="sm:col-span-5 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
              />
              <input
                type="text"
                value={faq.a}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx] = { ...next[idx], a: e.target.value };
                  setFaqs(next);
                }}
                placeholder="Hospital-approved answer"
                className="sm:col-span-6 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
              />
              <button
                type="button"
                onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                className="sm:col-span-1 text-xs text-red-700 cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* SEO & Image */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-[#E8E7E2]">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Image URL (Optional)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/src/assets/images/..."
              className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">SEO Page Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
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
              className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>
              {saving ? 'Saving...' : creatingNew ? 'Create Treatment' : 'Save Treatment'}
            </span>
          </button>
          {feedback && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#35726A]">
              <Check className="w-3.5 h-3.5" />
              {feedback}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * 2. DOCTOR PROFILE EDITOR
 * ============================================================================ */
interface DoctorEditorProps {
  doctor: DoctorProfile;
  onSaved: () => Promise<void>;
}

export function DoctorEditor({ doctor, onSaved }: DoctorEditorProps) {
  const [form, setForm] = useState({ ...doctor });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/doctor/${doctor.id}`, {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update doctor profile.');
      await onSaved();
      setFeedback('Doctor profile updated.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save doctor profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-[2px] border border-[#E8E7E2] p-6 max-w-3xl space-y-4"
    >
      <div className="pb-3 border-b border-[#E8E7E2]">
        <h3 className="font-display font-medium text-base text-[#142B3B]">
          Doctor Profile Information
        </h3>
        <p className="text-xs text-[#68747B] mt-0.5">
          Update verified qualifications, specialisation, registration number, and biography for Dr.
          Tarun Pawar.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Doctor Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Role / Title</label>
          <input
            type="text"
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Verified Qualifications (e.g., BDS, MDS)
          </label>
          <input
            type="text"
            value={form.qualifications}
            onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Specialisation</label>
          <input
            type="text"
            value={form.specialisation}
            onChange={(e) => setForm({ ...form, specialisation: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Clinical Experience
          </label>
          <input
            type="text"
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Dental Council Registration
          </label>
          <input
            type="text"
            value={form.registrationNote}
            onChange={(e) => setForm({ ...form, registrationNote: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525E65] mb-1">
          Professional Introduction
        </label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525E65] mb-1">
          Verification Disclaimer Note (clear once credentials are verified)
        </label>
        <input
          type="text"
          value={form.verificationNote}
          onChange={(e) => setForm({ ...form, verificationNote: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
        />
      </div>

      <div className="pt-2 flex items-center justify-between gap-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Doctor Profile'}</span>
        </button>
        {feedback && <span className="text-xs font-medium text-[#35726A]">{feedback}</span>}
      </div>
    </form>
  );
}

/* ============================================================================
 * 3. GALLERY & BEFORE/AFTER MANAGER
 * ============================================================================ */
interface GalleryManagerProps {
  gallery: GalleryItem[];
  onSaved: () => Promise<void>;
}

export function GalleryManager({ gallery, onSaved }: GalleryManagerProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Before & After Comparison');
  const [caption, setCaption] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [afterImageUrl, setAfterImageUrl] = useState('');
  const [consentVerified, setConsentVerified] = useState(false);
  const [isIllustrative, setIsIllustrative] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Inline edit / image replacement state for any existing item (including illustrative demo comparisons)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editBeforeImageUrl, setEditBeforeImageUrl] = useState('');
  const [editAfterImageUrl, setEditAfterImageUrl] = useState('');
  const [editConsentVerified, setEditConsentVerified] = useState(false);
  const [editIsIllustrative, setEditIsIllustrative] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const handleFileRead = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only PNG, JPEG, or WebP images are supported.');
      return;
    }
    if (file.size > 1_500_000) {
      setError('Image must be smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditing = (item: GalleryItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditCaption(item.caption);
    setEditBeforeImageUrl(item.beforeImageUrl);
    setEditAfterImageUrl(item.afterImageUrl);
    setEditConsentVerified(item.consentVerified);
    setEditIsIllustrative(item.isIllustrative);
    setError(null);
    setSuccessMessage(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent, id: number) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    if (!editTitle.trim() || !editBeforeImageUrl.trim()) {
      setError('Title and before/primary image are required.');
      return;
    }
    setSavingEdit(true);
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          caption: editCaption,
          beforeImageUrl: editBeforeImageUrl,
          afterImageUrl: editAfterImageUrl.trim() || editBeforeImageUrl.trim(),
          consentVerified: editConsentVerified,
          isIllustrative: editIsIllustrative,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update gallery item.');
      setEditingId(null);
      setSuccessMessage('Gallery images and metadata updated successfully.');
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update gallery item.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    if (!title.trim() || !beforeImageUrl.trim()) {
      setError('Title and primary/before image are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          caption,
          beforeImageUrl,
          afterImageUrl: afterImageUrl.trim() || beforeImageUrl.trim(),
          consentVerified,
          isIllustrative,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add gallery item.');
      setTitle('');
      setCaption('');
      setBeforeImageUrl('');
      setAfterImageUrl('');
      setConsentVerified(false);
      setIsIllustrative(false);
      setSuccessMessage('New gallery entry added.');
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save gallery item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (editingId === id) setEditingId(null);
        await onSaved();
      }
    } catch {
      setError('Unable to remove gallery item.');
    }
  };

  const comparisonItems = gallery.filter(
    (item) => item.beforeImageUrl && item.afterImageUrl && item.beforeImageUrl !== item.afterImageUrl,
  );
  const facilityItems = gallery.filter(
    (item) => !item.afterImageUrl || item.beforeImageUrl === item.afterImageUrl,
  );

  const renderGalleryCard = (item: GalleryItem) => {
    const isPair = item.beforeImageUrl !== item.afterImageUrl;
    const isEditing = editingId === item.id;

    return (
      <div
        key={item.id}
        className={`bg-white rounded-[4px] border overflow-hidden flex flex-col ${
          isEditing ? 'border-[#398C83] ring-1 ring-[#398C83]/30 sm:col-span-2 lg:col-span-3' : 'border-[#DCE6EB]'
        }`}
      >
        {isEditing ? (
          <form onSubmit={(e) => void handleSaveEdit(e, item.id)} className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DCE6EB]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#2A6E67] font-semibold">
                  Replace Images & Update Case
                </p>
                <h4 className="font-display font-semibold text-sm text-[#142D40] mt-0.5">
                  Editing: {item.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#5B6D78] hover:text-[#142D40] border border-[#DCE6EB] rounded-[3px] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#525E65] mb-1">Title *</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#525E65] mb-1">Category</label>
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#142D40]">
                  Before / Primary Image *
                </label>
                <div className="aspect-[16/10] rounded-[4px] overflow-hidden border border-[#DCE6EB] bg-[#FAFAF8]">
                  <ClinicImage
                    src={editBeforeImageUrl}
                    alt="Before image preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editBeforeImageUrl}
                    onChange={(e) => setEditBeforeImageUrl(e.target.value)}
                    placeholder="https://... or upload replacement"
                    className="flex-1 px-3 py-2 text-xs rounded-[3px] border border-[#DCE6EB]"
                    required
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#EAF2F5] text-[#142D40] border border-[#DCE6EB] hover:border-[#398C83] rounded-[3px] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#2A6E67]" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileRead(e, setEditBeforeImageUrl)}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#142D40]">
                  After Image (distinct image activates Before/After slider)
                </label>
                <div className="aspect-[16/10] rounded-[4px] overflow-hidden border border-[#DCE6EB] bg-[#FAFAF8]">
                  <ClinicImage
                    src={editAfterImageUrl || editBeforeImageUrl}
                    alt="After image preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editAfterImageUrl}
                    onChange={(e) => setEditAfterImageUrl(e.target.value)}
                    placeholder="https://... or upload replacement"
                    className="flex-1 px-3 py-2 text-xs rounded-[3px] border border-[#DCE6EB]"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#EAF2F5] text-[#142D40] border border-[#DCE6EB] hover:border-[#398C83] rounded-[3px] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#2A6E67]" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileRead(e, setEditAfterImageUrl)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525E65] mb-1">Caption</label>
              <textarea
                rows={2}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
              />
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#142D40] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editConsentVerified}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setEditConsentVerified(checked);
                    if (checked) setEditIsIllustrative(false);
                  }}
                />
                <span>Verified authentic patient case (written consent on file)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-[#5B6D78] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsIllustrative}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setEditIsIllustrative(checked);
                    if (checked) setEditConsentVerified(false);
                  }}
                />
                <span>Mark clearly as illustrative demo / reference content</span>
              </label>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#142D40] hover:bg-[#1E4058] disabled:opacity-60 rounded-[3px] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingEdit ? 'Saving Changes...' : 'Save Replaced Images'}</span>
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                className="px-4 py-2 text-xs font-medium text-[#5B6D78] hover:text-[#142D40] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            {isPair ? (
              <div className="grid grid-cols-2 gap-0.5 bg-[#DCE6EB] aspect-[16/10]">
                <div className="relative bg-[#FAFAF8] overflow-hidden">
                  <ClinicImage
                    src={item.beforeImageUrl}
                    alt={`${item.title} — Before`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#142D40]/90 text-white rounded-[2px]">
                    Before
                  </span>
                </div>
                <div className="relative bg-[#FAFAF8] overflow-hidden">
                  <ClinicImage
                    src={item.afterImageUrl}
                    alt={`${item.title} — After`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#2A6E67]/95 text-white rounded-[2px]">
                    After
                  </span>
                </div>
              </div>
            ) : (
              <div className="aspect-[16/10] bg-[#FAFAF8]">
                <ClinicImage
                  src={item.beforeImageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#2A6E67] font-semibold">
                    {item.category}
                  </p>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium rounded-[2px] ${
                      item.consentVerified && !item.isIllustrative
                        ? 'bg-[#EAF5F3] text-[#2A6E67]'
                        : 'bg-[#F3F5F7] text-[#5B6D78]'
                    }`}
                  >
                    {item.consentVerified && !item.isIllustrative
                      ? 'Consent-Verified'
                      : 'Illustrative Demo'}
                  </span>
                </div>
                <h4 className="font-display font-medium text-sm text-[#142D40] mt-1.5">
                  {item.title}
                </h4>
                <p className="text-xs text-[#5B6D78] mt-1 line-clamp-2">{item.caption}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#DCE6EB] flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => startEditing(item)}
                  className="inline-flex items-center gap-1.5 text-[#142D40] hover:text-[#2A6E67] font-medium cursor-pointer"
                  aria-label={`Replace images or edit ${item.title}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isPair ? 'Replace Before/After' : 'Edit / Replace'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1 text-red-700 hover:text-red-900 font-medium cursor-pointer"
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-[4px] border border-[#DCE6EB] p-6 space-y-4"
      >
        <div className="pb-3 border-b border-[#DCE6EB]">
          <h3 className="font-display font-semibold text-base text-[#142D40]">
            Add Before & After Comparison or Hospital Facility Photo
          </h3>
          <p className="text-xs text-[#5B6D78] mt-0.5">
            Upload two distinct Before & After photographs to add a new interactive slider case, or
            use &ldquo;Replace Before/After&rdquo; on any existing card below to swap temporary demo
            images.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-[3px] bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="p-3 rounded-[3px] bg-[#EAF5F3] border border-[#398C83]/30 text-xs text-[#2A6E67] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Anterior Alignment & Shade Care"
              className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              Before / Clinic Image URL or Upload *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={beforeImageUrl}
                onChange={(e) => setBeforeImageUrl(e.target.value)}
                placeholder="https://... or upload image"
                className="flex-1 px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#FAFAF8] border border-[#DCE6EB] hover:border-[#142D40] rounded-[3px] cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>File</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileRead(e, setBeforeImageUrl)}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E65] mb-1">
              After Image URL or Upload (optional for single facility photo)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={afterImageUrl}
                onChange={(e) => setAfterImageUrl(e.target.value)}
                placeholder="https://... or upload after image"
                className="flex-1 px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#FAFAF8] border border-[#DCE6EB] hover:border-[#142D40] rounded-[3px] cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>File</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileRead(e, setAfterImageUrl)}
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Caption</label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Brief factual clinical description..."
            className="w-full px-3 py-2 text-sm rounded-[3px] border border-[#DCE6EB]"
          />
        </div>

        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-xs text-[#142D40] cursor-pointer">
            <input
              type="checkbox"
              checked={consentVerified}
              onChange={(e) => {
                const checked = e.target.checked;
                setConsentVerified(checked);
                if (checked) setIsIllustrative(false);
              }}
            />
            <span>
              I confirm these photographs are authentic clinic images with documented patient
              consent.
            </span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#5B6D78] cursor-pointer">
            <input
              type="checkbox"
              checked={isIllustrative}
              onChange={(e) => {
                const checked = e.target.checked;
                setIsIllustrative(checked);
                if (checked) setConsentVerified(false);
              }}
            />
            <span>Mark as illustrative demo / reference content</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142D40] hover:bg-[#1E4058] disabled:opacity-60 rounded-[3px] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{submitting ? 'Adding...' : 'Add to Hospital Gallery'}</span>
        </button>
      </form>

      {/* Before & After Comparison Pairs Section */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h4 className="font-display font-semibold text-sm text-[#142D40]">
              Before & After Comparison Cases ({comparisonItems.length})
            </h4>
            <p className="text-xs text-[#5B6D78]">
              Click &ldquo;Replace Before/After&rdquo; on any item to replace either or both demo
              images with consent-verified photographs.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comparisonItems.map(renderGalleryCard)}
        </div>
      </div>

      {/* Hospital Environment Photos Section */}
      {facilityItems.length > 0 && (
        <div className="space-y-3">
          <div>
            <h4 className="font-display font-semibold text-sm text-[#142D40]">
              Hospital Environment Photographs ({facilityItems.length})
            </h4>
            <p className="text-xs text-[#5B6D78]">
              Displayed in the horizontal Hospital Environment gallery rail.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {facilityItems.map(renderGalleryCard)}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. CLINIC INFORMATION, DYNAMIC STATS, BOOKING SLOTS, BLOCKED DATES & FAQS
 * ============================================================================ */
interface SettingsEditorProps {
  settings: SiteSettings;
  onSaved: () => Promise<void>;
}

export function SettingsEditor({ settings, onSaved }: SettingsEditorProps) {
  const [form, setForm] = useState<SiteSettings>({
    ...settings,
    stats: settings.stats || [],
    bookingSlots: settings.bookingSlots || [],
    blockedDates: settings.blockedDates || [],
    homeFaqs: settings.homeFaqs || [],
  });
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [newBlockedReason, setNewBlockedReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const updateTiming = (index: number, field: keyof ClinicTiming, value: string) => {
    const next = [...form.timings];
    next[index] = { ...next[index], [field]: value };
    setForm({ ...form, timings: next });
  };

  const updateStat = (index: number, field: keyof ClinicStat, value: string | boolean) => {
    const next = [...form.stats];
    next[index] = { ...next[index], [field]: value };
    setForm({ ...form, stats: next });
  };

  const toggleSlot = (index: number) => {
    const next = [...form.bookingSlots];
    next[index] = { ...next[index], isActive: !next[index].isActive };
    setForm({ ...form, bookingSlots: next });
  };

  const addBlockedDate = () => {
    if (!newBlockedDate) return;
    if (form.blockedDates.some((b) => b.date === newBlockedDate)) return;
    setForm({
      ...form,
      blockedDates: [
        ...form.blockedDates,
        { date: newBlockedDate, reason: newBlockedReason.trim() || 'Hospital Holiday' },
      ],
    });
    setNewBlockedDate('');
    setNewBlockedReason('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update settings.');
      await onSaved();
      setFeedback('Hospital info, schedule, dynamic stats & FAQs saved.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-[2px] border border-[#E8E7E2] p-6 max-w-5xl space-y-8"
    >
      <div className="pb-3 border-b border-[#E8E7E2]">
        <h3 className="font-display font-medium text-base text-[#142B3B]">
          Hospital Contact, Clinic Schedule, Dynamic Highlights & FAQs
        </h3>
      </div>

      {/* Contact & Address */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Phone Number</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            WhatsApp Number (with 91 country code)
          </label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Address Line 1</label>
          <input
            type="text"
            value={form.addressLine1}
            onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">Address Line 2</label>
          <input
            type="text"
            value={form.addressLine2}
            onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">City & PIN Code</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
            />
            <input
              type="text"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className="px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525E65] mb-1">
            Google Business Profile URL
          </label>
          <input
            type="url"
            value={form.googleProfileUrl}
            onChange={(e) => setForm({ ...form, googleProfileUrl: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
      </div>

      {/* Editable Dynamic Homepage Highlights (Non-Fabricated) */}
      <div className="pt-5 border-t border-[#E8E7E2] space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-display font-medium text-sm text-[#142B3B]">
              Dynamic Homepage Statistics / Clinical Highlights
            </h4>
            <p className="text-xs text-[#68747B]">
              Enter only factual, verified hospital numbers or indicators. Uncheck to hide.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                stats: [...form.stats, { label: '', value: '', note: '', isPublished: true }],
              })
            }
            className="text-xs font-medium text-[#35726A] hover:text-[#142B3B] cursor-pointer"
          >
            + Add Stat
          </button>
        </div>
        {form.stats.map((stat, idx) => (
          <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={stat.value}
              onChange={(e) => updateStat(idx, 'value', e.target.value)}
              placeholder="Value (e.g., 12)"
              className="sm:col-span-2 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <input
              type="text"
              value={stat.label}
              onChange={(e) => updateStat(idx, 'label', e.target.value)}
              placeholder="Label"
              className="sm:col-span-3 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <input
              type="text"
              value={stat.note}
              onChange={(e) => updateStat(idx, 'note', e.target.value)}
              placeholder="Brief factual note"
              className="sm:col-span-5 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <label className="sm:col-span-1 inline-flex items-center gap-1 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={stat.isPublished}
                onChange={(e) => updateStat(idx, 'isPublished', e.target.checked)}
              />
              <span>Show</span>
            </label>
            <button
              type="button"
              onClick={() => setForm({ ...form, stats: form.stats.filter((_, i) => i !== idx) })}
              className="sm:col-span-1 text-xs text-red-700 cursor-pointer"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Configurable Appointment Slots & Blocked Dates */}
      <div className="pt-5 border-t border-[#E8E7E2] space-y-4">
        <div>
          <h4 className="font-display font-medium text-sm text-[#142B3B]">
            Online Appointment Slots (Click to Enable / Disable)
          </h4>
          <p className="text-xs text-[#68747B]">
            Disabled slots will not appear on the public appointment booking calendar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.bookingSlots.map((slot, idx) => (
            <button
              key={slot.time}
              type="button"
              onClick={() => toggleSlot(idx)}
              className={`px-3 py-1.5 text-xs font-mono rounded-[2px] border transition-colors cursor-pointer ${
                slot.isActive
                  ? 'bg-[#142B3B] text-white border-[#142B3B]'
                  : 'bg-[#FAF9F6] text-[#9AA4AA] border-[#E8E7E2] line-through'
              }`}
            >
              {slot.time}
            </button>
          ))}
        </div>

        <div className="pt-3 space-y-3">
          <h5 className="text-xs font-medium text-[#142B3B]">Blocked Dates / Hospital Holidays</h5>
          <div className="flex flex-wrap gap-2">
            <input
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              className="px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2] tabular-nums"
            />
            <input
              type="text"
              value={newBlockedReason}
              onChange={(e) => setNewBlockedReason(e.target.value)}
              placeholder="Reason (e.g., Public Holiday)"
              className="flex-1 min-w-[180px] px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <button
              type="button"
              onClick={addBlockedDate}
              className="px-4 py-2 text-xs font-medium text-white bg-[#438C83] hover:bg-[#35726A] rounded-[2px] cursor-pointer"
            >
              Block Date
            </button>
          </div>
          {form.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.blockedDates.map((b) => (
                <span
                  key={b.date}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E8E7E2] rounded-[2px]"
                >
                  <span className="font-mono">{b.date}</span>
                  <span className="text-[#68747B]">({b.reason})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        blockedDates: form.blockedDates.filter((d) => d.date !== b.date),
                      })
                    }
                    className="text-red-700 cursor-pointer"
                    aria-label={`Unblock ${b.date}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clinic Timings */}
      <div className="pt-5 border-t border-[#E8E7E2] space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-medium text-sm text-[#142B3B]">Clinic Display Hours</h4>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                timings: [...form.timings, { days: '', hours: '', note: '' }],
              })
            }
            className="text-xs font-medium text-[#35726A] hover:text-[#142B3B] cursor-pointer"
          >
            + Add Schedule Row
          </button>
        </div>
        {form.timings.map((slot, idx) => (
          <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={slot.days}
              onChange={(e) => updateTiming(idx, 'days', e.target.value)}
              placeholder="Days"
              className="sm:col-span-5 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <input
              type="text"
              value={slot.hours}
              onChange={(e) => updateTiming(idx, 'hours', e.target.value)}
              placeholder="Hours"
              className="sm:col-span-5 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, timings: form.timings.filter((_, i) => i !== idx) })
              }
              className="sm:col-span-2 text-xs text-red-700 cursor-pointer"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Homepage FAQs */}
      <div className="pt-5 border-t border-[#E8E7E2] space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-medium text-sm text-[#142B3B]">
            Homepage FAQs (Hospital-Approved)
          </h4>
          <button
            type="button"
            onClick={() =>
              setForm({ ...form, homeFaqs: [...form.homeFaqs, { q: '', a: '' }] })
            }
            className="text-xs font-medium text-[#35726A] hover:text-[#142B3B] cursor-pointer"
          >
            + Add FAQ
          </button>
        </div>
        {form.homeFaqs.map((faq, idx) => (
          <div key={idx} className="grid sm:grid-cols-12 gap-2 items-start">
            <input
              type="text"
              value={faq.q}
              onChange={(e) => {
                const next = [...form.homeFaqs];
                next[idx] = { ...next[idx], q: e.target.value };
                setForm({ ...form, homeFaqs: next });
              }}
              placeholder="Question"
              className="sm:col-span-5 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <textarea
              rows={2}
              value={faq.a}
              onChange={(e) => {
                const next = [...form.homeFaqs];
                next[idx] = { ...next[idx], a: e.target.value };
                setForm({ ...form, homeFaqs: next });
              }}
              placeholder="Hospital-reviewed answer"
              className="sm:col-span-6 px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
            />
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, homeFaqs: form.homeFaqs.filter((_, i) => i !== idx) })
              }
              className="sm:col-span-1 text-xs text-red-700 py-2 cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* CGHS & DGEHS */}
      <div className="pt-5 border-t border-[#E8E7E2] grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#142B3B]">CGHS Status Label</label>
          <input
            type="text"
            value={form.cghsStatus}
            onChange={(e) => setForm({ ...form, cghsStatus: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
          />
          <textarea
            rows={3}
            value={form.cghsNote}
            onChange={(e) => setForm({ ...form, cghsNote: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#142B3B]">DGEHS Status Label</label>
          <input
            type="text"
            value={form.dgehsStatus}
            onChange={(e) => setForm({ ...form, dgehsStatus: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
          />
          <textarea
            rows={3}
            value={form.dgehsNote}
            onChange={(e) => setForm({ ...form, dgehsNote: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-[2px] border border-[#E8E7E2]"
          />
        </div>
      </div>

      <div className="pt-2 flex items-center justify-between gap-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save All Hospital Settings'}</span>
        </button>
        {feedback && <span className="text-xs font-medium text-[#35726A]">{feedback}</span>}
      </div>
    </form>
  );
}
