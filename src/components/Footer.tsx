import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../shared/validation';

export function Footer() {
  const { data } = useSiteData();
  const { settings, treatments } = data;
  const featuredTreatments = treatments.slice(0, 6);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.phone,
    'Hello Dr Pawar Dental Hospital, I have an enquiry.',
  );

  return (
    <footer className="bg-[#142B3B] text-[#C8D2D8] pt-20 pb-24 md:pb-14 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* Brand & Introduction */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="font-display font-semibold text-[13px] tracking-[0.14em] uppercase text-white"
            >
              DR PAWAR DENTAL HOSPITAL
            </Link>
            <p className="mt-5 text-sm text-[#A5B3BC] leading-relaxed max-w-sm">
              Multispeciality dental care in Old Kondli, Mayur Vihar Phase 3, Delhi — grounded in
              clinical precision, quiet comfort, and thoughtful treatment planning.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5 text-[13px]">
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white hover:text-[#88C2BA] transition-colors"
              >
                <span>Google Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
              </a>
              <span className="text-white/25" aria-hidden="true">
                /
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white hover:text-[#88C2BA] transition-colors"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#88C2BA] font-medium">
              Navigation
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C8D2D8]">
              <li>
                <a href="/#home" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-white transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/#treatments" className="hover:text-white transition-colors">
                  Treatments
                </a>
              </li>
              <li>
                <a href="/#doctor" className="hover:text-white transition-colors">
                  Our Doctor
                </a>
              </li>
              <li>
                <a href="/#gallery" className="hover:text-white transition-colors">
                  Gallery
                </a>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition-colors">
                  Dental Education
                </Link>
              </li>
              <li>
                <a href="/#reviews" className="hover:text-white transition-colors">
                  Reviews
                </a>
              </li>
              <li>
                <a href="/#contact" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
              <li className="pt-2">
                <Link to="/admin" className="text-[#8FA0AB] hover:text-white transition-colors">
                  Staff Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Treatments */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#88C2BA] font-medium">
              Dental Services
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C8D2D8]">
              {featuredTreatments.map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/treatments/${t.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {t.slug === 'dental-braces' && t.title === 'Dental Braces'
                      ? 'Orthodontics & Braces'
                      : t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Direct Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#88C2BA] font-medium">
              Hospital Location
            </h3>
            <div className="mt-5 space-y-4 text-sm text-[#A5B3BC] leading-relaxed">
              <p>
                {settings.addressLine1},<br />
                {settings.addressLine2},<br />
                {settings.city} – {settings.pincode}
              </p>
              <div className="pt-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#8FA0AB]">
                  Reception Desk
                </p>
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                  className="mt-1 inline-block text-white hover:text-[#88C2BA] transition-colors tabular-nums font-medium"
                >
                  +91 {settings.phone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8FA0AB]">
          <p className="max-w-2xl leading-relaxed">
            © {new Date().getFullYear()} {settings.businessName}. All rights reserved. Information
            published on this website is intended for general patient awareness and does not replace
            an in-person dental examination.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-white/25">
              /
            </span>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
