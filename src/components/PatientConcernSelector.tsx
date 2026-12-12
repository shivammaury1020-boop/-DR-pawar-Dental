import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../types/site';
import {
  buildWhatsAppUrl,
  CONTACT_METHOD_OPTIONS,
  PATIENT_CONCERN_OPTIONS,
  validateEnquiryInput,
  type PatientConcernOption,
} from '../shared/validation';

interface PatientConcernSelectorProps {
  settings: SiteSettings;
}

export function PatientConcernSelector({ settings }: PatientConcernSelectorProps) {
  const [selectedConcern, setSelectedConcern] = useState<PatientConcernOption | null>(null);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<string>('Phone Call');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    concern: string;
    preferredContactMethod: string;
  } | null>(null);

  const handleSelectConcern = (option: PatientConcernOption) => {
    setSelectedConcern(option);
    setSubmittedRecord(null);
    setSubmitError(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConcern || submitting) return;

    setSubmitError(null);
    const payload = {
      name,
      mobile,
      concern: selectedConcern,
      subject: `Patient Concern: ${selectedConcern}`,
      preferredContactMethod,
      source: 'Concern Selector',
      message,
    };

    const validation = validateEnquiryInput(payload);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setSubmitError(body.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setSubmittedRecord({
        name: name.trim(),
        concern: selectedConcern,
        preferredContactMethod,
      });
      setName('');
      setMobile('');
      setMessage('');
    } catch {
      setSubmitError('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.phone,
    `Hello Dr Pawar Dental Hospital, I would like reception to guide me on a consultation for: ${
      submittedRecord?.concern || selectedConcern || 'Dental Check-up'
    }.`,
  );

  return (
    <section
      id="concern-assistant"
      className="py-20 lg:py-28 bg-white border-b border-[#E8E7E2]"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Editorial Prompt */}
          <div className="lg:col-span-5">
            <p className="editorial-kicker">PATIENT ENQUIRY ASSISTANT</p>
            <h2
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.14] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.7rem)' }}
            >
              What dental concern would you like help with?
            </h2>
            <p className="mt-4 text-[15px] text-[#525E65] leading-[1.75]">
              Choose the option closest to your reason for visiting. Our reception desk will reach
              out via your preferred channel to arrange an in-person consultation with the doctor.
            </p>
            <p className="mt-6 pt-5 border-t border-[#E8E7E2] text-xs text-[#68747B] leading-relaxed">
              Clinical Notice: This assistant routes your enquiry to our hospital desk for
              scheduling and does not provide automated medical diagnosis or treatment advice.
            </p>
          </div>

          {/* Right Interactive Concern Selector & Conditional Enquiry Form */}
          <div className="lg:col-span-7">
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-3"
              role="radiogroup"
              aria-label="What dental concern would you like help with?"
            >
              {PATIENT_CONCERN_OPTIONS.map((option, idx) => {
                const isSelected = selectedConcern === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectConcern(option)}
                    className={`text-left px-4 py-4 rounded-[2px] border transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#142B3B] text-white border-[#142B3B]'
                        : 'bg-[#FAF9F6] text-[#142B3B] border-[#E8E7E2] hover:border-[#438C83] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] tabular-nums ${
                        isSelected ? 'text-[#88C2BA]' : 'text-[#35726A]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-1.5 block font-display text-sm font-medium leading-snug">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {submittedRecord ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  role="status"
                  aria-live="polite"
                  data-testid="concern-confirmation"
                  className="mt-6 p-7 sm:p-8 bg-[#FAF9F6] border border-[#E8E7E2] rounded-[2px]"
                >
                  <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#35726A] font-medium">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                    <span>Enquiry Received</span>
                  </div>
                  <h3 className="mt-3 font-display font-normal text-xl text-[#142B3B]">
                    Thank you, {submittedRecord.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#525E65] leading-relaxed">
                    Your enquiry regarding{' '}
                    <span className="font-medium text-[#142B3B]">{submittedRecord.concern}</span>{' '}
                    has been recorded. Our desk will follow up via{' '}
                    <span className="font-medium text-[#142B3B]">
                      {submittedRecord.preferredContactMethod}
                    </span>{' '}
                    during clinic hours to help schedule your in-person assessment.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3.5">
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
                      <span>Message Reception on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRecord(null);
                        setSelectedConcern(null);
                      }}
                      className="px-4 py-2.5 text-xs font-medium text-[#142B3B] border border-[#E8E7E2] hover:border-[#142B3B] bg-white rounded-[2px] transition-colors cursor-pointer"
                    >
                      Submit Another Concern
                    </button>
                  </div>
                </motion.div>
              ) : selectedConcern ? (
                <motion.form
                  key={selectedConcern}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 p-6 sm:p-8 bg-[#FAF9F6] border border-[#E8E7E2] rounded-[2px] space-y-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E8E7E2]">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#35726A] font-medium">
                        Selected Concern
                      </p>
                      <h3 className="mt-1 font-display font-medium text-lg text-[#142B3B]">
                        {selectedConcern}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedConcern(null)}
                      className="text-xs text-[#68747B] hover:text-[#142B3B] underline underline-offset-4 cursor-pointer"
                    >
                      Change selection
                    </button>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-[2px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="concern-name"
                        className="block text-xs uppercase tracking-[0.12em] text-[#525E65] font-medium mb-1.5"
                      >
                        Your Name *
                      </label>
                      <input
                        id="concern-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-[2px] border bg-white text-[#142B3B] focus:outline-none focus:border-[#438C83] ${
                          fieldErrors.name ? 'border-red-500' : 'border-[#E8E7E2]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="concern-mobile"
                        className="block text-xs uppercase tracking-[0.12em] text-[#525E65] font-medium mb-1.5"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="concern-mobile"
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="10-digit mobile number"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-[2px] border bg-white text-[#142B3B] tabular-nums focus:outline-none focus:border-[#438C83] ${
                          fieldErrors.mobile ? 'border-red-500' : 'border-[#E8E7E2]'
                        }`}
                      />
                      {fieldErrors.mobile && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="concern-selected"
                        className="block text-xs uppercase tracking-[0.12em] text-[#525E65] font-medium mb-1.5"
                      >
                        Selected Concern
                      </label>
                      <select
                        id="concern-selected"
                        value={selectedConcern}
                        onChange={(e) =>
                          setSelectedConcern(e.target.value as PatientConcernOption)
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-[#E8E7E2] bg-white text-[#142B3B] focus:outline-none focus:border-[#438C83]"
                      >
                        {PATIENT_CONCERN_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="concern-contact-method"
                        className="block text-xs uppercase tracking-[0.12em] text-[#525E65] font-medium mb-1.5"
                      >
                        Preferred Contact Method
                      </label>
                      <select
                        id="concern-contact-method"
                        value={preferredContactMethod}
                        onChange={(e) => setPreferredContactMethod(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-[#E8E7E2] bg-white text-[#142B3B] focus:outline-none focus:border-[#438C83]"
                      >
                        {CONTACT_METHOD_OPTIONS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="concern-message"
                      className="block text-xs uppercase tracking-[0.12em] text-[#525E65] font-medium mb-1.5"
                    >
                      Additional Message (Optional)
                    </label>
                    <textarea
                      id="concern-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share preferred callback hours or brief context for reception..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-[#E8E7E2] bg-white text-[#142B3B] focus:outline-none focus:border-[#438C83]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-60 rounded-[2px] transition-colors cursor-pointer"
                    >
                      <span>{submitting ? 'Sending Enquiry...' : 'Request Reception Callback'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
                    </button>
                    <span className="text-xs text-[#68747B]">
                      Saved directly to hospital enquiry desk
                    </span>
                  </div>
                </motion.form>
              ) : (
                <div className="mt-5 px-5 py-4 bg-[#FAF9F6] border border-dashed border-[#D8D6CF] rounded-[2px] text-xs text-[#68747B]">
                  Select any concern above to open a quick callback enquiry form.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
