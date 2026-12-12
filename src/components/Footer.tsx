import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../shared/validation';

export function Footer() {
  const { data } = useSiteData();
  const { settings } = data;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.phone,
    'Hello Dr Pawar Dental Hospital, I have an enquiry.',
  );

  return (
    <footer className="bg-[#142D40] text-[#CBD7DF] pt-20 pb-24 md:pb-14 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* Brand & Introduction */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-display font-semibold text-[13px] tracking-[0.14em] uppercase text-white"
            >
              <span className="w-2 h-2 rounded-[1px] bg-[#398C83]" aria-hidden="true" />
              <span>DR PAWAR DENTAL HOSPITAL</span>
            </Link>
            <p className="mt-5 text-sm text-[#A9BCC8] leading-relaxed max-w-sm">
              Multispeciality dental care in Old Kondli, Mayur Vihar Phase 3, Delhi — grounded in
              clinical precision, patient comfort, and thoughtful long-term oral health planning.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5 text-[13px]">
              <a
                href={settings.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white hover:text-[#85C4BC] transition-colors"
              >
                <span>Google Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.75} />
              </a>
              <span className="text-white/25" aria-hidden="true">
                /
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white hover:text-[#85C4BC] transition-colors"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#85C4BC]" strokeWidth={1.75} />
              </a>
            </div>
          </div>

          {/* Navigation (Strictly aligned with Header) */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#85C4BC] font-medium">
              Navigation
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#CBD7DF]">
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
                <a href="/#doctor" className="hover:text-white transition-colors">
                  Our Doctor
                </a>
              </li>
              <li>
                <a href="/#environment" className="hover:text-white transition-colors">
                  Gallery
                </a>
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
                <Link to="/admin" className="text-[#8FA5B3] hover:text-white transition-colors">
                  Staff Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Direct Contact */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#85C4BC] font-medium">
              Hospital Location
            </h3>
            <div className="mt-5 space-y-4 text-sm text-[#A9BCC8] leading-relaxed">
              <p>
                {settings.addressLine1},<br />
                {settings.addressLine2},<br />
                {settings.city} – {settings.pincode}
              </p>
              <div className="pt-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#8FA5B3]">
                  Reception Desk
                </p>
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                  className="mt-1 inline-block text-white hover:text-[#85C4BC] transition-colors tabular-nums font-medium"
                >
                  +91 {settings.phone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8FA5B3]">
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
