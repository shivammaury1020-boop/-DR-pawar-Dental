import { CLINIC_IMAGES } from './seedData';
import type { GalleryItem } from '../types/site';

export const SLIDER_MIN_PERCENT = 5;
export const SLIDER_MAX_PERCENT = 95;
export const COMPARISON_PRESET_STOPS = [26, 50, 74, 88] as const;

export const FALLBACK_DEMO_COMPARISON: GalleryItem = {
  id: -1,
  title: 'Interactive Comparison Viewer – Alignment Reference',
  category: 'Before & After Comparison',
  caption:
    'Temporary illustrative dental comparison demo illustrating interactive before-and-after inspection. Not an actual patient result. Replace both images anytime from the Admin Dashboard.',
  beforeImageUrl: CLINIC_IMAGES.demoBefore,
  afterImageUrl: CLINIC_IMAGES.demoAfter,
  consentVerified: false,
  isIllustrative: true,
  displayOrder: 10,
};

export function clampSliderPosition(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(SLIDER_MAX_PERCENT, Math.max(SLIDER_MIN_PERCENT, Math.round(value)));
}

export function computePointerPercentage(
  clientX: number,
  rectLeft: number,
  rectWidth: number,
): number {
  if (!Number.isFinite(rectWidth) || rectWidth <= 0) return 50;
  const rawPercent = ((clientX - rectLeft) / rectWidth) * 100;
  return clampSliderPosition(rawPercent);
}

export function getClosestPresetIndex(
  sliderPosition: number,
  stops: readonly number[] = COMPARISON_PRESET_STOPS,
): number {
  let bestIdx = 0;
  let bestDiff = Number.POSITIVE_INFINITY;
  stops.forEach((stop, idx) => {
    const diff = Math.abs(stop - sliderPosition);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export interface SplitGalleryResult {
  facilityPhotos: GalleryItem[];
  comparisonPairs: GalleryItem[];
  hasVerifiedPatientPairs: boolean;
}

/**
 * Separates single-image Hospital Environment photos from distinct Before/After
 * comparison pairs so close-up dental comparisons never leak into the
 * architectural Hospital Environment gallery rail.
 *
 * Verified patient pairs (consentVerified && !isIllustrative) always sort first.
 * If no comparison pair exists in the database, a clearly marked illustrative
 * demo pair is returned as fallback.
 */
export function splitGalleryItems(items: GalleryItem[]): SplitGalleryResult {
  const facilityPhotos = items.filter(
    (item) =>
      Boolean(item.beforeImageUrl) &&
      (!item.afterImageUrl || item.beforeImageUrl === item.afterImageUrl),
  );

  const distinctPairs = items.filter(
    (item) =>
      Boolean(item.beforeImageUrl) &&
      Boolean(item.afterImageUrl) &&
      item.beforeImageUrl !== item.afterImageUrl,
  );

  const verifiedPairs = distinctPairs.filter((item) => item.consentVerified && !item.isIllustrative);
  const demoPairs = distinctPairs.filter((item) => !item.consentVerified || item.isIllustrative);

  const orderedPairs = [...verifiedPairs, ...demoPairs];

  return {
    facilityPhotos,
    comparisonPairs: orderedPairs.length > 0 ? orderedPairs : [FALLBACK_DEMO_COMPARISON],
    hasVerifiedPatientPairs: verifiedPairs.length > 0,
  };
}
