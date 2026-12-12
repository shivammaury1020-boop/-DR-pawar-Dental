import { useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { SiteSettings, TestimonialItem } from '../types/site';
import { Reveal, Tilt3D } from './MotionPrimitives';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  settings: SiteSettings;
}

export function TestimonialsSection({ testimonials, settings }: TestimonialsSectionProps) {
  const published = testimonials.filter((t) => t.isPublished);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.min(440, Math.max(280, Math.round(el.clientWidth * 0.72)));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section id="reviews" className="py-24 lg:py-32 bg-[#EAF2F5] border-t border-[#DCE6EB]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <Reveal className="lg:col-span-6">
            <p className="editorial-kicker">PATIENT TESTIMONIALS</p>
            <h2
              className="mt-4 font-display font-light text-[#142D40] leading-[1.14] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
            >
              {published.length > 0
                ? 'Verified patient experiences & Google reviews.'
                : 'Unfiltered patient perspectives, published directly on Google.'}
            </h2>
            <p className="mt-5 text-[15px] text-[#34434D] leading-[1.78] max-w-xl">
              We believe trust in healthcare begins with honesty. We never publish invented quotes
              or fabricated ratings—only hospital-verified patient feedback and live experiences on
              our official Google Business Profile.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="medical-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px]"
              >
                <span>Read Google Reviews</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.8} />
              </a>
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-[13px] font-medium text-[#142D40] border border-[#C8D8E0] hover:border-[#398C83] bg-white rounded-[3px] transition-colors duration-200 active:scale-[0.985]"
              >
                <span>Submit a Review</span>
              </a>
            </div>
          </Reveal>

          {published.length === 0 ? (
            <div className="lg:col-span-5 lg:col-start-8 space-y-5">
              <Reveal delay={0.06}>
                <Tilt3D maxTilt={3}>
                  <div className="bg-white border border-[#DCE6EB] rounded-[4px] p-6 sm:p-7">
                    <p className="font-mono text-xs text-[#2A6E67] font-medium">
                      01 · VERIFIED SOURCE
                    </p>
                    <h3 className="mt-2.5 font-display font-semibold text-lg text-[#142D40]">
                      100% Authentic Google Feedback
                    </h3>
                    <p className="mt-2 text-sm text-[#5B6D78] leading-relaxed">
                      Every linked review resides on Google Maps, allowing you to check real visit
                      dates and candid impressions from patients in Mayur Vihar Phase 3 and East
                      Delhi.
                    </p>
                  </div>
                </Tilt3D>
              </Reveal>

              <Reveal delay={0.12}>
                <Tilt3D maxTilt={3}>
                  <div className="bg-white border border-[#DCE6EB] rounded-[4px] p-6 sm:p-7">
                    <p className="font-mono text-xs text-[#2A6E67] font-medium">
                      02 · ETHICAL STANDARD
                    </p>
                    <h3 className="mt-2.5 font-display font-semibold text-lg text-[#142D40]">
                      Zero Fabricated Testimonials
                    </h3>
                    <p className="mt-2 text-sm text-[#5B6D78] leading-relaxed">
                      Hospital-approved written or video patient stories appear here solely after
                      explicit patient consent and verification by hospital administration.
                    </p>
                  </div>
                </Tilt3D>
              </Reveal>
            </div>
          ) : (
            <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 lg:pt-8">
              <p className="text-xs text-[#34434D] leading-relaxed max-w-md bg-white/80 border border-[#DCE6EB] rounded-[3px] px-4 py-3">
                All published testimonials below have been verified and approved by hospital
                administration with patient consent.
              </p>
              {published.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Previous patient review"
                    className="w-10 h-10 rounded-[3px] bg-white border border-[#C8D8E0] text-[#142D40] hover:border-[#398C83] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    aria-label="Next patient review"
                    className="w-10 h-10 rounded-[3px] bg-white border border-[#C8D8E0] text-[#142D40] hover:border-[#398C83] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Genuine Hospital-Approved Review Carousel */}
        {published.length > 0 && (
          <div
            ref={carouselRef}
            className="mt-12 flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {published.map((item) => (
              <div
                key={item.id}
                className="shrink-0 snap-start w-[85vw] sm:w-[390px] lg:w-[410px]"
              >
                <Tilt3D maxTilt={2.8} className="h-full">
                  <article className="h-full bg-white border border-[#DCE6EB] rounded-[4px] p-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#2A6E67] font-semibold">
                        <span>{item.treatmentName || 'Dental Consultation'}</span>
                        <span className="text-[#5B6D78] font-medium">{item.source}</span>
                      </div>
                      <blockquote className="mt-4 text-sm text-[#142D40] leading-[1.82]">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#DCE6EB] flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-semibold text-sm text-[#142D40]">
                          {item.patientName}
                        </p>
                        {item.visitDateLabel && (
                          <p className="text-xs text-[#5B6D78] mt-0.5">{item.visitDateLabel}</p>
                        )}
                      </div>
                      {item.videoUrl && (
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#142D40] border border-[#DCE6EB] hover:border-[#398C83] hover:bg-[#EAF2F5]/60 rounded-[3px] transition-colors"
                        >
                          <Play className="w-3 h-3 text-[#398C83]" strokeWidth={2} />
                          <span>Watch Video</span>
                        </a>
                      )}
                    </div>
                  </article>
                </Tilt3D>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
