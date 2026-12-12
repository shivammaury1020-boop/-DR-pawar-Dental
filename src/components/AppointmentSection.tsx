import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, MessageCircle, Phone } from 'lucide-react';
import type { TreatmentItem, SiteSettings } from '../types/site';
import {
  DEFAULT_BOOKING_SLOTS,
  getMaxBookingIsoDate,
  getTodayIsoDate,
  validateAppointmentInput,
} from '../shared/validation';
import { Reveal } from './MotionPrimitives';

interface AppointmentSectionProps {
  treatments: TreatmentItem[];
  settings: SiteSettings;
  preselectedTreatmentSlug?: string;
}

interface BookingConfirmation {
  referenceCode: string;
  patientName: string;
  treatmentName: string;
  preferredDate: string;
  preferredTime: string;
  whatsappUrl: string;
}

interface AvailabilitySlot {
  time: string;
  period: 'Morning' | 'Evening';
  available: boolean;
  reason?: 'booked' | 'closed';
}

export function AppointmentSection({
  treatments,
  settings,
  preselectedTreatmentSlug,
}: AppointmentSectionProps) {
  const minDate = getTodayIsoDate();
  const maxDate = getMaxBookingIsoDate();

  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [treatmentSlug, setTreatmentSlug] = useState(
    preselectedTreatmentSlug || treatments[0]?.slug || 'general-dental-check-up',
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [message, setMessage] = useState('');

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [dateBlockedReason, setDateBlockedReason] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>(() =>
    (settings.bookingSlots || DEFAULT_BOOKING_SLOTS)
      .filter((s) => s.isActive)
      .map((s) => ({ time: s.time, period: s.period, available: true })),
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  useEffect(() => {
    if (preselectedTreatmentSlug) {
      setTreatmentSlug(preselectedTreatmentSlug);
    }
  }, [preselectedTreatmentSlug]);

  useEffect(() => {
    if (!preferredDate) {
      setDateBlockedReason(null);
      setAvailableSlots(
        (settings.bookingSlots || DEFAULT_BOOKING_SLOTS)
          .filter((s) => s.isActive)
          .map((s) => ({ time: s.time, period: s.period, available: true })),
      );
      return;
    }

    let cancelled = false;
    setLoadingSlots(true);
    setDateBlockedReason(null);

    fetch(`/api/availability?date=${encodeURIComponent(preferredDate)}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (json.isBlocked) {
          setDateBlockedReason(json.blockedReason || 'Hospital closed on this date.');
          setAvailableSlots([]);
          setPreferredTime('');
        } else if (Array.isArray(json.slots)) {
          setDateBlockedReason(null);
          setAvailableSlots(json.slots as AvailabilitySlot[]);
          const stillAvailable = (json.slots as AvailabilitySlot[]).some(
            (s) => s.time === preferredTime && s.available,
          );
          if (preferredTime && !stillAvailable) {
            setPreferredTime('');
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailableSlots(
            (settings.bookingSlots || DEFAULT_BOOKING_SLOTS)
              .filter((s) => s.isActive)
              .map((s) => ({ time: s.time, period: s.period, available: true })),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [preferredDate, settings.bookingSlots]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const payload = {
      patientName,
      mobile,
      email,
      treatmentSlug,
      preferredDate,
      preferredTime,
      message,
    };

    const validation = validateAppointmentInput(
      payload,
      new Date(),
      settings.blockedDates || [],
    );
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = await response.json();
      if (!response.ok) {
        if (body.fieldErrors) {
          setFieldErrors(body.fieldErrors);
        }
        setSubmitError(
          body.error || 'Could not complete your booking request. Please try again.',
        );
        return;
      }

      setConfirmation({
        referenceCode: body.appointment.referenceCode,
        patientName: body.appointment.patientName,
        treatmentName: body.appointment.treatmentName,
        preferredDate: body.appointment.preferredDate,
        preferredTime: body.appointment.preferredTime,
        whatsappUrl: body.whatsappUrl,
      });

      setPatientName('');
      setMobile('');
      setEmail('');
      setPreferredDate('');
      setPreferredTime('');
      setMessage('');
    } catch {
      setSubmitError(
        'Network error while submitting your booking. Please try again or call reception.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const morningSlots = availableSlots.filter((s) => s.period === 'Morning');
  const eveningSlots = availableSlots.filter((s) => s.period === 'Evening');

  return (
    <section id="appointment" className="scroll-mt-32 py-24 lg:py-32 bg-[#142D40] text-white">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Clinical Concierge Information */}
          <Reveal className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#85C4BC] font-semibold">
              APPOINTMENTS
            </p>
            <h2
              className="mt-4 font-display font-light text-white leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
            >
              Schedule Your Consultation
            </h2>
            <p className="mt-5 text-[15px] text-[#BDD0DB] leading-[1.78]">
              Select your preferred dental service, consultation date, and an open hospital time
              slot. Our reception desk receives your request immediately and confirms your visit by
              phone or WhatsApp.
            </p>

            <div className="mt-12 border-t border-white/12 divide-y divide-white/12">
              <div className="py-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#85C4BC] font-medium">
                  Hospital Address
                </p>
                <p className="mt-2 text-sm text-[#DAE6ED] leading-relaxed">
                  {settings.addressLine1}, {settings.addressLine2}, {settings.city} –{' '}
                  {settings.pincode}
                </p>
              </div>

              <div className="py-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#85C4BC] font-medium">
                  Reception Desk
                </p>
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#85C4BC] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                  <span>+91 {settings.phone}</span>
                </a>
                <p className="mt-1 text-xs text-[#94ACBA]">
                  Call directly for urgent dental care or same-day availability.
                </p>
              </div>

              <div className="py-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#85C4BC] font-medium">
                  Clinic Hours
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#DAE6ED]">
                  {settings.timings.map((slot, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-4">
                      <span className="text-[#BDD0DB]">{slot.days}</span>
                      <span className="font-mono text-xs text-white tabular-nums shrink-0">
                        {slot.hours}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Minimalist Editorial Booking Form */}
          <div className="lg:col-span-7 bg-[#FAFAF8] text-[#142D40] rounded-[4px] p-6 sm:p-10 lg:p-12 border border-[#DCE6EB] shadow-[0_24px_54px_-28px_rgba(0,0,0,0.45)]">
            {confirmation ? (
              <div
                className="py-4"
                data-testid="booking-confirmation"
                role="status"
                aria-live="polite"
              >
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#2A6E67] font-semibold">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>Request Logged</span>
                </div>
                <h3 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142D40]">
                  Appointment Request Received
                </h3>
                <p className="mt-3 text-sm text-[#34434D] leading-relaxed">
                  Thank you,{' '}
                  <span className="font-semibold text-[#142D40]">{confirmation.patientName}</span>.
                  Your request has been saved with Dr Pawar Dental Hospital. Our front desk will
                  confirm your consultation slot shortly.
                </p>

                <dl className="mt-8 border-t border-b border-[#DCE6EB] divide-y divide-[#DCE6EB] text-sm">
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#5B6D78]">Booking Reference</dt>
                    <dd className="font-mono font-medium text-[#142D40] tabular-nums">
                      {confirmation.referenceCode}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#5B6D78]">Requested Service</dt>
                    <dd className="font-medium text-[#142D40]">{confirmation.treatmentName}</dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#5B6D78]">Preferred Date</dt>
                    <dd className="font-mono text-[#142D40] tabular-nums">
                      {confirmation.preferredDate}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#5B6D78]">Preferred Time</dt>
                    <dd className="font-mono text-[#142D40] tabular-nums">
                      {confirmation.preferredTime}
                    </dd>
                  </div>
                </dl>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={confirmation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="medical-btn-primary inline-flex items-center gap-2 px-5 py-3 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#85C4BC]" strokeWidth={1.8} />
                    <span>Send Booking Details on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="px-5 py-3 text-[13px] font-medium text-[#142D40] border border-[#C8D8E0] hover:border-[#142D40] bg-white rounded-[3px] transition-colors cursor-pointer"
                  >
                    Book Another Appointment
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="pb-5 border-b border-[#DCE6EB]">
                  <h3 className="font-display font-medium text-2xl text-[#142D40]">
                    Request an Appointment Slot
                  </h3>
                  <p className="text-xs text-[#5B6D78] mt-1.5">
                    Fields marked with * are required. Available time slots reflect the hospital
                    schedule.
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-4 rounded-[3px] bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="booking-patient-name"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                    >
                      Patient Name *
                    </label>
                    <input
                      id="booking-patient-name"
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Full name"
                      autoComplete="name"
                      className={`w-full px-3.5 py-3 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.patientName ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    />
                    {fieldErrors.patientName && (
                      <p className="mt-1.5 text-xs text-red-700">{fieldErrors.patientName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-mobile"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="booking-mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile number"
                      autoComplete="tel"
                      className={`w-full px-3.5 py-3 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] tabular-nums focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.mobile ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    />
                    {fieldErrors.mobile && (
                      <p className="mt-1.5 text-xs text-red-700">{fieldErrors.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      className={`w-full px-3.5 py-3 text-sm rounded-[3px] border bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.email ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-treatment"
                      className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                    >
                      Dental Service *
                    </label>
                    <select
                      id="booking-treatment"
                      value={treatmentSlug}
                      onChange={(e) => setTreatmentSlug(e.target.value)}
                      className={`w-full px-3.5 py-3 text-sm rounded-[3px] border bg-white text-[#142D40] focus:outline-none focus:border-[#398C83] transition-colors ${
                        fieldErrors.treatmentSlug ? 'border-red-500' : 'border-[#DCE6EB]'
                      }`}
                    >
                      <option value="">Select a dental service</option>
                      {treatments.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.slug === 'dental-braces' && t.title === 'Dental Braces'
                            ? 'Orthodontics & Braces'
                            : t.title}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.treatmentSlug && (
                      <p className="mt-1.5 text-xs text-red-700">{fieldErrors.treatmentSlug}</p>
                    )}
                  </div>
                </div>

                {/* Date Picker */}
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                  >
                    Appointment Date *
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={minDate}
                    max={maxDate}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className={`w-full sm:max-w-xs px-3.5 py-3 text-sm rounded-[3px] border bg-white text-[#142D40] tabular-nums focus:outline-none focus:border-[#398C83] transition-colors ${
                      fieldErrors.preferredDate ? 'border-red-500' : 'border-[#DCE6EB]'
                    }`}
                  />
                  {fieldErrors.preferredDate && (
                    <p className="mt-1.5 text-xs text-red-700">{fieldErrors.preferredDate}</p>
                  )}
                </div>

                {/* Live Schedule-Aware Time Slot Selector */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} />
                      <span>Preferred Time Slot *</span>
                    </span>
                    {loadingSlots && (
                      <span className="text-xs text-[#2A6E67] font-medium">
                        Checking schedule...
                      </span>
                    )}
                  </div>

                  {dateBlockedReason ? (
                    <div
                      role="alert"
                      className="p-4 rounded-[3px] bg-amber-50 border border-amber-200 text-xs text-amber-900"
                    >
                      This date is marked closed on the hospital schedule ({dateBlockedReason}).
                      Please select an alternate date.
                    </div>
                  ) : (
                    <div className="space-y-4 bg-white border border-[#DCE6EB] rounded-[3px] p-4">
                      {morningSlots.length > 0 && (
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B6D78] font-medium mb-2">
                            Morning Session
                          </p>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {morningSlots.map((slot) => {
                              const selected = preferredTime === slot.time;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!slot.available}
                                  onClick={() => setPreferredTime(slot.time)}
                                  className={`py-2 px-2 text-xs font-mono tabular-nums rounded-[3px] border transition-all duration-150 ${
                                    !slot.available
                                      ? 'bg-[#EAF2F5]/60 text-[#90A1AC] border-[#DCE6EB] line-through cursor-not-allowed'
                                      : selected
                                      ? 'bg-[#142D40] text-white border-[#142D40] cursor-pointer'
                                      : 'bg-[#FAFAF8] text-[#142D40] border-[#DCE6EB] hover:border-[#398C83] hover:bg-[#EAF2F5]/55 cursor-pointer active:scale-[0.97]'
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {eveningSlots.length > 0 && (
                        <div className="pt-3 border-t border-[#DCE6EB]">
                          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B6D78] font-medium mb-2">
                            Evening Session
                          </p>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {eveningSlots.map((slot) => {
                              const selected = preferredTime === slot.time;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!slot.available}
                                  onClick={() => setPreferredTime(slot.time)}
                                  className={`py-2 px-2 text-xs font-mono tabular-nums rounded-[3px] border transition-all duration-150 ${
                                    !slot.available
                                      ? 'bg-[#EAF2F5]/60 text-[#90A1AC] border-[#DCE6EB] line-through cursor-not-allowed'
                                      : selected
                                      ? 'bg-[#142D40] text-white border-[#142D40] cursor-pointer'
                                      : 'bg-[#FAFAF8] text-[#142D40] border-[#DCE6EB] hover:border-[#398C83] hover:bg-[#EAF2F5]/55 cursor-pointer active:scale-[0.97]'
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {fieldErrors.preferredTime && (
                    <p className="mt-1.5 text-xs text-red-700">{fieldErrors.preferredTime}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-message"
                    className="block text-xs uppercase tracking-[0.12em] text-[#34434D] font-medium mb-2"
                  >
                    Additional Message (Optional)
                  </label>
                  <textarea
                    id="booking-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share any symptoms, preferred callback time, or questions for the clinician..."
                    className="w-full px-3.5 py-3 text-sm rounded-[3px] border border-[#DCE6EB] bg-white text-[#142D40] placeholder:text-[#90A1AC] focus:outline-none focus:border-[#398C83] transition-colors"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-xs text-red-700">{fieldErrors.message}</p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting || Boolean(dateBlockedReason)}
                    className="medical-btn-primary inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[13px] font-medium tracking-[0.01em] text-white bg-[#142D40] hover:bg-[#1D3E57] disabled:opacity-60 rounded-[3px] cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {isSubmitting ? 'Submitting Request...' : 'Confirm Appointment Request'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                  </button>
                  <span className="text-xs text-[#5B6D78]">
                    Reception confirms final slot timing by phone
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
