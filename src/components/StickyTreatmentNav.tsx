import { useEffect, useState } from 'react';

export interface TreatmentSectionLink {
  id: string;
  label: string;
}

interface StickyTreatmentNavProps {
  sections: TreatmentSectionLink[];
}

export function StickyTreatmentNav({ sections }: StickyTreatmentNavProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || 'overview');

  useEffect(() => {
    if (sections.length === 0) return;
    setActiveId(sections[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-140px 0px -55% 0px',
        threshold: [0.05, 0.25],
      },
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  const handleSelect = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = window.innerWidth >= 1024 ? 132 : 112;
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-14 lg:top-[72px] z-30 bg-white/95 backdrop-blur-sm border-b border-[#E8E7E2]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <nav
          aria-label="Treatment sections"
          className="flex items-center gap-6 sm:gap-8 overflow-x-auto py-0.5"
          style={{ scrollbarWidth: 'none' }}
        >
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => handleSelect(section.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-3.5 text-[13px] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#142B3B] font-medium border-[#438C83]'
                    : 'text-[#68747B] hover:text-[#142B3B] border-transparent'
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
