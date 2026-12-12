import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '../types/site';
import { buildWhatsAppUrl, validateEnquiryInput } from '../shared/validation';
import { HospitalMap } from './HospitalMap';
import { Reveal } from './MotionPrimitives';

interface ContactSectionProps {
  settings: SiteSettings;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fullAddress = `${settings.addressLine1}, ${settings.addressLine2}, ${settings.city} – ${settings.pincode}`;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.phone,
    'Hello Dr Pawar Dental Hospital, I would like directions and consultation timings.',
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const payload = { name, mobile, email, subject, message };
    const validation = validateEnquiryInput(payload);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setSubmitError(body.error || 'Could not submit your message. Please try again.');
        return;
      }

      setSubmitted(true);
      setName('');
      setMobile('');
      setEmail('');
      setSubject('General Enquiry');
      setMessage('');
    } catch {
      setSubmitError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 lg:py-32 bg-white">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal className="grid lg:grid-cols-12 gap-6 items-end pb-12 border-b border-[#DCE6EB]">
          <div className="lg:col-span-7">
            <p className="editorial-kicker">CONTACT & LOCATION</p>
            <h2
              className="mt-4 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Visit Dr Pawar Dental Hospital
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[#5B6D78] leading-relaxed">
            Situated on Main Road, Old Kondli in Mayur Vihar Phase 3, Delhi. Reach our front desk
            by telephone, WhatsApp, or direct message below.
          </p>
        </Reveal>

        {/* Map + Structured Contact Split */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left: Interactive Map & Structured Location Metadata */}
          <div className="lg:col-span-7 min-w-0 space-y-8">
            <HospitalMap
              businessName={settings.businessName}
              fullAddress={fullAddress}
              googleProfileUrl={settings.googleProfileUrl}
            />

            <div className="grid sm:grid-cols-2 gap-8 pt-2">
              <div className="border-t border-[#DCE6EB] pt-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#2A6E67] font-semibold">
                  Hospital Address
                </p>
                <p className="mt-2.5 text-sm text-[#142D40] leading-relaxed">{fullAddress}</p>
                <a
                  href={settings.googleProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#142D40] hover:text-[#2A6E67] transition-colors"
                >
                  <span>Open Directions in Google Maps</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} />
                </a>
              </div>

              <div className="border-t border-[#DCE6EB] pt-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#2A6E67] font-semibold">
                  Opening Hours
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-[#34434D]">
                  {settings.timings.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-3">
                      <span>{item.days}</span>
                      <span className="font-mono text-[#142D40] tabular-nums shrink-0">
                        {item.hours}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] text-[#5B6D78]">
                  Please call ahead to confirm hours on public holidays.
                </p>
              </div>
            </div>

            {/* Direct Action Links */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                className="medical-btn-primary inline-flex items-center gap-2 px-5 py-3 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px] tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                <span>Call +91 {settings.phone}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-[13px] font-medium text-[#142D40] border border-[#C8D8E0] hover:border-[#398C83] hover:bg-[#EAF2F5]/55 rounded-[3px] transition-colors active:scale-[0.985]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} />
                <span>Message on WhatsApp</span>
              </a>
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-[13px] font-medium text-[#34434D] hover:text-[#142D40] transition-colors"
              >
                <span>Directions</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} />
              </a>
            </div>
          </div>

          {/* Right: Quiet Enquiry Form */}
          <div className="lg:col-span-5 min-w-0 bg-[#FAFAF8] rounded-[4px] border border-[#DCE6EB] p-6 sm:p-9">
            {submitted ? (
              <div className="py-6" data-testid="enquiry-confirmation" role="status">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#2A6E67] font-semibold">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>Enquiry Sent</span>
                </div>
                <h3 className="mt-3 font-display font-light text-2xl text-[#142D40]">
                  Message Sent to Hospital Desk
                </h3>
                <p className="mt-2.5 text-sm text-[#34434D] leading-relaxed">
                  Thank you for writing to Dr Pawar Dental Hospital. Our staff has received your
                  enquiry and will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 px-5 py-2.5 text-[13px] font-medium text-[#142D40] bg-white border border-[#C8D8E0] hover:border-[#142D40] rounded-[3px] transition-colors cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-4 border-b border-[#DCE6EB]">
                  <h3 className="font-display font-medium text-xl text-[#142D40]">
                    Send a Quick Enquiry
                  </h3>
                  <p className="mt-1 text-xs text-[#5B6D78]">
                    Ask about appointment availability, CGHS/DGEHS status, or first-visit details.
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-[3px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors ${
                      fieldErrors.name ? 'border-red-500' : 'border-[#DCE6EB]'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-mobile"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="contact-mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit number"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] tabular-nums focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.mobile ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    />
                    {fieldErrors.mobile && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-1.5"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.email ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-1.5"
                  >
                    Enquiry Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-[3px] border border-[#DCE6EB] bg-white text-[#142D40] focus:outline-none focus:border-[#398C83] transition-colors"
                  >
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Consultation Information">Consultation Information</option>
                    <option value="CGHS / DGEHS Verification">CGHS / DGEHS Verification</option>
                    <option value="Clinic Timings & Directions">Clinic Timings & Directions</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-1.5"
                  >
                    Your Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our team assist you?"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors ${
                      fieldErrors.message ? 'border-red-500' : 'border-[#DCE6EB]'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="medical-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] disabled:opacity-60 rounded-[3px] cursor-pointer"
                >
                  <span>{isSubmitting ? 'Sending Message...' : 'Send Enquiry'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
