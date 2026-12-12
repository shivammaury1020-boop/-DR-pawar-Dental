import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Phone, ShieldCheck } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { CLINIC_IMAGES } from '../shared/seedData';
import { ClinicImage } from '../components/ClinicImage';
import { ClipReveal, ParallaxFrame, Reveal, Tilt3D } from '../components/MotionPrimitives';
import { BeforeAfterGallery } from '../components/BeforeAfterGallery';
import { PatientConcernSelector } from '../components/PatientConcernSelector';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { CampaignSection } from '../components/CampaignSection';
import { AppointmentSection } from '../components/AppointmentSection';
import { ContactSection } from '../components/ContactSection';
import { FaqSection } from '../components/FaqSection';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const APPROACH_PRINCIPLES = [
  {
    index: '01',
    title: 'Conservative, Tooth-Preserving Care',
    detail:
      'Every consultation begins with attentive listening and careful diagnosis—prioritising natural tooth preservation and practical long-term options.',
  },
  {
    index: '02',
    title: 'Unrushed, Transparent Planning',
    detail:
      'Findings, procedural stages, and care alternatives are explained plainly before treatment begins, with zero pressure or opaque jargon.',
  },
  {
    index: '03',
    title: 'Disciplined Hygiene & Calm Spaces',
    detail:
      'Structured instrument sterilisation protocols paired with naturally lit, composed clinical rooms designed to ease dental anxiety.',
  },
];

const WHY_CHOOSE_PILLARS = [
  {
    index: '01',
    title: 'Diagnostic-First Dentistry',
    detail:
      'Treatment recommendations follow careful clinical assessment and imaging only when necessary, ensuring clarity before committing to any procedure.',
  },
  {
    index: '02',
    title: 'Comfort-Focused Protocols',
    detail:
      'Gentle local anaesthesia, calm communication, and paced visits help anxious adults and first-time pediatric patients feel at ease.',
  },
  {
    index: '03',
    title: 'Multispeciality Convenience',
    detail:
      'Preventive check-ups, restorative care, endodontics, implants, and orthodontic alignment coordinated under one roof in Mayur Vihar Phase 3.',
  },
  {
    index: '04',
    title: 'Honest Clinical Communication',
    detail:
      'Straightforward discussions around suitability, realistic timelines, aftercare, and government health scheme verification without inflated promises.',
  },
];

const RETIRED_AI_DOCTOR_PORTRAIT = 'doctor_tarun_pawar_1797011121224.jpg';

