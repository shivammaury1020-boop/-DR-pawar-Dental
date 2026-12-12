import { useState } from 'react';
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
      title: 'Treatment Enquiry',
      subtitle: 'Ask about implants, root canal, braces or aligners',
      text: 'Hello Dr Pawar Dental Hospital, I have a question regarding available dental treatments and consultation details.',
    },
    {
      title: 'General Enquiry',
      subtitle: 'Clinic timings, directions, or CGHS/DGEHS check',
      text: 'Hello Dr Pawar Dental Hospital, I have a general enquiry regarding clinic timings and location in Mayur Vihar Phase 3.',
    },
  ];

  return (
    <div className="hidden md:block fixed bottom-6 right-6 z-40">
      {open && (
        <div
          className="mb-3 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-[2px] border border-[#E8E7E2] shadow-lg overflow-hidden"
          role="dialog"
          aria-label="WhatsApp quick enquiry options"
        >
          <div className="bg-[#142B3B] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-display font-medium text-sm tracking-tight">
                WhatsApp Reception
              </p>
              <p className="text-xs text-[#A5B3BC] mt-0.5">
                Select an enquiry to message our desk
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close WhatsApp options"
            >
              <X className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
          <div className="divide-y divide-[#E8E7E2]">
            {quickMessages.map((item) => (
              <a
                key={item.title}
                href={buildWhatsAppUrl(phone, item.text)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF9F6] transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-[#142B3B]">{item.title}</p>
                  <p className="text-xs text-[#68747B] mt-0.5">{item.subtitle}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#438C83] shrink-0" strokeWidth={1.6} />
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="WhatsApp Reception Desk"
        className="w-11 h-11 inline-flex items-center justify-center rounded-[2px] bg-[#142B3B] hover:bg-[#1E3A4E] text-white border border-white/15 shadow-sm transition-colors duration-200 cursor-pointer"
        aria-label="Open WhatsApp enquiry menu"
        aria-expanded={open}
      >
        <MessageCircle className="w-4 h-4 text-[#88C2BA]" strokeWidth={1.75} />
      </button>
    </div>
  );
}
