import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_BLOG_POSTS,
  INITIAL_DOCTOR,
  INITIAL_GALLERY_ITEMS,
  INITIAL_SITE_SETTINGS,
  INITIAL_TREATMENTS,
} from '../shared/seedData';
import type { SiteData } from '../types/site';

const FALLBACK_SITE_DATA: SiteData = {
  treatments: INITIAL_TREATMENTS.map((t, index) => ({
    id: index + 1,
    ...t,
    isActive: true,
  })),
  doctor: {
    id: 1,
    ...INITIAL_DOCTOR,
  },
  gallery: INITIAL_GALLERY_ITEMS.map((g, index) => ({
    id: index + 1,
    ...g,
  })),
  testimonials: [],
  campaigns: [],
  blogPosts: INITIAL_BLOG_POSTS.map((p, index) => ({
    id: index + 1,
    ...p,
    publishedAt: new Date().toISOString(),
  })),
  settings: INITIAL_SITE_SETTINGS,
};

interface SiteDataContextValue {
  data: SiteData;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  data: FALLBACK_SITE_DATA,
  isLoading: false,
  error: null,
  refresh: async () => {},
});

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(FALLBACK_SITE_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSiteData = useCallback(async () => {
    try {
      const response = await fetch('/api/site-data');
      if (!response.ok) {
        throw new Error('Unable to load latest hospital details.');
      }
      const json = (await response.json()) as SiteData;
      if (json && Array.isArray(json.treatments)) {
        setData({
          ...FALLBACK_SITE_DATA,
          ...json,
          testimonials: Array.isArray(json.testimonials) ? json.testimonials : [],
          campaigns: Array.isArray(json.campaigns) ? json.campaigns : [],
          blogPosts: Array.isArray(json.blogPosts)
            ? json.blogPosts
            : FALLBACK_SITE_DATA.blogPosts,
        });
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh hospital data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSiteData();
  }, [loadSiteData]);

  return (
    <SiteDataContext.Provider value={{ data, isLoading, error, refresh: loadSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
