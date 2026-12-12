import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const { data } = useSiteData();
  const { settings } = data;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [mode]);

  return (
    <main className="py-20 lg:py-28 bg-white">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#35726A] hover:text-[#142B3B] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Back to Homepage</span>
        </Link>

        {mode === 'privacy' ? (
          <article className="mt-8 space-y-8 text-[#4A555C] leading-[1.8]">
            <header className="pb-8 border-b border-[#E8E7E2]">
              <p className="editorial-kicker">LEGAL DOCUMENTATION</p>
              <h1 className="mt-3 font-display font-light text-3xl sm:text-4xl text-[#142B3B]">
                Privacy Policy
              </h1>
              <p className="mt-3 text-xs text-[#68747B]">
                {settings.businessName} · {settings.addressLine1}, {settings.addressLine2},{' '}
                {settings.city} – {settings.pincode}
              </p>
            </header>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                01. Information We Collect
              </h2>
              <p className="text-sm">
                When you submit an appointment request or contact enquiry through this website, we
                collect the details you voluntarily provide—including your name, mobile number,
                optional email address, preferred consultation date and time, selected treatment
                category, and any optional message.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                02. How We Use Patient Enquiry Details
              </h2>
              <p className="text-sm">
                Submitted details are used solely by authorised reception and administrative staff
                at Dr Pawar Dental Hospital to schedule, confirm, or respond to your dental
                appointment or enquiry. We do not sell or rent patient contact information to third
                parties.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                03. Third-Party Services (Google Maps & WhatsApp)
              </h2>
              <p className="text-sm">
                This website embeds Google Maps features to help patients locate the hospital. Use
                of Google Maps features is subject to the{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#35726A] underline underline-offset-4 hover:text-[#142B3B]"
                >
                  Google Maps / Google Earth Additional Terms of Service
                </a>{' '}
                and the{' '}
                <a
                  href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#35726A] underline underline-offset-4 hover:text-[#142B3B]"
                >
                  Google Privacy Policy
                </a>
                . Clicking WhatsApp links opens WhatsApp outside this website under WhatsApp’s own
                privacy practices.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                04. Data Security & Access Requests
              </h2>
              <p className="text-sm">
                Appointment records are stored in a secured hospital database accessible only to
                authenticated administrators. To request correction or removal of an online booking
                enquiry, call +91 {settings.phone}.
              </p>
            </section>
          </article>
        ) : (
          <article className="mt-8 space-y-8 text-[#4A555C] leading-[1.8]">
            <header className="pb-8 border-b border-[#E8E7E2]">
              <p className="editorial-kicker">LEGAL DOCUMENTATION</p>
              <h1 className="mt-3 font-display font-light text-3xl sm:text-4xl text-[#142B3B]">
                Terms & Conditions
              </h1>
              <p className="mt-3 text-xs text-[#68747B]">
                {settings.businessName} · {settings.addressLine1}, {settings.addressLine2},{' '}
                {settings.city} – {settings.pincode}
              </p>
            </header>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                01. Informational Content Only
              </h2>
              <p className="text-sm">
                All descriptions of dental treatments, FAQs, and clinical guidance published on this
                website are intended for general patient education only. Nothing on this site
                constitutes personalised medical or dental diagnosis, treatment advice, or a
                guarantee of clinical outcome.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                02. Appointment Requests
              </h2>
              <p className="text-sm">
                Submitting an online appointment form logs a preferred slot request with hospital
                reception. Final appointment confirmation depends on clinician availability and
                confirmation from our staff via phone or WhatsApp.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                03. Healthcare Scheme & Service Confirmation
              </h2>
              <p className="text-sm">
                Specific treatment availability, fee estimates, clinic timings, and CGHS / DGEHS
                empanelment details are confirmed directly at Dr Pawar Dental Hospital reception
                prior to beginning care.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-medium text-lg text-[#142B3B]">
                04. Google Maps Integration
              </h2>
              <p className="text-sm">
                By using the interactive hospital locator map on this website, you agree to be bound
                by Google’s{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#35726A] underline underline-offset-4 hover:text-[#142B3B]"
                >
                  Google Maps / Google Earth Additional Terms of Service
                </a>
                .
              </p>
            </section>
          </article>
        )}
      </div>
    </main>
  );
}
