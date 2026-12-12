import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | null;
}

const DEFAULT_TITLE =
  'Dr Pawar Dental Hospital | Multispeciality Dental Care in Mayur Vihar Phase 3, Delhi';
const DEFAULT_DESCRIPTION =
  'Comprehensive multispeciality dental care in Old Kondli, Mayur Vihar Phase 3, Delhi. Book consultations for implants, root canal, orthodontics, aligners, and preventive dentistry.';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Dynamically updates document <title>, OpenGraph/Twitter tags, canonical URL,
 * and route-scoped Schema.org JSON-LD structured data for SEO.
 */
export function useDocumentMeta({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  jsonLd,
}: DocumentMetaOptions) {
  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const canonicalUrl =
      window.location.origin + (canonicalPath || window.location.pathname);

    document.title = resolvedTitle;
    upsertMetaTag('name', 'description', resolvedDescription);
    upsertMetaTag('property', 'og:title', resolvedTitle);
    upsertMetaTag('property', 'og:description', resolvedDescription);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', resolvedTitle);
    upsertMetaTag('name', 'twitter:description', resolvedDescription);
    upsertCanonical(canonicalUrl);

    const scriptId = 'dynamic-route-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      document.title = DEFAULT_TITLE;
      upsertMetaTag('name', 'description', DEFAULT_DESCRIPTION);
      upsertMetaTag('property', 'og:title', DEFAULT_TITLE);
      upsertMetaTag('property', 'og:description', DEFAULT_DESCRIPTION);
      upsertMetaTag('property', 'og:type', 'website');
      const dynamicNode = document.getElementById(scriptId);
      if (dynamicNode) dynamicNode.remove();
    };
  }, [title, description, canonicalPath, ogType, jsonLd]);
}
