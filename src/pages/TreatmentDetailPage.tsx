import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ClinicImage } from '../components/ClinicImage';
import { TreatmentIllustration } from '../components/TreatmentIllustration';
import { AppointmentSection } from '../components/AppointmentSection';
import {
  StickyTreatmentNav,
  type TreatmentSectionLink,
} from '../components/StickyTreatmentNav';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  buildTreatmentWhatsAppMessage,
  buildWhatsAppUrl,
  resolveTreatmentSlugAlias,
} from '../shared/validation';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function TreatmentDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data } = useSiteData();
  const { treatments, gallery, settings } = data;
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    caption: string;
  } | null>(null);

  const resolvedSlug = resolveTreatmentSlugAlias(slug);
  const treatment = treatments.find(
    (t) => t.slug === resolvedSlug || t.slug === slug,
  );
  const relatedTreatments = treatments
    .filter((t) => t.slug !== treatment?.slug)
    .slice(0, 3);

  const displayTitle =
    treatment && treatment.slug === 'dental-braces' && treatment.title === 'Dental Braces'
      ? 'Orthodontics & Braces'
      : treatment?.title || '';

  const clinicPhotos = useMemo(
    () => gallery.filter((g) => g.beforeImageUrl).slice(0, 3),
    [gallery],
  );

  const sectionLinks = useMemo<TreatmentSectionLink[]>(() => {
    if (!treatment) return [];
    const list: TreatmentSectionLink[] = [{ id: 'overview', label: 'Overview' }];
    if (treatment.benefits.length > 0) {
      list.push({ id: 'benefits', label: 'Benefits' });
    }
    if (treatment.options.length > 0) {
      list.push({ id: 'options', label: 'Treatment Options' });
    }
    list.push({ id: 'procedure', label: 'Procedure' });
    if (treatment.recoveryNotes) {
      list.push({ id: 'recovery', label: 'Recovery & Aftercare' });
    }
    if (clinicPhotos.length > 0) {
      list.push({ id: 'clinic-photos', label: 'Clinic Environment' });
    }
    if (treatment.faqs.length > 0) {
      list.push({ id: 'faqs', label: 'FAQs' });
    }
    list.push({ id: 'appointment', label: 'Book Consultation' });
    return list;
  }, [treatment, clinicPhotos.length]);

  const structuredData = useMemo(() => {
    if (!treatment) return null;
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'MedicalProcedure',
        name: displayTitle,
        description: treatment.overview,
        procedureType: treatment.category,
        provider: {
          '@type': 'Dentist',
          name: settings.businessName,
          telephone: `+91-${settings.phone}`,
          address: {
            '@type': 'PostalAddress',
            streetAddress: `${settings.addressLine1}, ${settings.addressLine2}`,
            addressLocality: settings.city,
            postalCode: settings.pincode,
            addressCountry: 'IN',
          },
        },
      },
    ];
    if (treatment.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: treatment.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      });
    }
    return {
      '@context': 'https://schema.org',
      '@graph': graph,
    };
  }, [treatment, displayTitle, settings]);

  useDocumentMeta({
    title:
      treatment?.seoTitle ||
      (treatment
        ? `${displayTitle} | ${settings.businessName}, Mayur Vihar Phase 3`
        : 'Treatment Not Found | Dr Pawar Dental Hospital'),
    description:
      treatment?.seoDescription ||
      treatment?.shortDescription ||
      'Explore multispeciality dental treatments at Dr Pawar Dental Hospital, Delhi.',
    canonicalPath: treatment ? `/treatments/${treatment.slug}` : undefined,
    jsonLd: structuredData,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [resolvedSlug]);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  if (!treatment) {
    return (
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-28 text-center">
        <p className="editorial-kicker">404 · NOT FOUND</p>
        <h1 className="mt-4 font-display font-light text-3xl sm:text-4xl text-[#142B3B]">
          Treatment Page Not Found
        </h1>
        <p className="mt-4 text-sm text-[#68747B]">
          The requested dental treatment page could not be found. Browse all available services on
          our homepage.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Return to Homepage</span>
        </Link>
      </main>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.phone,
    buildTreatmentWhatsAppMessage(displayTitle),
  );

  return (
    <main>
      {/* 1 & 2. Breadcrumb Navigation & Premium Editorial Hero */}
      <section className="bg-[#FAF9F6] border-b border-[#E8E7E2] py-12 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-xs text-[#68747B]">
            <Link to="/" className="hover:text-[#142B3B] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/#treatments" className="hover:text-[#142B3B] transition-colors">
              Treatments
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#142B3B] font-medium">{displayTitle}</span>
          </nav>

          <div className="mt-9 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 lg:pt-1">
              <p className="editorial-kicker">
                {String(treatment.displayOrder).padStart(2, '0')} · {treatment.category}
              </p>
              <h1
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.1] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)' }}
              >
                {displayTitle}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base text-[#4A555C] leading-[1.8]">
                {treatment.shortDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#appointment"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-[13px] font-medium text-[#142B3B] border border-[#142B3B]/20 bg-white hover:border-[#438C83] rounded-[2px] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                  <span>WhatsApp Enquiry</span>
                </a>
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-2 px-4 py-3.5 text-[13px] font-medium text-[#35726A] hover:text-[#142B3B] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>+91 {settings.phone}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/11] w-full rounded-[2px] overflow-hidden border border-[#E8E7E2] bg-white">
                {treatment.imageUrl ? (
                  <ClinicImage
                    src={treatment.imageUrl}
                    alt={displayTitle}
                    className="w-full h-full object-cover object-center"
                    loading="eager"
                  />
                ) : (
                  <TreatmentIllustration
                    slug={treatment.slug}
                    title={displayTitle}
                    category={treatment.category}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Treatment Section Navigation */}
      <StickyTreatmentNav sections={sectionLinks} />

      {/* 3. Treatment Introduction / Overview */}
      <section id="overview" className="scroll-mt-36 py-20 lg:py-24 bg-white border-b border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4">
            <p className="editorial-kicker">01 · OVERVIEW</p>
            <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
              Clinical Introduction
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5">
            <p className="text-[15px] sm:text-base text-[#4A555C] leading-[1.85]">
              {treatment.overview}
            </p>
            <div className="pt-5 border-t border-[#E8E7E2] grid sm:grid-cols-2 gap-6 text-xs text-[#68747B]">
              <div>
                <p className="uppercase tracking-[0.14em] text-[#35726A] font-medium">
                  Clinical Suitability
                </p>
                <p className="mt-2 leading-relaxed text-[#525E65]">{treatment.suitabilityNotes}</p>
              </div>
              <div>
                <p className="uppercase tracking-[0.14em] text-[#35726A] font-medium">
                  Patient Advisory
                </p>
                <p className="mt-2 leading-relaxed">
                  General dental education only. Suitability, duration, and treatment fees are
                  confirmed strictly following an in-person examination at {settings.businessName}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Benefits */}
      {treatment.benefits.length > 0 && (
        <section
          id="benefits"
          className="scroll-mt-36 py-20 lg:py-24 bg-[#FAF9F6] border-b border-[#E8E7E2]"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="editorial-kicker">02 · CLINICAL BENEFITS</p>
              <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
                Why Patients Consider {displayTitle}
              </h2>
            </div>
            <ul className="lg:col-span-8 grid sm:grid-cols-2 gap-6">
              {treatment.benefits.map((benefit, idx) => (
                <li
                  key={benefit}
                  className="bg-white border border-[#E8E7E2] rounded-[2px] p-6 flex items-start gap-4"
                >
                  <span className="w-7 h-7 rounded-[2px] bg-[#FAF9F6] border border-[#E8E7E2] text-[#35726A] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] text-[#35726A] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <p className="mt-1 text-sm text-[#142B3B] leading-relaxed">{benefit}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Available Treatment Options */}
      {treatment.options.length > 0 && (
        <section
          id="options"
          className="scroll-mt-36 py-20 lg:py-24 bg-white border-b border-[#E8E7E2]"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
            <div className="max-w-2xl">
              <p className="editorial-kicker">03 · TREATMENT OPTIONS</p>
              <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
                Available Clinical Approaches
              </h2>
              <p className="mt-3 text-sm text-[#68747B] leading-relaxed">
                During consultation, your clinician discusses the most conservative option suited to
                your oral anatomy, comfort, and long-term oral health.
              </p>
            </div>

            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {treatment.options.map((opt, idx) => (
                <div
                  key={opt.name}
                  className="bg-[#FAF9F6] border border-[#E8E7E2] rounded-[2px] p-7 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-xs text-[#35726A] tabular-nums">
                      OPTION {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-3 font-display font-medium text-lg text-[#142B3B]">
                      {opt.name}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#525E65] leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E8E7E2]">
                    <a
                      href="#appointment"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#142B3B] hover:text-[#35726A] transition-colors"
                    >
                      <span>Discuss during consultation</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Treatment Process */}
      <section
        id="procedure"
        className="scroll-mt-36 py-20 lg:py-24 bg-[#FAF9F6] border-b border-[#E8E7E2]"
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-36">
            <p className="editorial-kicker">04 · CLINICAL SEQUENCE</p>
            <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
              Step-by-Step Care Process
            </h2>
            <p className="mt-3 text-sm text-[#68747B] leading-relaxed">
              Your actual sequence is personalised following diagnostic assessment and X-ray review
              where indicated.
            </p>
          </div>

          <ol className="lg:col-span-8 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
            {treatment.procedureSteps.map((step, index) => (
              <li
                key={step.title}
                className="py-6 sm:py-7 grid sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <span className="sm:col-span-2 font-mono text-xs text-[#35726A] tabular-nums">
                  STAGE {String(index + 1).padStart(2, '0')}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-display font-medium text-lg text-[#142B3B]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#525E65] leading-relaxed">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Recovery & Aftercare Information */}
      {treatment.recoveryNotes && (
        <section
          id="recovery"
          className="scroll-mt-36 py-20 lg:py-24 bg-white border-b border-[#E8E7E2]"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="editorial-kicker">05 · RECOVERY & AFTERCARE</p>
              <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
                Post-Treatment Care Guidance
              </h2>
            </div>
            <div className="lg:col-span-8 bg-[#FAF9F6] border border-[#E8E7E2] rounded-[2px] p-7 sm:p-9">
              <p className="text-[15px] text-[#4A555C] leading-[1.85]">
                {treatment.recoveryNotes}
              </p>
              <p className="mt-6 pt-5 border-t border-[#E8E7E2] text-xs text-[#68747B] leading-relaxed">
                Always follow the written personalised aftercare instructions provided by Dr. Tarun
                Pawar after your appointment. Contact reception at +91 {settings.phone} if you have
                post-visit questions.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 8. Relevant Clinic Photographs */}
      {clinicPhotos.length > 0 && (
        <section
          id="clinic-photos"
          className="scroll-mt-36 py-20 lg:py-24 bg-[#FAF9F6] border-b border-[#E8E7E2]"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="editorial-kicker">06 · CLINICAL ENVIRONMENT</p>
                <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
                  Inside Dr Pawar Dental Hospital
                </h2>
              </div>
              <p className="text-xs text-[#68747B]">Select any photograph to view full screen</p>
            </div>

            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {clinicPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: photo.beforeImageUrl,
                      title: photo.title,
                      caption: photo.caption,
                    })
                  }
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[16/11] w-full overflow-hidden rounded-[2px] border border-[#E8E7E2] bg-white">
                    <ClinicImage
                      src={photo.beforeImageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                  <p className="mt-3 font-display text-sm font-medium text-[#142B3B] group-hover:text-[#35726A] transition-colors">
                    {photo.title}
                  </p>
                  <p className="mt-1 text-xs text-[#68747B] line-clamp-2">{photo.caption}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Related FAQs */}
      {treatment.faqs.length > 0 && (
        <section id="faqs" className="scroll-mt-36 py-20 lg:py-24 bg-white">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="editorial-kicker">07 · PATIENT QUESTIONS</p>
              <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
                Frequently Asked About {displayTitle}
              </h2>
              <p className="mt-3 text-sm text-[#68747B] leading-relaxed">
                Have another question? Send our reception team a WhatsApp message or ask directly
                during your visit.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={treatment.faqs} defaultOpenIndex={0} />
            </div>
          </div>
        </section>
      )}

      {/* 10. Pre-selected Appointment Section */}
      <AppointmentSection
        treatments={treatments}
        settings={settings}
        preselectedTreatmentSlug={treatment.slug}
      />

      {/* Explore Other Treatments */}
      <section className="py-20 bg-[#FAF9F6] border-t border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-8 border-b border-[#E8E7E2]">
            <h2 className="font-display font-light text-2xl sm:text-3xl text-[#142B3B]">
              Explore Other Dental Services
            </h2>
            <Link
              to="/#treatments"
              className="text-[13px] font-medium text-[#142B3B] hover:text-[#35726A] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>All {treatments.length} Treatments</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="mt-8 grid sm:grid-cols-3 gap-8">
            {relatedTreatments.map((item) => {
              const relatedTitle =
                item.slug === 'dental-braces' && item.title === 'Dental Braces'
                  ? 'Orthodontics & Braces'
                  : item.title;
              return (
                <Link
                  key={item.slug}
                  to={`/treatments/${item.slug}`}
                  className="group block pt-5 border-t border-[#E8E7E2] hover:border-[#142B3B] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[#35726A]">
                      {item.category}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#68747B] group-hover:text-[#142B3B] transition-colors" />
                  </div>
                  <h3 className="mt-2 font-display font-medium text-lg text-[#142B3B] group-hover:text-[#35726A] transition-colors">
                    {relatedTitle}
                  </h3>
                  <p className="mt-2 text-sm text-[#68747B] line-clamp-2 leading-relaxed">
                    {item.shortDescription}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox for clinic photographs */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#0E1F2B]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-[2px] overflow-hidden border border-[#E8E7E2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E7E2]">
              <h3 className="font-display font-medium text-base text-[#142B3B]">
                {lightboxImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close photograph lightbox"
                className="w-9 h-9 flex items-center justify-center text-[#525E65] hover:text-[#142B3B] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
            <div className="aspect-[16/10] bg-[#0E1F2B]">
              <ClinicImage
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="w-full h-full object-contain"
                loading="eager"
              />
            </div>
            <div className="px-6 py-4 bg-[#FAF9F6] text-sm text-[#525E65]">
              {lightboxImage.caption}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
