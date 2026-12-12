import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../shared/validation';

const NAV_ITEMS: Array<{ label: string; hash?: string; to?: string }> = [
  { label: 'Home', hash: '#home' },
  { label: 'About', hash: '#about' },
  { label: 'Treatments', hash: '#treatments' },
  { label: 'Our Doctor', hash: '#doctor' },
  { label: 'Gallery', hash: '#gallery' },
  { label: 'Education', to: '/blog' },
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

  const handleNavClick = (item: { hash?: string; to?: string }) => {
    setMobileOpen(false);
    if (item.to) {
      navigate(item.to);
      return;
    }
    const hash = item.hash || '#home';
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
        className={`sticky top-0 z-40 border-b border-[#E8E7E2] transition-colors duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-sm' : 'bg-[#FAF9F6]/95 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 h-14 lg:h-[72px] flex items-center justify-between gap-6">
          {/* Left: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="font-display font-semibold tracking-[0.12em] uppercase text-[#142B3B] text-[12px] sm:text-[13px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            DR PAWAR DENTAL HOSPITAL
          </Link>

          {/* Center: Clean Editorial Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6 text-[13px] font-normal text-[#525E65]"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="relative py-1 text-[#525E65] hover:text-[#142B3B] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#438C83] hover:after:w-full after:transition-all after:duration-300"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Quiet Call Link & Refined Primary CTA */}
          <div className="hidden md:flex items-center gap-6 shrink-0">
            <a
              href={`tel:+91${phone.replace(/\D/g, '')}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#142B3B] hover:text-[#35726A] transition-colors duration-200 whitespace-nowrap shrink-0 tabular-nums"
              aria-label={`Call Dr Pawar Dental Hospital at ${phone}`}
            >
              <Phone className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} aria-hidden="true" />
              <span>Call Now</span>
            </a>
            <button
              type="button"
              onClick={() => handleNavClick({ hash: '#appointment' })}
              className="px-5 py-2.5 text-[13px] font-medium tracking-[0.01em] text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Appointment
            </button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-[#142B3B] hover:text-[#35726A] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.6} /> : <Menu className="w-5 h-5" strokeWidth={1.6} />}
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
              className="xl:hidden overflow-hidden border-t border-[#E8E7E2] bg-white"
            >
              <div className="px-5 pt-4 pb-6">
                <div className="flex flex-col divide-y divide-[#E8E7E2]/70">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item)}
                      className="text-left py-3.5 text-[15px] font-display font-normal text-[#142B3B] hover:text-[#35726A] transition-colors cursor-pointer min-h-[44px]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t border-[#E8E7E2] flex flex-col sm:flex-row gap-3">
                  <a
                    href={`tel:+91${phone.replace(/\D/g, '')}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#142B3B] border border-[#E8E7E2] rounded-[2px] hover:bg-[#FAF9F6] transition-colors tabular-nums min-h-[44px]"
                  >
                    <Phone className="w-4 h-4 text-[#438C83]" strokeWidth={1.75} />
                    <span>Call +91 {phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleNavClick({ hash: '#appointment' })}
                    className="flex-1 px-4 py-3 text-sm font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors cursor-pointer min-h-[44px]"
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
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-12 bg-white border-t border-[#E8E7E2] grid grid-cols-2"
        role="region"
        aria-label="Quick contact actions"
      >
        <a
          href={`tel:+91${phone.replace(/\D/g, '')}`}
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-[#142B3B] bg-[#FAF9F6] hover:bg-white border-r border-[#E8E7E2] transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}
