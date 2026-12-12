import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ClinicImage } from '../components/ClinicImage';
import { AppointmentSection } from '../components/AppointmentSection';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data } = useSiteData();
  const { blogPosts, treatments, settings } = data;

  const post = blogPosts.find((p) => p.slug === slug);
  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const sameCategory = blogPosts.filter(
      (p) => p.slug !== post.slug && p.category === post.category,
    );
    const others = blogPosts.filter(
      (p) => p.slug !== post.slug && p.category !== post.category,
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [blogPosts, post]);

  const jsonLd = useMemo(() => {
    if (!post) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      articleSection: post.category,
      datePublished: post.publishedAt,
      publisher: {
        '@type': 'Organization',
        name: settings.businessName,
      },
    };
  }, [post, settings.businessName]);

  useDocumentMeta({
    title:
      post?.seoTitle ||
      (post ? `${post.title} | ${settings.businessName}` : 'Article Not Found'),
    description: post?.seoDescription || post?.excerpt || 'Dental education article.',
    canonicalPath: post ? `/blog/${post.slug}` : undefined,
    ogType: 'article',
    jsonLd,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  if (!post) {
    return (
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-28 text-center">
        <p className="editorial-kicker">404 · ARTICLE NOT FOUND</p>
        <h1 className="mt-4 font-display font-light text-3xl text-[#142B3B]">
          Education Article Not Found
        </h1>
        <p className="mt-4 text-sm text-[#68747B]">
          This article may have been unpublished or moved. Explore our dental education library.
        </p>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px]"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Back to Dental Education</span>
        </Link>
      </main>
    );
  }

  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main>
      <article className="bg-white">
        {/* Article Header */}
        <header className="bg-[#FAF9F6] border-b border-[#E8E7E2] py-14 lg:py-20">
          <div className="max-w-4xl mx-auto px-5 sm:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-xs text-[#68747B]">
              <Link to="/" className="hover:text-[#142B3B] transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/blog" className="hover:text-[#142B3B] transition-colors">
                Dental Education
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#142B3B] font-medium truncate">{post.category}</span>
            </nav>

            <div className="mt-7 flex flex-wrap items-center gap-4 text-xs">
              <span className="uppercase tracking-[0.16em] text-[#35726A] font-medium">
                {post.category}
              </span>
              <span className="text-[#D0CFC9]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[#68747B]">
                <Clock className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.6} />
                <span>{post.readingTimeMinutes} min read</span>
              </span>
            </div>

            <h1
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              {post.title}
            </h1>
            <p className="mt-5 text-base text-[#525E65] leading-[1.8]">{post.excerpt}</p>
          </div>
        </header>

        {/* Featured Image & Reading Body */}
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          {post.featuredImageUrl && (
            <figure className="mb-12">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-[2px] border border-[#E8E7E2] bg-[#FAF9F6]">
                <ClinicImage
                  src={post.featuredImageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            </figure>
          )}

          <div className="space-y-6 text-[15px] sm:text-base text-[#364249] leading-[1.9]">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[#E8E7E2] flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#142B3B] hover:text-[#35726A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
              <span>All Dental Education Articles</span>
            </Link>
            <a
              href="#appointment"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors"
            >
              <span>Schedule a Consultation</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#88C2BA]" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#FAF9F6] border-t border-[#E8E7E2]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
            <h2 className="font-display font-light text-2xl sm:text-3xl text-[#142B3B] pb-6 border-b border-[#E8E7E2]">
              Related Patient Guides
            </h2>
            <div className="mt-8 grid md:grid-cols-3 gap-8">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="group block pt-5 border-t border-[#E8E7E2] hover:border-[#142B3B] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#35726A]">
                    <span>{rel.category}</span>
                    <span className="font-mono text-[#68747B]">{rel.readingTimeMinutes} min</span>
                  </div>
                  <h3 className="mt-2 font-display font-medium text-base text-[#142B3B] group-hover:text-[#35726A] transition-colors leading-snug">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#68747B] line-clamp-2 leading-relaxed">
                    {rel.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <AppointmentSection treatments={treatments} settings={settings} />
    </main>
  );
}
