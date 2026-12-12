import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../shared/validation';

const NAV_ITEMS: Array<{ label: string; hash: string }> = [
  { label: 'Home', hash: '#home' },
  { label: 'About', hash: '#about' },
  { label: 'Our Doctor', hash: '#doctor' },
  { label: 'Gallery', hash: '#environment' },
  { label: 'Reviews', hash: '#reviews' },
  { label: 'Contact', hash: '#contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data } = useSiteData();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phone = data.settings.phone || '9013257881';
  const whatsappUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber || phone,
    'Hello Dr Pawar Dental Hospital, I would like to book a dental appointment.',
  );

  const handleNavClick = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#DCE6EB] shadow-[0_8px_24px_-20px_rgba(20,45,64,0.28)]'
            : 'bg-[#FAFAF8]/95 backdrop-blur-sm border-[#DCE6EB]/80'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 h-14 lg:h-[74px] flex items-center justify-between gap-6">
          {/* Left: Single-line Medical Brand Wordmark */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-2.5 font-display font-semibold tracking-[0.11em] uppercase text-[#142D40] text-[12px] sm:text-[13px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <span
              className="w-2 h-2 rounded-[1px] bg-[#398C83] shrink-0"
              aria-hidden="true"
            />
            <span>DR PAWAR DENTAL HOSPITAL</span>
          </Link>

          {/* Center: Clean Editorial Navigation (Strictly 6 Links) */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-[#34434D]"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className="relative py-1 text-[#34434D] hover:text-[#142D40] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#398C83] hover:after:w-full after:transition-all after:duration-300"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Direct Call & Primary Booking CTA */}
          <div className="hidden md:flex items-center gap-6 shrink-0">
            <a
              href={`tel:+91${phone.replace(/\D/g, '')}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#142D40] hover:text-[#2A6E67] transition-colors duration-200 whitespace-nowrap shrink-0 tabular-nums"
              aria-label={`Call Dr Pawar Dental Hospital at ${phone}`}
            >
              <Phone className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} aria-hidden="true" />
              <span>Call Now</span>
            </a>
            <button
              type="button"
              onClick={() => handleNavClick('#appointment')}
              className="medical-btn-primary px-5 py-2.5 text-[13px] font-medium tracking-[0.01em] text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Appointment
            </button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-[#142D40] hover:text-[#2A6E67] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.7} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.7} />
            )}
          </button>
        </div>

        {/* Mobile Slide-Down Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile navigation"
              className="xl:hidden overflow-hidden border-t border-[#DCE6EB] bg-white"
            >
              <div className="px-5 pt-4 pb-6">
                <div className="flex flex-col divide-y divide-[#DCE6EB]/70">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.hash)}
                      className="text-left py-3.5 text-[15px] font-display font-medium text-[#142D40] hover:text-[#2A6E67] transition-colors cursor-pointer min-h-[44px]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t border-[#DCE6EB] flex flex-col sm:flex-row gap-3">
                  <a
                    href={`tel:+91${phone.replace(/\D/g, '')}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#142D40] border border-[#DCE6EB] bg-[#FAFAF8] rounded-[3px] hover:bg-[#EAF2F5] transition-colors tabular-nums min-h-[44px]"
                  >
                    <Phone className="w-4 h-4 text-[#398C83]" strokeWidth={1.75} />
                    <span>Call +91 {phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleNavClick('#appointment')}
                    className="medical-btn-primary flex-1 px-4 py-3 text-sm font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px] cursor-pointer min-h-[44px]"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Sticky Bottom Contact Bar (48px slim height, under 15% mobile sticky budget) */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-12 bg-white border-t border-[#DCE6EB] grid grid-cols-2 shadow-[0_-6px_18px_-12px_rgba(20,45,64,0.22)]"
        role="region"
        aria-label="Quick contact actions"
      >
        <a
          href={`tel:+91${phone.replace(/\D/g, '')}`}
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-[#142D40] bg-[#FAFAF8] hover:bg-[#EAF2F5] border-r border-[#DCE6EB] transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.8} aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] transition-colors"
        >
          <MessageCircle
            className="w-3.5 h-3.5 text-[#85C4BC]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}
