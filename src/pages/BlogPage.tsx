import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { BLOG_CATEGORIES } from '../shared/validation';
import { ClinicImage } from '../components/ClinicImage';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function BlogPage() {
  const { data } = useSiteData();
  const { blogPosts, settings } = data;
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useDocumentMeta({
    title: `Dental Education & Patient Guides | ${settings.businessName}`,
    description:
      'Evidence-aware dental education articles covering dental implants, daily oral hygiene, cosmetic dentistry, children’s dental care, and restorative treatments.',
    canonicalPath: '/blog',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const categories = ['All', ...BLOG_CATEGORIES];

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [blogPosts, activeCategory, searchQuery]);

  return (
    <main>
      {/* Editorial Blog Header */}
      <section className="bg-[#FAF9F6] border-b border-[#E8E7E2] py-14 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-xs text-[#68747B]">
            <Link to="/" className="hover:text-[#142B3B] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#142B3B] font-medium">Dental Education</span>
          </nav>

          <div className="mt-8 grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="editorial-kicker">PATIENT EDUCATION LIBRARY</p>
              <h1
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.1] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)' }}
              >
                Dental Health Journal
              </h1>
              <p className="mt-4 text-[15px] text-[#525E65] leading-[1.75] max-w-2xl">
                Plain-language guides prepared to help patients and families understand preventive
                hygiene, restorative procedures, and what to expect during clinical visits.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#68747B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dental topics..."
                  aria-label="Search dental education articles"
                  className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#E8E7E2] rounded-[2px] text-[#142B3B] placeholder:text-[#9AA4AA] focus:outline-none focus:border-[#438C83]"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            className="mt-10 pt-6 border-t border-[#E8E7E2] flex items-center gap-6 overflow-x-auto"
            role="tablist"
            aria-label="Filter dental articles by category"
            style={{ scrollbarWidth: 'none' }}
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`pb-2 text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#142B3B] font-medium border-[#438C83]'
                      : 'text-[#68747B] hover:text-[#142B3B] border-transparent'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          {filteredPosts.length === 0 ? (
            <div className="py-16 text-center border border-[#E8E7E2] bg-[#FAF9F6] rounded-[2px]">
              <p className="font-display text-lg text-[#142B3B]">
                No articles match this category or search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 text-xs font-medium text-[#35726A] underline underline-offset-4 cursor-pointer"
              >
                Show all articles
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col border border-[#E8E7E2] rounded-[2px] overflow-hidden bg-white hover:border-[#438C83]/60 transition-colors"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="block aspect-[16/10] bg-[#FAF9F6] overflow-hidden border-b border-[#E8E7E2]"
                  >
                    <ClinicImage
                      src={post.featuredImageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#35726A]">
                        <span>{post.category}</span>
                        <span className="inline-flex items-center gap-1 text-[#68747B] font-mono">
                          <Clock className="w-3 h-3" strokeWidth={1.6} />
                          {post.readingTimeMinutes} min read
                        </span>
                      </div>
                      <h2 className="mt-3 font-display font-medium text-lg text-[#142B3B] leading-snug group-hover:text-[#35726A] transition-colors">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>
                      <p className="mt-2.5 text-sm text-[#68747B] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#E8E7E2]">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#142B3B] group-hover:text-[#35726A] transition-colors"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="mt-14 pt-6 border-t border-[#E8E7E2] text-xs text-[#68747B] max-w-3xl leading-relaxed">
            Educational Disclaimer: Articles in our Dental Health Journal are intended purely for
            general patient awareness and do not substitute an in-person clinical examination or
            personalised medical advice.
          </p>
        </div>
      </section>
    </main>
  );
}
