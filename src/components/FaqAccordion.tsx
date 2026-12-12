import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, Search } from 'lucide-react';
import type { TreatmentFaq } from '../shared/seedData';

interface FaqAccordionProps {
  items: TreatmentFaq[];
  searchable?: boolean;
  searchPlaceholder?: string;
  defaultOpenIndex?: number | null;
}

export function FaqAccordion({
  items,
  searchable = false,
  searchPlaceholder = 'Search questions...',
  defaultOpenIndex = 0,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div>
      {searchable && (
        <div className="mb-6 relative">
          <Search
            className="w-4 h-4 text-[#68747B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpenIndex(0);
            }}
            placeholder={searchPlaceholder}
            aria-label="Search frequently asked questions"
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#E8E7E2] rounded-[2px] text-[#142B3B] placeholder:text-[#9AA4AA] focus:outline-none focus:border-[#438C83] transition-colors"
          />
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="py-10 border-t border-[#E8E7E2] text-sm text-[#68747B]">
          No questions matched &ldquo;{query}&rdquo;. Try another keyword or contact reception
          directly for guidance.
        </div>
      ) : (
        <div className="border-t border-[#E8E7E2] divide-y divide-[#E8E7E2]">
          {filteredItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 sm:py-6 text-left flex items-center justify-between gap-6 group cursor-pointer"
                >
                  <span className="font-display font-normal text-base sm:text-lg text-[#142B3B] group-hover:text-[#35726A] transition-colors duration-200">
                    {item.q}
                  </span>
                  <span className="w-8 h-8 flex items-center justify-center text-[#438C83] shrink-0">
                    {isOpen ? (
                      <Minus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-8 text-sm text-[#525E65] leading-[1.75]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