export function HomePage() {
  const { data } = useSiteData();
  const { treatments, doctor, gallery, testimonials, campaigns, settings } = data;

  useDocumentMeta({
    title: `${settings.businessName} | Multispeciality Dental Care in Mayur Vihar Phase 3, Delhi`,
    description:
      'Thoughtful, personalised multispeciality dental care in Old Kondli, Mayur Vihar Phase 3, Delhi. Book consultations for comprehensive oral health and preventive dentistry.',
    canonicalPath: '/',
  });

  const publishedStats = useMemo(
    () => (settings.stats || []).filter((s) => s.isPublished && s.label && s.value),
    [settings.stats],
  );

  const hasApprovedDoctorPortrait = Boolean(
    doctor.portraitUrl &&
      doctor.portraitUrl.trim().length > 0 &&
      !doctor.portraitUrl.includes(RETIRED_AI_DOCTOR_PORTRAIT),
  );

  const doctorInitials = useMemo(() => {
    const cleaned = doctor.name.replace(/^Dr\.?\s*/i, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DP';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [doctor.name]);

  return (
    <main>
      {/* A. HERO SECTION — REAL MEDICAL ARCHITECTURE + SUBTLE 3D DEPTH */}
      <section id="home" className="bg-[#FAFAF8] border-b border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Medical Column (5 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col justify-between"
            >
              <div>
                <p className="editorial-kicker">MAYUR VIHAR PHASE 3 · NEW DELHI</p>

                <h1
                  className="mt-5 font-display font-light text-[#142D40] leading-[1.08] tracking-[-0.028em]"
                  style={{ fontSize: 'clamp(2.15rem, 3.5vw, 3.35rem)' }}
                >
                  Advanced Dental Care.
                  <br />
                  <span className="font-medium">A More Confident Smile.</span>
                </h1>

                <p className="mt-6 text-[15px] sm:text-base text-[#34434D] leading-[1.75] max-w-md">
                  Thoughtful, personalised dental care designed around your comfort and long-term
                  oral health.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#appointment"
                    className="medical-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[13px] font-medium tracking-[0.01em] text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px] whitespace-nowrap"
                  >
                    <span>Book Appointment</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                  </a>
                  <a
                    href="#environment"
                    className="inline-flex items-center justify-center px-5 py-3.5 text-[13px] font-medium text-[#142D40] bg-white border border-[#C8D8E0] hover:border-[#398C83] hover:bg-[#EAF2F5]/55 rounded-[3px] transition-all duration-200 active:scale-[0.985] whitespace-nowrap"
                  >
                    Explore Our Hospital
                  </a>
                </div>
              </div>

              {/* Minimal Location & Direct Contact Row */}
              <div className="mt-12 lg:mt-16 pt-6 border-t border-[#DCE6EB] grid sm:grid-cols-2 gap-5 text-xs">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B6D78] font-medium">
                    Location
                  </p>
                  <p className="mt-1.5 text-[#142D40] leading-relaxed">
                    {settings.addressLine1}, {settings.addressLine2}, {settings.city} –{' '}
                    {settings.pincode}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B6D78] font-medium">
                    Reception Desk
                  </p>
                  <a
                    href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[#142D40] hover:text-[#2A6E67] font-semibold transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} />
                    <span>+91 {settings.phone}</span>
                  </a>
                  <p className="mt-1 text-[#5B6D78]">Appointments & clinical enquiries</p>
                </div>
              </div>
            </motion.div>

            {/* Right Dominant Documentary Photograph with Subtle 3D Depth & Scroll Parallax (7 cols) */}
            <figure className="lg:col-span-7">
              <div className="relative">
                {/* Architectural recessed Soft Medical Blue depth plate */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-x-2 -bottom-2.5 top-3 rounded-[4px] bg-[#EAF2F5] border border-[#DCE6EB]"
                />
                <Tilt3D maxTilt={2.4} className="relative z-10">
                  <ClipReveal immediate className="rounded-[4px] overflow-hidden border border-[#DCE6EB] bg-[#EAF2F5]">
                    <ParallaxFrame offset={14} className="aspect-[16/10] sm:aspect-[16/11] w-full">
                      <ClinicImage
                        src={CLINIC_IMAGES.hero}
                        alt="Natural daylight clinical dental operatory suite — illustrative reference view"
                        className="w-full h-full object-cover object-center"
                        loading="eager"
                      />
                    </ParallaxFrame>
                  </ClipReveal>
                </Tilt3D>
              </div>
              <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6D78]">
                <span>
                  <span className="font-mono text-[11px] text-[#2A6E67] font-medium mr-2">01</span>
                  Daylight Dental Operatory — Illustrative clinical environment reference
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-[#5B6D78]">
                  Old Kondli · Delhi
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* B. DYNAMIC EDITABLE CLINICAL HIGHLIGHTS (Admin-Configurable) */}
      {publishedStats.length > 0 && (
        <section
          aria-label="Hospital clinical overview"
          className="bg-white border-b border-[#DCE6EB]"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
            <div
              className={`grid grid-cols-2 ${
                publishedStats.length === 1
                  ? 'lg:grid-cols-1'
                  : publishedStats.length === 2
                  ? 'lg:grid-cols-2'
                  : publishedStats.length === 3
                  ? 'lg:grid-cols-3'
                  : 'lg:grid-cols-4'
              } divide-y sm:divide-y-0 sm:divide-x divide-[#DCE6EB]`}
            >
              {publishedStats.map((stat, idx) => (
                <Reveal
                  key={stat.label}
                  delay={idx * 0.06}
                  className="py-7 sm:py-9 px-3 sm:px-6 first:pl-0 last:pr-0"
                >
                  <p className="font-display font-light text-2xl sm:text-3xl text-[#142D40] tracking-[-0.02em] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-[#2A6E67] font-semibold">
                    {stat.label}
                  </p>
                  {stat.note && (
                    <p className="mt-1 text-xs text-[#5B6D78] leading-relaxed">{stat.note}</p>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* OPTIONAL HOSPITAL-APPROVED PROMOTIONAL CAMPAIGN REVEAL */}
      <CampaignSection campaigns={campaigns} />

      {/* C. EDITORIAL INTRODUCTION — OUR APPROACH */}
      <section id="about" className="py-24 lg:py-32 bg-white border-b border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl">
            <p className="editorial-kicker">OUR APPROACH</p>
            <h2
              className="mt-4 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Care that puts your comfort first.
            </h2>
          </Reveal>

          <div className="mt-14 lg:mt-16 grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <figure className="lg:col-span-5">
              <Tilt3D maxTilt={2.8}>
                <ClipReveal className="rounded-[4px] overflow-hidden border border-[#DCE6EB] bg-[#EAF2F5]">
                  <ParallaxFrame offset={16} className="aspect-[4/3] lg:aspect-[3/4] w-full">
                    <ClinicImage
                      src={CLINIC_IMAGES.about}
                      alt="Calm dental hospital reception and patient waiting lounge — illustrative reference"
                      className="w-full h-full object-cover object-center"
                    />
                  </ParallaxFrame>
                </ClipReveal>
              </Tilt3D>
              <figcaption className="mt-3.5 text-xs text-[#5B6D78]">
                <span className="font-mono text-[11px] text-[#2A6E67] font-medium mr-2">02</span>
                Reception & patient lounge — Illustrative interior reference
              </figcaption>
            </figure>

            <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between">
              <Reveal delay={0.08} className="space-y-5 text-[15px] sm:text-base text-[#34434D] leading-[1.82]">
                <p>
                  Dr Pawar Dental Hospital serves individuals and families across Old Kondli, Mayur
                  Vihar Phase 3, and East Delhi with a quiet, measured standard of multispeciality
                  dentistry.
                </p>
                <p>
                  We believe clinical care should never feel rushed or impersonal. Whether you are
                  visiting for a preventive oral examination, restorative care, or orthodontic
                  alignment, every appointment is structured around clear diagnostic insight, gentle
                  execution, and lasting oral health.
                </p>
              </Reveal>

              <div className="mt-12 border-t border-[#DCE6EB] divide-y divide-[#DCE6EB]">
                {APPROACH_PRINCIPLES.map((item, idx) => (
                  <Reveal
                    key={item.index}
                    delay={0.06 * idx}
                    className="py-6 grid sm:grid-cols-12 gap-2 sm:gap-6 items-baseline group"
                  >
                    <span className="sm:col-span-2 font-mono text-xs text-[#2A6E67] font-medium tabular-nums">
                      {item.index}
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display font-semibold text-base text-[#142D40] group-hover:text-[#2A6E67] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#5B6D78] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PATIENT CONCERN SELECTOR */}
      <PatientConcernSelector settings={settings} />

      {/* WHY CHOOSE US — SOFT MEDICAL BLUE ARCHITECTURAL PILLARS WITH SUBTLE 3D DEPTH */}
      <section className="py-20 lg:py-28 bg-[#EAF2F5] border-b border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="grid lg:grid-cols-12 gap-8 items-end pb-12 border-b border-[#CFE0E8]">
            <div className="lg:col-span-6">
              <p className="editorial-kicker">WHY CHOOSE US</p>
              <h2
                className="mt-4 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.9rem)' }}
              >
                Measured clinical standards, centred on patient trust.
              </h2>
            </div>
            <p className="lg:col-span-5 lg:col-start-8 text-sm text-[#34434D] leading-relaxed">
              Every aspect of our hospital—from appointment pacing to diagnostic transparency—is
              designed to provide dependable dental care for East Delhi families.
            </p>
          </Reveal>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.index} delay={idx * 0.06} className="h-full">
                <Tilt3D maxTilt={3.6} className="h-full">
                  <article className="h-full bg-white border border-[#DCE6EB] rounded-[4px] p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-[#398C83]/50">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[#2A6E67] font-medium tabular-nums">
                          {pillar.index}
                        </span>
                        <span className="w-6 h-[1.5px] bg-[#398C83]/50" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 font-display font-semibold text-lg text-[#142D40] leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#5B6D78] leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  </article>
                </Tilt3D>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* F. DOCTOR PROFILE — HONEST CLINICAL IDENTITY & OPTIONAL UPLOADED PORTRAIT */}
      <section id="doctor" className="py-24 lg:py-32 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <figure className="lg:col-span-5">
              <Tilt3D maxTilt={2.6}>
                {hasApprovedDoctorPortrait ? (
                  <ClipReveal className="aspect-[3/4] max-w-md lg:max-w-none mx-auto overflow-hidden rounded-[4px] border border-[#DCE6EB] bg-[#EAF2F5]">
                    <ClinicImage
                      src={doctor.portraitUrl}
                      alt={`${doctor.name} — ${doctor.roleTitle} at Dr Pawar Dental Hospital`}
                      className="w-full h-full object-cover object-top"
                    />
                  </ClipReveal>
                ) : (
                  <ClipReveal className="relative aspect-[3/4] max-w-md lg:max-w-none mx-auto overflow-hidden rounded-[4px] border border-[#DCE6EB] bg-[#142D40] text-white flex flex-col justify-between p-7 sm:p-9">
                    {/* Subtle architectural background texture (real clinic corridor, zero fabricated AI face) */}
                    <img
                      src={CLINIC_IMAGES.architecture}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-[#142D40]/75 via-[#142D40]/85 to-[#0D202F]/95"
                    />

                    <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/15 pb-5">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#85C4BC] font-medium">
                        Lead Clinician Profile
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#85C4BC]" strokeWidth={1.7} />
                    </div>

                    <div className="relative z-10 my-auto py-8">
                      <div className="w-20 h-20 rounded-[4px] border border-[#85C4BC]/45 bg-white/[0.06] flex items-center justify-center">
                        <span className="font-display font-light text-3xl tracking-[0.06em] text-white">
                          {doctorInitials}
                        </span>
                      </div>
                      <p className="mt-6 font-display font-light text-2xl sm:text-3xl text-white tracking-[-0.02em]">
                        {doctor.name}
                      </p>
                      <p className="mt-1.5 text-sm text-[#85C4BC] font-medium">
                        {doctor.roleTitle}
                      </p>
                      <p className="mt-4 text-xs text-[#CBD7DF] leading-relaxed max-w-xs">
                        Dr Pawar Dental Hospital · Old Kondli, Mayur Vihar Phase 3, New Delhi
                      </p>
                    </div>

                    <div className="relative z-10 pt-5 border-t border-white/15">
                      <p className="text-[11px] text-[#A9BCC8] leading-relaxed">
                        Official clinician portrait is published directly from the Staff Admin
                        Portal once supplied by Dr. Tarun Pawar — we never display AI-generated
                        portraits in place of our clinicians.
                      </p>
                    </div>
                  </ClipReveal>
                )}
              </Tilt3D>
              <figcaption className="mt-3.5 flex items-center justify-between text-xs text-[#5B6D78]">
                <span className="font-medium text-[#142D40]">{doctor.name}</span>
                <span>{doctor.roleTitle}</span>
              </figcaption>
            </figure>

            <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7 lg:pt-4">
              <p className="editorial-kicker">OUR DOCTOR</p>
              <h2
                className="mt-4 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
              >
                {doctor.name}
              </h2>
              <p className="mt-2 text-sm text-[#2A6E67] font-semibold">{doctor.roleTitle}</p>

              <p className="mt-6 text-[15px] sm:text-base text-[#34434D] leading-[1.82]">
                {doctor.bio}
              </p>

              <dl className="mt-10 border-t border-[#DCE6EB] divide-y divide-[#DCE6EB]">
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#5B6D78] font-medium pt-0.5">
                    Qualifications
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142D40] leading-relaxed">
                    {doctor.qualifications}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#5B6D78] font-medium pt-0.5">
                    Specialisation
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142D40] leading-relaxed">
                    {doctor.specialisation}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#5B6D78] font-medium pt-0.5">
                    Experience
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142D40] leading-relaxed">
                    {doctor.experience}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#5B6D78] font-medium pt-0.5">
                    Registration
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142D40] leading-relaxed">
                    {doctor.registrationNote}
                  </dd>
                </div>
              </dl>

              {doctor.verificationNote && (
                <p className="mt-6 text-xs text-[#5B6D78] leading-relaxed bg-[#FAFAF8] border border-[#DCE6EB] rounded-[3px] px-4 py-3">
                  {doctor.verificationNote}
                </p>
              )}

              <div className="mt-8">
                <a
                  href="#appointment"
                  className="medical-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px]"
                >
                  <span>Schedule a Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* G & H. HORIZONTAL EDITORIAL HOSPITAL ENVIRONMENT GALLERY + CONSENT COMPARISON */}
      <BeforeAfterGallery items={gallery} />

      {/* I. PATIENT TESTIMONIALS & GOOGLE REVIEWS */}
      <TestimonialsSection testimonials={testimonials} settings={settings} />

      {/* CGHS / DGEHS HEALTHCARE INFORMATION */}
      <section className="py-20 lg:py-28 bg-white border-t border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-4">
              <p className="editorial-kicker">HEALTHCARE ACCESS</p>
              <h2
                className="mt-4 font-display font-light text-[#142D40] leading-[1.15] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)' }}
              >
                CGHS & DGEHS Empanelment
              </h2>
              <p className="mt-4 text-sm text-[#5B6D78] leading-relaxed">
                Government health scheme coverage and documentation guidelines are updated solely
                upon official confirmation from hospital administration.
              </p>
              <a
                href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[#142D40] hover:text-[#2A6E67] underline underline-offset-4 transition-colors tabular-nums"
              >
                <span>Confirm eligibility at +91 {settings.phone}</span>
              </a>
            </Reveal>

            <div className="lg:col-span-7 lg:col-start-6 border-t border-[#DCE6EB] divide-y divide-[#DCE6EB]">
              <Reveal delay={0.05} className="py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display font-semibold text-lg text-[#142D40]">
                    CGHS — Central Government Health Scheme
                  </h3>
                  <span className="text-xs text-[#2A6E67] font-semibold">
                    {settings.cghsStatus}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[#5B6D78] leading-relaxed">{settings.cghsNote}</p>
              </Reveal>

              <Reveal delay={0.1} className="py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display font-semibold text-lg text-[#142D40]">
                    DGEHS — Delhi Government Employees Health Scheme
                  </h3>
                  <span className="text-xs text-[#2A6E67] font-semibold">
                    {settings.dgehsStatus}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[#5B6D78] leading-relaxed">{settings.dgehsNote}</p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* J. ADVANCED APPOINTMENT BOOKING */}
      <AppointmentSection treatments={treatments} settings={settings} />

      {/* L. CONTACT & INTERACTIVE MAP */}
      <ContactSection settings={settings} />

      {/* K. INTERACTIVE SEARCHABLE FAQ */}
      <FaqSection />
    </main>
  );
}
