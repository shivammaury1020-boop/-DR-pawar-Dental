import { useSiteData } from '../context/SiteDataContext';
import { HOME_FAQS } from '../shared/seedData';
import { FaqAccordion } from './FaqAccordion';

export function FaqSection() {
  const { data } = useSiteData();
  const faqs = data.settings.homeFaqs?.length ? data.settings.homeFaqs : HOME_FAQS;

  return (
    <section id="faq" className="py-24 lg:py-32 bg-[#FAF9F6] border-t border-[#E8E7E2]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="editorial-kicker">PATIENT INFORMATION</p>
            <h2
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.14] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)' }}
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-sm text-[#68747B] leading-relaxed">
              Hospital-reviewed guidance on booking consultations, preparing for your first visit,
              and available dental services. General answers here do not replace an in-person
              examination.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <FaqAccordion
              items={faqs}
              searchable
              searchPlaceholder="Search FAQs (e.g., booking, implants, first visit)..."
              defaultOpenIndex={0}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
