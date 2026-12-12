import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Clock, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { CLINIC_IMAGES } from '../shared/seedData';
import { buildTreatmentWhatsAppMessage, buildWhatsAppUrl } from '../shared/validation';
import { ClinicImage } from '../components/ClinicImage';
import { TreatmentIllustration } from '../components/TreatmentIllustration';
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

export function HomePage() {
  const { data } = useSiteData();
  const { treatments, doctor, gallery, testimonials, campaigns, blogPosts, settings } = data;
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedBookingSlug, setSelectedBookingSlug] = useState<string | undefined>(undefined);

  useDocumentMeta({
    title: `${settings.businessName} | Multispeciality Dental Care in Mayur Vihar Phase 3, Delhi`,
    description:
      'Personalised multispeciality dental care in Old Kondli, Mayur Vihar Phase 3, Delhi. Book consultations for dental implants, root canal, orthodontics, clear aligners, and preventive dentistry.',
    canonicalPath: '/',
  });

  const publishedStats = useMemo(
    () => (settings.stats || []).filter((s) => s.isPublished && s.label && s.value),
    [settings.stats],
  );

  const featuredBlogPosts = useMemo(() => blogPosts.slice(0, 3), [blogPosts]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(treatments.map((t) => t.category)));
    return ['All', ...unique];
  }, [treatments]);

  const filteredTreatments = useMemo(() => {
    if (activeCategory === 'All') return treatments;
    return treatments.filter((t) => t.category === activeCategory);
  }, [treatments, activeCategory]);

  const activePreviewTreatment = useMemo(() => {
    if (hoveredSlug) {
      const match = filteredTreatments.find((t) => t.slug === hoveredSlug);
      if (match) return match;
    }
    return filteredTreatments[0] || treatments[0] || null;
  }, [hoveredSlug, filteredTreatments, treatments]);

  const getDisplayTitle = (slug: string, title: string) => {
    if (slug === 'dental-braces' && title === 'Dental Braces') {
      return 'Orthodontics & Braces';
    }
    return title;
  };

  const handleBookTreatment = (slug: string) => {
    setSelectedBookingSlug(slug);
    const el = document.querySelector('#appointment');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* A. HERO SECTION — ASYMMETRIC EDITORIAL COMPOSITION */}
      <section id="home" className="bg-[#FAF9F6] border-b border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Asymmetric Editorial Column (5 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 lg:pt-6 flex flex-col justify-between"
            >
              <div>
                <p className="editorial-kicker">MAYUR VIHAR PHASE 3 · NEW DELHI</p>

                <h1
                  className="mt-5 font-display font-light text-[#142B3B] leading-[1.09] tracking-[-0.028em]"
                  style={{ fontSize: 'clamp(2.1rem, 3.3vw, 3.2rem)' }}
                >
                  Thoughtful Dentistry.
                  <br />
                  <span className="font-normal">Confident Smiles.</span>
                </h1>

                <p className="mt-6 text-[15px] sm:text-base text-[#525E65] leading-[1.7] max-w-md">
                  Personalised dental care designed around your comfort, wellbeing and long-term
                  oral health.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <a
                    href="#appointment"
                    className="inline-flex items-center justify-center px-6 py-3.5 text-[13px] font-medium tracking-[0.01em] text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors duration-200 whitespace-nowrap"
                  >
                    Book an Appointment
                  </a>
                  <a
                    href="#treatments"
                    className="group inline-flex items-center gap-2 px-5 py-3.5 text-[13px] font-medium text-[#142B3B] border border-[#142B3B]/20 hover:border-[#142B3B] rounded-[2px] transition-colors duration-200 whitespace-nowrap"
                  >
                    <span>Explore Treatments</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#438C83] group-hover:translate-x-0.5 transition-transform duration-200"
                      strokeWidth={1.75}
                    />
                  </a>
                </div>
              </div>

              {/* Minimal Location & Direct Contact Row */}
              <div className="mt-12 lg:mt-20 pt-6 border-t border-[#E8E7E2] grid sm:grid-cols-2 gap-5 text-xs">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#68747B]">Location</p>
                  <p className="mt-1.5 text-[#142B3B] leading-relaxed">
                    {settings.addressLine1}, {settings.addressLine2}, {settings.city} –{' '}
                    {settings.pincode}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#68747B]">
                    Reception Desk
                  </p>
                  <a
                    href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[#142B3B] hover:text-[#35726A] font-medium transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                    <span>+91 {settings.phone}</span>
                  </a>
                  <p className="mt-1 text-[#68747B]">Appointments & clinical enquiries</p>
                </div>
              </div>
            </motion.div>

            {/* Right Dominant Architectural Photograph (7 cols) */}
            <motion.figure
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="aspect-[16/11] w-full overflow-hidden rounded-[2px] bg-[#F3F1EC]">
                <ClinicImage
                  src={CLINIC_IMAGES.hero}
                  alt="Modern daylight dental treatment suite at Dr Pawar Dental Hospital"
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                />
              </div>
              <figcaption className="mt-3.5 flex items-center justify-between gap-4 text-xs text-[#68747B]">
                <span>
                  <span className="font-mono text-[11px] text-[#35726A] mr-2">01</span>
                  Clinical Operatory — Natural daylight and ergonomic treatment suite
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-[#68747B]">
                  Old Kondli, Delhi
                </span>
              </figcaption>
            </motion.figure>
          </div>
        </div>
      </section>

      {/* B. DYNAMIC EDITABLE CLINICAL HIGHLIGHTS (Non-Fabricated, Admin-Configurable) */}
      {publishedStats.length > 0 && (
        <section
          aria-label="Hospital clinical overview"
          className="bg-white border-b border-[#E8E7E2]"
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
              } divide-y sm:divide-y-0 sm:divide-x divide-[#E8E7E2]`}
            >
              {publishedStats.map((stat) => (
                <div key={stat.label} className="py-7 sm:py-9 px-3 sm:px-6 first:pl-0 last:pr-0">
                  <p className="font-display font-light text-2xl sm:text-3xl text-[#142B3B] tracking-[-0.02em] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-[#35726A] font-medium">
                    {stat.label}
                  </p>
                  {stat.note && (
                    <p className="mt-1 text-xs text-[#68747B] leading-relaxed">{stat.note}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* OPTIONAL HOSPITAL-APPROVED PROMOTIONAL CAMPAIGN REVEAL */}
      <CampaignSection campaigns={campaigns} />

      {/* C. EDITORIAL INTRODUCTION — OUR APPROACH */}
      <section id="about" className="py-24 lg:py-32 bg-white border-b border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="editorial-kicker">OUR APPROACH</p>
            <h2
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Care that puts you first.
            </h2>
          </div>

          <div className="mt-14 lg:mt-16 grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <figure className="lg:col-span-5">
              <div className="aspect-[4/3] lg:aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#FAF9F6]">
                <ClinicImage
                  src={CLINIC_IMAGES.about}
                  alt="Patient reception and consultation lounge at Dr Pawar Dental Hospital"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-3 text-xs text-[#68747B]">
                <span className="font-mono text-[11px] text-[#35726A] mr-2">02</span>
                Reception & consultation lounge designed for unhurried visits
              </figcaption>
            </figure>

            <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between">
              <div className="space-y-5 text-[15px] sm:text-base text-[#4A555C] leading-[1.8]">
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
              </div>

              <div className="mt-12 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
                {APPROACH_PRINCIPLES.map((item) => (
                  <div
                    key={item.index}
                    className="py-6 grid sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <span className="sm:col-span-2 font-mono text-xs text-[#35726A] tabular-nums">
                      {item.index}
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display font-medium text-base text-[#142B3B]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#68747B] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PATIENT CONCERN SELECTOR */}
      <PatientConcernSelector settings={settings} />

      {/* D. TREATMENT EXPERIENCE — EDITORIAL DIRECTORY */}
      <section id="treatments" className="py-24 lg:py-32 bg-[#FAF9F6] border-b border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#E8E7E2]">
            <div className="max-w-xl">
              <p className="editorial-kicker">CLINICAL SERVICES</p>
              <h2
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
              >
                Complete Dental Care
              </h2>
              <p className="mt-4 text-[15px] text-[#525E65] leading-relaxed">
                Explore our dental disciplines below. Select any treatment to review its benefits,
                clinical options, procedure stages, recovery guidance, and FAQs.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
              role="tablist"
              aria-label="Filter treatments by clinical category"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(cat);
                      setHoveredSlug(null);
                    }}
                    className={`pb-1.5 text-[13px] transition-colors duration-200 whitespace-nowrap cursor-pointer border-b ${
                      isActive
                        ? 'text-[#142B3B] font-medium border-[#142B3B]'
                        : 'text-[#68747B] hover:text-[#142B3B] border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-8 divide-y divide-[#E8E7E2]">
              {filteredTreatments.map((treatment, index) => {
                const displayIndex = String(treatment.displayOrder || index + 1).padStart(2, '0');
                const displayTitle = getDisplayTitle(treatment.slug, treatment.title);
                const isHighlighted = activePreviewTreatment?.slug === treatment.slug;

                return (
                  <div
                    key={treatment.slug}
                    onMouseEnter={() => setHoveredSlug(treatment.slug)}
                    onFocus={() => setHoveredSlug(treatment.slug)}
                    className={`group py-6 sm:py-7 px-3 sm:px-4 -mx-3 sm:-mx-4 transition-colors duration-200 ${
                      isHighlighted ? 'bg-white/80' : 'hover:bg-white/70'
                    }`}
                  >
                    <div className="grid grid-cols-12 gap-3 sm:gap-6 items-start">
                      <span className="col-span-2 sm:col-span-1 font-mono text-xs text-[#35726A] tabular-nums pt-1.5">
                        {displayIndex}.
                      </span>

                      <div className="col-span-10 sm:col-span-10">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <h3 className="font-display font-normal text-xl sm:text-[22px] text-[#142B3B] tracking-[-0.015em]">
                            <Link
                              to={`/treatments/${treatment.slug}`}
                              className="hover:text-[#35726A] transition-colors duration-200"
                            >
                              {displayTitle}
                            </Link>
                          </h3>
                          <span className="text-[11px] uppercase tracking-[0.14em] text-[#68747B]">
                            {treatment.category}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#68747B] leading-relaxed max-w-2xl">
                          {treatment.shortDescription}
                        </p>

                        <div className="mt-4 flex items-center gap-5 lg:hidden">
                          <Link
                            to={`/treatments/${treatment.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#142B3B] hover:text-[#35726A]"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#438C83]" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleBookTreatment(treatment.slug)}
                            className="text-xs font-medium text-[#35726A] hover:text-[#142B3B] underline underline-offset-4 cursor-pointer"
                          >
                            Book Appointment
                          </button>
                        </div>
                      </div>

                      <div className="hidden sm:flex sm:col-span-1 justify-end pt-1">
                        <Link
                          to={`/treatments/${treatment.slug}`}
                          aria-label={`View details for ${displayTitle}`}
                          className="inline-flex items-center justify-center w-9 h-9 text-[#68747B] group-hover:text-[#142B3B] transition-colors"
                        >
                          <ArrowUpRight
                            className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                            strokeWidth={1.6}
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {activePreviewTreatment && (
              <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 pt-4">
                <div className="bg-white border border-[#E8E7E2] rounded-[2px] overflow-hidden">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#FAF9F6] border-b border-[#E8E7E2]">
                    {activePreviewTreatment.imageUrl ? (
                      <ClinicImage
                        src={activePreviewTreatment.imageUrl}
                        alt={getDisplayTitle(
                          activePreviewTreatment.slug,
                          activePreviewTreatment.title,
                        )}
                        className="w-full h-full object-cover object-center transition-opacity duration-300"
                      />
                    ) : (
                      <TreatmentIllustration
                        slug={activePreviewTreatment.slug}
                        title={getDisplayTitle(
                          activePreviewTreatment.slug,
                          activePreviewTreatment.title,
                        )}
                        category={activePreviewTreatment.category}
                      />
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#35726A] font-medium">
                      {String(activePreviewTreatment.displayOrder).padStart(2, '0')} ·{' '}
                      {activePreviewTreatment.category}
                    </p>
                    <h3 className="mt-2 font-display font-medium text-xl text-[#142B3B]">
                      {getDisplayTitle(
                        activePreviewTreatment.slug,
                        activePreviewTreatment.title,
                      )}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#68747B] leading-relaxed">
                      {activePreviewTreatment.shortDescription}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#E8E7E2] flex items-center justify-between gap-3">
                      <Link
                        to={`/treatments/${activePreviewTreatment.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#142B3B] hover:text-[#35726A] transition-colors"
                      >
                        <span>Full Guide</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                      </Link>
                      <div className="flex items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            settings.whatsappNumber || settings.phone,
                            buildTreatmentWhatsAppMessage(
                              getDisplayTitle(
                                activePreviewTreatment.slug,
                                activePreviewTreatment.title,
                              ),
                            ),
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Enquire on WhatsApp about ${activePreviewTreatment.title}`}
                          className="w-8 h-8 inline-flex items-center justify-center border border-[#E8E7E2] hover:border-[#438C83] text-[#35726A] rounded-[2px] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleBookTreatment(activePreviewTreatment.slug)}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Book Visit
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>

          <p className="mt-10 text-xs text-[#68747B] max-w-2xl leading-relaxed">
            Clinical Note: Only hospital-confirmed services are published here. Specific clinical
            suitability and treatment sequencing are always confirmed in person.
          </p>
        </div>
      </section>

      {/* E. WHY CHOOSE US — ARCHITECTURAL PILLARS */}
      <section className="py-20 lg:py-28 bg-white border-b border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-8 items-end pb-12 border-b border-[#E8E7E2]">
            <div className="lg:col-span-6">
              <p className="editorial-kicker">WHY CHOOSE US</p>
              <h2
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.9rem)' }}
              >
                Measured clinical standards, centred on patient trust.
              </h2>
            </div>
            <p className="lg:col-span-5 lg:col-start-8 text-sm text-[#68747B] leading-relaxed">
              Every aspect of our hospital—from appointment pacing to diagnostic transparency—is
              designed to provide dependable dental care for East Delhi families.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <div key={pillar.index} className="pt-5 border-t border-[#E8E7E2]">
                <span className="font-mono text-xs text-[#35726A] tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="mt-3 font-display font-medium text-lg text-[#142B3B]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#68747B] leading-relaxed">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. DOCTOR PROFILE — EDITORIAL PORTRAIT SPREAD */}
      <section id="doctor" className="py-24 lg:py-32 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <figure className="lg:col-span-5">
              <div className="aspect-[3/4] max-w-md lg:max-w-none mx-auto overflow-hidden rounded-[2px] bg-[#FAF9F6]">
                <ClinicImage
                  src={doctor.portraitUrl || CLINIC_IMAGES.doctor}
                  alt={`${doctor.name} — ${doctor.roleTitle} at Dr Pawar Dental Hospital`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-3.5 flex items-center justify-between text-xs text-[#68747B]">
                <span>{doctor.name}</span>
                <span>{doctor.roleTitle}</span>
              </figcaption>
            </figure>

            <div className="lg:col-span-6 lg:col-start-7 lg:pt-4">
              <p className="editorial-kicker">OUR DOCTOR</p>
              <h2
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
              >
                {doctor.name}
              </h2>
              <p className="mt-2 text-sm text-[#35726A] font-medium">{doctor.roleTitle}</p>

              <p className="mt-6 text-[15px] sm:text-base text-[#4A555C] leading-[1.8]">
                {doctor.bio}
              </p>

              <dl className="mt-10 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#68747B] pt-0.5">
                    Qualifications
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142B3B] leading-relaxed">
                    {doctor.qualifications}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#68747B] pt-0.5">
                    Specialisation
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142B3B] leading-relaxed">
                    {doctor.specialisation}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#68747B] pt-0.5">
                    Experience
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142B3B] leading-relaxed">
                    {doctor.experience}
                  </dd>
                </div>
                <div className="py-4 grid sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#68747B] pt-0.5">
                    Registration
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#142B3B] leading-relaxed">
                    {doctor.registrationNote}
                  </dd>
                </div>
              </dl>

              {doctor.verificationNote && (
                <p className="mt-6 text-xs text-[#68747B] leading-relaxed">
                  {doctor.verificationNote}
                </p>
              )}

              <div className="mt-8">
                <a
                  href="#appointment"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors duration-200"
                >
                  <span>Schedule a Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* G & H. CLINIC ENVIRONMENT + INTERACTIVE BEFORE & AFTER GALLERY */}
      <BeforeAfterGallery items={gallery} />

      {/* I. PATIENT TESTIMONIALS & GOOGLE REVIEWS */}
      <TestimonialsSection testimonials={testimonials} settings={settings} />

      {/* DENTAL EDUCATION JOURNAL PREVIEW */}
      {featuredBlogPosts.length > 0 && (
        <section className="py-24 lg:py-28 bg-white border-b border-[#E8E7E2]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-[#E8E7E2]">
              <div className="max-w-xl">
                <p className="editorial-kicker">DENTAL EDUCATION</p>
                <h2
                  className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
                  style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.85rem)' }}
                >
                  Patient Guides & Preventive Insights
                </h2>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#142B3B] hover:text-[#35726A] transition-colors"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="mt-10 grid md:grid-cols-3 gap-8">
              {featuredBlogPosts.map((post) => (
                <article key={post.slug} className="group flex flex-col justify-between">
                  <div>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="block aspect-[16/10] overflow-hidden rounded-[2px] border border-[#E8E7E2] bg-[#FAF9F6]"
                    >
                      <ClinicImage
                        src={post.featuredImageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </Link>
                    <div className="mt-4 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#35726A]">
                      <span>{post.category}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[#68747B]">
                        <Clock className="w-3 h-3" strokeWidth={1.6} />
                        {post.readingTimeMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display font-medium text-lg text-[#142B3B] leading-snug group-hover:text-[#35726A] transition-colors">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-2 text-sm text-[#68747B] line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E8E7E2]">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#142B3B] group-hover:text-[#35726A] transition-colors"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CGHS / DGEHS HEALTHCARE INFORMATION */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="editorial-kicker">HEALTHCARE ACCESS</p>
              <h2
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.15] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)' }}
              >
                CGHS & DGEHS Empanelment
              </h2>
              <p className="mt-4 text-sm text-[#68747B] leading-relaxed">
                Government health scheme coverage and documentation guidelines are updated solely
                upon official confirmation from hospital administration.
              </p>
              <a
                href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-[#142B3B] hover:text-[#35726A] underline underline-offset-4 transition-colors tabular-nums"
              >
                <span>Confirm eligibility at +91 {settings.phone}</span>
              </a>
            </div>

            <div className="lg:col-span-7 lg:col-start-6 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
              <div className="py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display font-medium text-lg text-[#142B3B]">
                    CGHS — Central Government Health Scheme
                  </h3>
                  <span className="text-xs text-[#35726A] font-medium">{settings.cghsStatus}</span>
                </div>
                <p className="mt-3 text-sm text-[#68747B] leading-relaxed">{settings.cghsNote}</p>
              </div>

              <div className="py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display font-medium text-lg text-[#142B3B]">
                    DGEHS — Delhi Government Employees Health Scheme
                  </h3>
                  <span className="text-xs text-[#35726A] font-medium">{settings.dgehsStatus}</span>
                </div>
                <p className="mt-3 text-sm text-[#68747B] leading-relaxed">{settings.dgehsNote}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* J. ADVANCED APPOINTMENT BOOKING */}
      <AppointmentSection
        treatments={treatments}
        settings={settings}
        preselectedTreatmentSlug={selectedBookingSlug}
      />

      {/* L. CONTACT & INTERACTIVE MAP */}
      <ContactSection settings={settings} />

      {/* K. INTERACTIVE SEARCHABLE FAQ */}
      <FaqSection />
    </main>
  );
}
