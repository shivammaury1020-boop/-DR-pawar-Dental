import { ArrowUpRight, Play } from 'lucide-react';
import type { SiteSettings, TestimonialItem } from '../types/site';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  settings: SiteSettings;
}

export function TestimonialsSection({ testimonials, settings }: TestimonialsSectionProps) {
  const published = testimonials.filter((t) => t.isPublished);

  return (
    <section id="reviews" className="py-24 lg:py-32 bg-[#FAF9F6] border-y border-[#E8E7E2]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <p className="editorial-kicker">PATIENT TESTIMONIALS</p>
            <h2
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.14] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
            >
              {published.length > 0
                ? 'Verified patient experiences & Google reviews.'
                : 'Unfiltered patient perspectives, published directly on Google.'}
            </h2>
            <p className="mt-5 text-[15px] text-[#525E65] leading-[1.75] max-w-xl">
              We believe trust in healthcare begins with honesty. We never publish invented quotes
              or fabricated ratings—only hospital-verified patient feedback and live experiences on
              our official Google Business Profile.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors duration-200"
              >
                <span>Read Google Reviews</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
              </a>
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-[13px] font-medium text-[#142B3B] border border-[#142B3B]/20 hover:border-[#142B3B] bg-white rounded-[2px] transition-colors duration-200"
              >
                <span>Submit a Review</span>
              </a>
            </div>
          </div>

          {published.length === 0 ? (
            <div className="lg:col-span-5 lg:col-start-8 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
              <div className="py-7">
                <p className="font-mono text-xs text-[#35726A]">01 · VERIFIED SOURCE</p>
                <h3 className="mt-2 font-display font-medium text-lg text-[#142B3B]">
                  100% Authentic Google Feedback
                </h3>
                <p className="mt-2 text-sm text-[#68747B] leading-relaxed">
                  Every linked review resides on Google Maps, allowing you to check real visit
                  dates and candid impressions from patients in Mayur Vihar Phase 3 and East Delhi.
                </p>
              </div>

              <div className="py-7">
                <p className="font-mono text-xs text-[#35726A]">02 · ETHICAL STANDARD</p>
                <h3 className="mt-2 font-display font-medium text-lg text-[#142B3B]">
                  Zero Fabricated Testimonials
                </h3>
                <p className="mt-2 text-sm text-[#68747B] leading-relaxed">
                  Hospital-approved written or video patient stories appear here solely after
                  explicit patient consent and verification by hospital administration.
                </p>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-6">
              <p className="text-xs text-[#68747B] leading-relaxed border-l-2 border-[#438C83] pl-4">
                All published testimonials below have been verified and approved by hospital
                administration with patient consent.
              </p>
            </div>
          )}
        </div>

        {/* Genuine Hospital-Approved Review Cards */}
        {published.length > 0 && (
          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {published.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#E8E7E2] rounded-[2px] p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#35726A]">
                    <span>{item.treatmentName || 'Dental Consultation'}</span>
                    <span className="text-[#68747B]">{item.source}</span>
                  </div>
                  <blockquote className="mt-4 text-sm text-[#142B3B] leading-[1.8]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8E7E2] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-medium text-sm text-[#142B3B]">
                      {item.patientName}
                    </p>
                    {item.visitDateLabel && (
                      <p className="text-xs text-[#68747B] mt-0.5">{item.visitDateLabel}</p>
                    )}
                  </div>
                  {item.videoUrl && (
                    <a
                      href={item.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#142B3B] border border-[#E8E7E2] hover:border-[#438C83] rounded-[2px] transition-colors"
                    >
                      <Play className="w-3 h-3 text-[#438C83]" strokeWidth={2} />
                      <span>Watch Video</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
