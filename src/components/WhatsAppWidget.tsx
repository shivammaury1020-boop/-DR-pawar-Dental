import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, X, ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../shared/validation';

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const { data } = useSiteData();
  const phone = data.settings.whatsappNumber || data.settings.phone || '919013257881';

  const quickMessages = [
    {
      title: 'Appointment Request',
      subtitle: 'Schedule a consultation date & time',
      text: 'Hello Dr Pawar Dental Hospital, I would like to request a dental appointment. Please share available consultation slots.',
    },
    {
      title: 'Clinical Enquiry',
      subtitle: 'Ask about available dental services & consultations',
      text: 'Hello Dr Pawar Dental Hospital, I have a question regarding available dental care and consultation details.',
    },
    {
      title: 'General Enquiry',
      subtitle: 'Clinic timings, directions, or CGHS/DGEHS check',
      text: 'Hello Dr Pawar Dental Hospital, I have a general enquiry regarding clinic timings and location in Mayur Vihar Phase 3.',
    },
  ];

  return (
    <div className="hidden md:block fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-[4px] border border-[#DCE6EB] shadow-[0_20px_44px_-20px_rgba(20,45,64,0.34)] overflow-hidden"
            role="dialog"
            aria-label="WhatsApp quick enquiry options"
          >
            <div className="bg-[#142D40] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="font-display font-medium text-sm tracking-tight">
                  WhatsApp Reception
                </p>
                <p className="text-xs text-[#A9BCC8] mt-0.5">
                  Select an enquiry to message our desk
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 hover:bg-white/10 rounded-[3px] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close WhatsApp options"
              >
                <X className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
            <div className="divide-y divide-[#DCE6EB]">
              {quickMessages.map((item) => (
                <a
                  key={item.title}
                  href={buildWhatsAppUrl(phone, item.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#EAF2F5]/60 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[#142D40]">{item.title}</p>
                    <p className="text-xs text-[#5B6D78] mt-0.5">{item.subtitle}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#398C83] shrink-0" strokeWidth={1.7} />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="WhatsApp Reception Desk"
        className="medical-btn-primary w-12 h-12 inline-flex items-center justify-center rounded-[4px] bg-[#142D40] hover:bg-[#1D3E57] text-white border border-white/15 shadow-md cursor-pointer"
        aria-label="Open WhatsApp enquiry menu"
        aria-expanded={open}
      >
        <MessageCircle className="w-5 h-5 text-[#85C4BC]" strokeWidth={1.8} />
      </button>
    </div>
  );
}
