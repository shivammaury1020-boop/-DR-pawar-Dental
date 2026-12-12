import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import type { CampaignItem } from '../types/site';

interface CampaignSectionProps {
  campaigns: CampaignItem[];
}

/**
 * Renders an understated, editorial Offer Reveal section ONLY when
 * hospital administration activates a real, date-valid promotional campaign.
 */
export function CampaignSection({ campaigns }: CampaignSectionProps) {
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});

  if (campaigns.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Hospital announcements and patient offers"
      className="py-12 lg:py-16 bg-[#142D40] text-white border-b border-white/10"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 space-y-6">
        {campaigns.map((campaign) => {
          const isRevealed = Boolean(revealedIds[campaign.id]);
          const isExternal = /^https?:\/\//i.test(campaign.ctaUrl);

          return (
            <div
              key={campaign.id}
              className="border border-white/15 bg-white/[0.04] rounded-[4px] p-6 sm:p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#85C4BC] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                    <span>{campaign.badgeLabel || 'Hospital Announcement'}</span>
                  </div>
                  <h2 className="mt-3 font-display font-light text-2xl sm:text-3xl text-white tracking-[-0.02em]">
                    {campaign.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#BDD0DB] leading-relaxed">
                    {campaign.summary}
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedIds((prev) => ({
                        ...prev,
                        [campaign.id]: !prev[campaign.id],
                      }))
                    }
                    aria-expanded={isRevealed}
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-[13px] font-medium text-[#142D40] bg-[#FAFAF8] hover:bg-white rounded-[3px] transition-colors cursor-pointer"
                  >
                    <span>{isRevealed ? 'Hide Offer Details' : 'Reveal Offer Details'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#2A6E67]" strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isRevealed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-6 pt-6 border-t border-white/12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div className="max-w-2xl space-y-3">
                        <p className="text-sm text-[#E2EBF0] leading-[1.8]">
                          {campaign.description}
                        </p>
                        {(campaign.startDate || campaign.endDate) && (
                          <p className="inline-flex items-center gap-2 text-xs font-mono text-[#85C4BC] tabular-nums">
                            <Calendar className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>
                              Valid{' '}
                              {campaign.startDate ? `from ${campaign.startDate}` : ''}
                              {campaign.endDate ? ` until ${campaign.endDate}` : ''}
                            </span>
                          </p>
                        )}
                      </div>

                      <a
                        href={campaign.ctaUrl || '#appointment'}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium text-white bg-[#398C83] hover:bg-[#2A6E67] rounded-[3px] transition-colors shrink-0"
                      >
                        <span>{campaign.ctaLabel || 'Book Consultation'}</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
