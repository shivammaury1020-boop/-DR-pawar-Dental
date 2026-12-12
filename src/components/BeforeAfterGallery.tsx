import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  FileText,
  Image as ImageIcon,
  Maximize2,
  MoveHorizontal,
  Pointer,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { GalleryItem } from '../types/site';
import {
  COMPARISON_PRESET_STOPS,
  computePointerPercentage,
  getClosestPresetIndex,
  splitGalleryItems,
} from '../shared/galleryUtils';
import { ClinicImage } from './ClinicImage';
import { Reveal, Tilt3D } from './MotionPrimitives';

interface BeforeAfterGalleryProps {
  items: GalleryItem[];
}

interface ComparisonSurfaceProps {
  activePair: GalleryItem;
  sliderPosition: number;
  onChangePosition: (next: number) => void;
  size?: 'inline' | 'fullscreen';
}

function ToothOutlineGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7.5 3.75c-2.3 0-4 1.95-4 4.55 0 2.05.75 3.65 1.4 5.45.55 1.55.9 3.6 1.35 5.3.25.95.95 1.45 1.65 1.45.85 0 1.35-.75 1.7-2.05l.65-2.35c.3-1.05.85-1.55 1.75-1.55s1.45.5 1.75 1.55l.65 2.35c.35 1.3.85 2.05 1.7 2.05.7 0 1.4-.5 1.65-1.45.45-1.7.8-3.75 1.35-5.3.65-1.8 1.4-3.4 1.4-5.45 0-2.6-1.7-4.55-4-4.55-1.35 0-2.45.55-3.45 1.15-.65.38-1.45.38-2.1 0-1-.6-2.1-1.15-3.45-1.15Z" />
      <path d="M9.75 7.5c.75.45 1.5.65 2.25.65s1.5-.2 2.25-.65" />
    </svg>
  );
}

function ComparisonSurface({
  activePair,
  sliderPosition,
  onChangePosition,
  size = 'inline',
}: ComparisonSurfaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const isIllustrativeDemo = activePair.isIllustrative || !activePair.consentVerified;

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      onChangePosition(computePointerPercentage(clientX, rect.left, rect.width));
    },
    [onChangePosition],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer id
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
  };

  const smoothTransitionClass = isDragging
    ? 'transition-none'
    : 'transition-[clip-path,left] duration-300 ease-out';

  return (
    <div
      ref={containerRef}
      data-testid={size === 'fullscreen' ? 'fullscreen-comparison-stage' : 'comparison-slider-stage'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`group/slider relative w-full rounded-2xl overflow-hidden border border-[#DCE6EB] shadow-[0_16px_42px_-16px_rgba(20,45,64,0.2)] select-none touch-none bg-[#EAF2F5] cursor-ew-resize ${
        size === 'fullscreen' ? 'aspect-[16/10] max-h-[72vh]' : 'aspect-[16/10]'
      }`}
    >
      {/* After Image (Full Background Layer) */}
      <ClinicImage
        src={activePair.afterImageUrl}
        alt={`${activePair.title} — After ${isIllustrativeDemo ? '(illustrative demo)' : 'clinical care'}`}
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
      />

      {/* Before Image (Clipped Foreground Layer) */}
      <div
        className={`absolute inset-0 overflow-hidden pointer-events-none ${smoothTransitionClass}`}
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <ClinicImage
          src={activePair.beforeImageUrl}
          alt={`${activePair.title} — Before ${isIllustrativeDemo ? '(illustrative demo)' : 'clinical care'}`}
          loading="eager"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Top Corner Badges matching Reference Design */}
      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 px-3 sm:px-3.5 py-1.5 bg-[#1B2B3E]/92 backdrop-blur-[2px] text-white text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold pointer-events-none rounded-md shadow-sm">
        BEFORE
      </div>
      <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 px-3 sm:px-3.5 py-1.5 bg-[#1C9B8E]/95 backdrop-blur-[2px] text-white text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold pointer-events-none rounded-md shadow-sm">
        AFTER
      </div>

      {/* Honest Illustrative Demo Disclosure Pill */}
      {isIllustrativeDemo && (
        <div className="absolute bottom-3 left-3.5 sm:bottom-3.5 sm:left-4 z-20 px-2.5 py-1 rounded-md bg-[#142D40]/82 backdrop-blur-[3px] text-white/95 text-[10px] sm:text-[11px] font-medium tracking-[0.01em] pointer-events-none max-w-[calc(100%-1.75rem)]">
          Illustrative Demo · Not an Actual Patient Result
        </div>
      )}

      {/* Vertical White Divider & Circular Draggable Handle */}
      <div
        className={`absolute inset-y-0 z-10 w-[2px] bg-white shadow-[0_0_14px_rgba(16,38,56,0.45)] pointer-events-none ${smoothTransitionClass}`}
        style={{ left: `${sliderPosition}%` }}
      >
        <div
          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#142D40]/35 text-[#142D40] flex items-center justify-center shadow-[0_6px_20px_rgba(16,38,56,0.28)] transition-transform duration-150 ${
            isDragging ? 'scale-110 ring-4 ring-white/40' : 'group-hover/slider:scale-105'
          }`}
        >
          <MoveHorizontal className="w-[18px] h-[18px]" strokeWidth={1.85} />
        </div>
      </div>

      {/* Accessible Keyboard & Screen-Reader Range Slider */}
      <input
        type="range"
        min={5}
        max={95}
        value={sliderPosition}
        onChange={(e) => onChangePosition(Number(e.target.value))}
        aria-label="Slide horizontally to compare before and after views"
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:right-3 focus:z-20 focus:bg-white focus:text-[#142D40] focus:px-3 focus:py-1 focus:rounded-md"
      />
    </div>
  );
}

/**
 * Editorial frame sizing so the horizontal gallery has varied architectural rhythm
 * instead of repetitive uniform boxes.
 */
function getEditorialFrameLayout(index: number) {
  const pattern = index % 6;
  switch (pattern) {
    case 0:
      return {
        widthClass: 'w-[82vw] sm:w-[490px] lg:w-[560px]',
        aspectClass: 'aspect-[16/10]',
      };
    case 1:
      return {
        widthClass: 'w-[70vw] sm:w-[290px] lg:w-[310px]',
        aspectClass: 'aspect-[3/4]',
      };
    case 2:
      return {
        widthClass: 'w-[78vw] sm:w-[420px] lg:w-[450px]',
        aspectClass: 'aspect-[4/3]',
      };
    case 3:
      return {
        widthClass: 'w-[78vw] sm:w-[420px] lg:w-[450px]',
        aspectClass: 'aspect-[4/3]',
      };
    case 4:
      return {
        widthClass: 'w-[82vw] sm:w-[490px] lg:w-[560px]',
        aspectClass: 'aspect-[16/10]',
      };
    default:
      return {
        widthClass: 'w-[70vw] sm:w-[290px] lg:w-[310px]',
        aspectClass: 'aspect-[3/4]',
      };
  }
}

const CONSENT_POLICY_ITEMS = [
  {
    icon: ShieldCheck,
    text: 'Every clinical outcome depends on individual oral anatomy and health. In keeping with transparent medical communication, we publish before-and-after photography only once documented written patient consent is on file.',
  },
  {
    icon: ImageIcon,
    text: 'No stock photography or AI-synthesised teeth transformations are presented as patient proof. Temporary preview visuals are clearly marked as illustrative demo content.',
  },
  {
    icon: Users,
    text: 'Authorised staff can publish verified before-and-after cases or replace illustrative demo images directly through the Admin Portal.',
  },
  {
    icon: FileText,
    text: 'Individual suitability and expected outcomes are discussed candidly during in-person consultation.',
  },
] as const;

export function BeforeAfterGallery({ items }: BeforeAfterGalleryProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [comparisonFullscreen, setComparisonFullscreen] = useState(false);

  // Horizontal gallery state & refs
  const railRef = useRef<HTMLDivElement | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [isDraggingRail, setIsDraggingRail] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: 0,
  });

  const { facilityPhotos, comparisonPairs } = splitGalleryItems(items);
  const safePairIndex = Math.min(selectedPairIndex, Math.max(0, comparisonPairs.length - 1));
  const activePair = comparisonPairs[safePairIndex];
  const isActivePairDemo = activePair.isIllustrative || !activePair.consentVerified;
  const activePresetDotIndex = getClosestPresetIndex(sliderPosition);

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const { scrollLeft, scrollWidth, clientWidth } = rail;
    setCanScrollPrev(scrollLeft > 12);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 16);

    const children = Array.from(rail.children) as HTMLElement[];
    if (children.length === 0) return;

    const computedPadLeft = Number.parseFloat(window.getComputedStyle(rail).paddingLeft) || 24;
    const anchorX = rail.getBoundingClientRect().left + computedPadLeft;
    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.getBoundingClientRect().left - anchorX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = idx;
      }
    });
    setActiveSlideIndex(closestIndex);
  }, []);

  useEffect(() => {
    updateScrollState();
    const rail = railRef.current;
    if (!rail) return;
    const onResize = () => updateScrollState();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [updateScrollState, facilityPhotos.length]);

  const scrollGalleryBy = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = Math.min(500, Math.max(280, Math.round(rail.clientWidth * 0.62)));
    rail.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  // Desktop mouse drag-to-scroll (preserves touch swipe natively on mobile)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      moved: 0,
    };
    setIsDraggingRail(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const rail = railRef.current;
    if (!rail) return;
    const dx = e.clientX - dragStateRef.current.startX;
    dragStateRef.current.moved = Math.max(dragStateRef.current.moved, Math.abs(dx));
    if (dragStateRef.current.moved > 4) {
      e.preventDefault();
      rail.scrollLeft = dragStateRef.current.startScrollLeft - dx * 1.15;
    }
  };

  const endMouseDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDraggingRail(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = 0;
    }, 60);
  };

  const handleOpenLightbox = (index: number) => {
    if (dragStateRef.current.moved > 8) return;
    setLightboxIndex(index);
  };

  useEffect(() => {
    if (lightboxIndex === null && !comparisonFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setComparisonFullscreen(false);
      }
      if (lightboxIndex !== null && facilityPhotos.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % facilityPhotos.length,
          );
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + facilityPhotos.length) % facilityPhotos.length,
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, comparisonFullscreen, facilityPhotos.length]);

  const hasIllustrativePhotos = facilityPhotos.some((p) => p.isIllustrative);

  return (
    <>
      {/* HOSPITAL ENVIRONMENT — HORIZONTAL EDITORIAL GALLERY CAROUSEL */}
      <section
        id="environment"
        className="py-20 lg:py-24 bg-[#FAFAF8] border-t border-[#DCE6EB] overflow-x-clip"
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE6EB]">
            <div className="max-w-2xl">
              <p className="editorial-kicker">HOSPITAL ENVIRONMENT</p>
              <h2
                className="mt-3 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(1.95rem, 3.2vw, 2.95rem)' }}
              >
                Designed Around Your Comfort
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#34434D] leading-relaxed">
                Explore our clinical spaces, diagnostic suites, and calm consultation interiors.
                Drag horizontally, swipe, or use the gallery controls to browse each room.
              </p>
            </div>

            {/* Carousel Controls + Slide Counter */}
            <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0">
              <div className="text-left lg:text-right">
                <p className="font-mono text-xs font-medium text-[#142D40] tabular-nums">
                  {String(
                    Math.min(activeSlideIndex + 1, Math.max(1, facilityPhotos.length)),
                  ).padStart(2, '0')}{' '}
                  <span className="text-[#8FA5B3]">/</span>{' '}
                  {String(facilityPhotos.length).padStart(2, '0')}
                </p>
                <p className="text-[11px] text-[#5B6D78] mt-0.5 hidden sm:block">
                  Drag or scroll horizontally
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollGalleryBy(-1)}
                  disabled={!canScrollPrev}
                  aria-label="Previous hospital photograph"
                  className="w-11 h-11 rounded-[3px] border border-[#C8D8E0] bg-white text-[#142D40] hover:border-[#398C83] hover:bg-[#EAF2F5] disabled:opacity-40 disabled:hover:bg-white disabled:hover:border-[#C8D8E0] inline-flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollGalleryBy(1)}
                  disabled={!canScrollNext}
                  aria-label="Next hospital photograph"
                  className="w-11 h-11 rounded-[3px] border border-[#C8D8E0] bg-white text-[#142D40] hover:border-[#398C83] hover:bg-[#EAF2F5] disabled:opacity-40 disabled:hover:bg-white disabled:hover:border-[#C8D8E0] inline-flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Full-bleed Horizontally Scrollable & Draggable Editorial Rail aligned to editorial left edge */}
        <div className="mt-10 relative">
          <div
            ref={railRef}
            onScroll={updateScrollState}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={endMouseDrag}
            onMouseLeave={endMouseDrag}
            data-testid="horizontal-environment-gallery"
            aria-label="Hospital environment horizontal photo gallery"
            className={`flex items-end gap-5 sm:gap-7 overflow-x-auto no-scrollbar pl-5 pr-5 sm:pl-8 sm:pr-8 lg:pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] lg:pr-12 scroll-pl-5 sm:scroll-pl-8 lg:scroll-pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] pb-5 select-none ${
              isDraggingRail
                ? 'cursor-grabbing snap-none'
                : 'cursor-grab snap-x snap-mandatory scroll-smooth'
            }`}
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {facilityPhotos.map((photo, index) => {
              const { widthClass, aspectClass } = getEditorialFrameLayout(index);
              return (
                <figure key={photo.id} className={`shrink-0 snap-start ${widthClass}`}>
                  <Tilt3D maxTilt={2.2} sheen={false}>
                    <button
                      type="button"
                      onClick={() => handleOpenLightbox(index)}
                      className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
                      aria-label={`Open ${photo.title} in fullscreen lightbox`}
                    >
                      <div
                        className={`relative w-full overflow-hidden rounded-[4px] border border-[#DCE6EB] bg-[#EAF2F5] ${aspectClass}`}
                      >
                        <ClinicImage
                          src={photo.beforeImageUrl}
                          alt={photo.title}
                          loading={index < 3 ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover object-center pointer-events-none group-hover:scale-[1.035] transition-transform duration-700 ease-out"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#142D40]/0 group-hover:bg-[#142D40]/12 transition-colors duration-300"
                        />
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-[3px] bg-white/90 text-[#142D40] opacity-0 group-hover:opacity-100 transition-opacity duration-200 inline-flex items-center justify-center shadow-xs">
                          <Expand className="w-3.5 h-3.5" strokeWidth={1.8} />
                        </span>
                      </div>

                      <figcaption className="mt-3.5 flex items-baseline justify-between gap-3">
                        <div className="min-w-0 truncate">
                          <span className="font-mono text-[11px] text-[#2A6E67] font-medium mr-2 tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-sm font-semibold text-[#142D40] group-hover:text-[#2A6E67] transition-colors">
                            {photo.title}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.12em] text-[#5B6D78] shrink-0">
                          {photo.category}
                        </span>
                      </figcaption>
                    </button>
                  </Tilt3D>
                </figure>
              );
            })}
          </div>

          {hasIllustrativePhotos && (
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 mt-2">
              <p className="text-xs text-[#5B6D78]">
                Note: Clinical environment visuals marked as illustrative reference are temporary
                architectural previews until replaced with hospital-supplied photographs in Staff
                Admin.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* BEFORE & AFTER COMPARISON — REDESIGNED TO MATCH REFERENCE + MEDICAL HONESTY */}
      <section id="gallery" className="py-20 lg:py-28 bg-white border-t border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-2xl">
            <p className="editorial-kicker">CLINICAL DOCUMENTATION</p>
            <h2
              className="mt-3 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(1.95rem, 3.2vw, 2.95rem)' }}
            >
              Dental Transformation Gallery
            </h2>
            <p className="mt-3.5 text-sm sm:text-[15px] text-[#34434D] leading-relaxed">
              An interactive before-and-after comparison viewer built strictly around clinical
              transparency. Temporary demonstration visuals are clearly labelled as illustrative
              demo content and are replaceable anytime from the Admin Portal.
            </p>
          </Reveal>

          <div className="mt-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column: Interactive Comparison Viewer (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                {/* Header Row matching reference: Tooth Icon Badge + Title/Subtitle + % + Fullscreen */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pb-5">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-xl bg-[#EAF5F3] border border-[#D4EAE6] text-[#1C9B8E] flex items-center justify-center shrink-0">
                      <ToothOutlineGlyph className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-base sm:text-[17px] xl:text-[18px] text-[#142D40] tracking-[-0.015em] leading-snug">
                        {activePair.title}
                      </h3>
                      <p className="text-xs text-[#5B6D78] mt-0.5 leading-snug">
                        {isActivePairDemo
                          ? 'Illustrative demo content · Verified patient cases published with consent'
                          : `${activePair.category} · Consent-Verified Patient Case`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <span
                      data-testid="slider-percentage-readout"
                      className="text-xs sm:text-sm font-medium text-[#34434D] tabular-nums min-w-[3.2ch] text-right"
                    >
                      {sliderPosition}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setComparisonFullscreen(true)}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-[13px] font-medium text-[#142D40] bg-white border border-[#DCE6EB] hover:border-[#398C83] hover:bg-[#F4FAF9] rounded-lg shadow-[0_1px_2px_rgba(20,45,64,0.04)] transition-all duration-200 cursor-pointer"
                      aria-label="Open comparison viewer in fullscreen lightbox"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-[#1C9B8E]" strokeWidth={1.85} />
                      <span>Fullscreen</span>
                    </button>
                  </div>
                </div>

                {/* Draggable Interactive Comparison Stage */}
                <ComparisonSurface
                  activePair={activePair}
                  sliderPosition={sliderPosition}
                  onChangePosition={setSliderPosition}
                />
              </div>

              {/* Footer Hint & Dot Controls matching reference */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs sm:text-[13px] text-[#5B6D78]">
                  <Pointer className="w-4 h-4 text-[#142D40] shrink-0" strokeWidth={1.65} />
                  <span>Drag or touch horizontally to compare before and after views.</span>
                </div>

                {comparisonPairs.length > 1 ? (
                  <div
                    className="flex items-center gap-2"
                    role="group"
                    aria-label="Select comparison case"
                  >
                    {comparisonPairs.map((pair, idx) => (
                      <button
                        key={pair.id}
                        type="button"
                        onClick={() => {
                          setSelectedPairIndex(idx);
                          setSliderPosition(50);
                        }}
                        aria-label={`View comparison case ${idx + 1}: ${pair.title}`}
                        aria-pressed={idx === safePairIndex}
                        className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === safePairIndex
                            ? 'w-2.5 bg-[#1C9B8E]'
                            : 'w-2.5 bg-[#D6E2E7] hover:bg-[#9FB7C1]'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-2"
                    role="group"
                    aria-label="Quick comparison split positions"
                  >
                    {COMPARISON_PRESET_STOPS.map((stop, idx) => (
                      <button
                        key={stop}
                        type="button"
                        onClick={() => setSliderPosition(stop)}
                        aria-label={`Set comparison slider to ${stop}%`}
                        aria-pressed={idx === activePresetDotIndex}
                        className={`w-2.5 h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === activePresetDotIndex
                            ? 'bg-[#1C9B8E] scale-110'
                            : 'bg-[#D6E2E7] hover:bg-[#9FB7C1]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Elevated Ethical Documentation Policy Card (5 cols) */}
            <Reveal delay={0.08} className="lg:col-span-5">
              <div className="relative h-full overflow-hidden rounded-2xl bg-[#F5FBF9] border border-[#DCEAE7] p-7 sm:p-9 shadow-[0_12px_34px_-18px_rgba(20,45,64,0.12)] flex flex-col justify-center">
                {/* Delicate organic corner ambient washes matching reference */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-[#DCF1EC]/45"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -right-10 w-48 h-48 rounded-full bg-[#E2F3EF]/45"
                />

                <div className="relative">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1C9B8E]">
                    ETHICAL DOCUMENTATION
                  </p>
                  <h3 className="mt-2.5 font-display font-bold text-2xl sm:text-[26px] text-[#142D40] leading-[1.2] tracking-[-0.02em]">
                    Authentic Patient Consent Policy
                  </h3>
                  <div className="mt-4 w-10 h-[3px] rounded-full bg-[#1C9B8E]" aria-hidden="true" />

                  <ul className="mt-7 divide-y divide-[#DFECE9]">
                    {CONSENT_POLICY_ITEMS.map(({ icon: Icon, text }, idx) => (
                      <li
                        key={idx}
                        className="py-4 first:pt-0 last:pb-0 flex items-start gap-4 text-[13.5px] sm:text-sm text-[#34434D] leading-[1.65]"
                      >
                        <span className="w-10 h-10 rounded-xl bg-[#E4F4F0] text-[#1C9B8E] flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                        </span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Fullscreen Before/After Comparison Lightbox */}
      {comparisonFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D202F]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen before and after comparison"
          onClick={() => setComparisonFullscreen(false)}
        >
          <div
            className="max-w-5xl w-full bg-white rounded-2xl overflow-hidden border border-[#DCE6EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#DCE6EB]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#EAF5F3] text-[#1C9B8E] flex items-center justify-center shrink-0">
                  <ToothOutlineGlyph className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-sm sm:text-base text-[#142D40] truncate">
                    {activePair.title}
                  </h3>
                  <p className="text-xs text-[#5B6D78] mt-0.5">
                    {isActivePairDemo
                      ? 'Illustrative demo content (not an actual patient result)'
                      : `${activePair.category} · Consent-Verified Patient Case`}{' '}
                    · {sliderPosition}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setComparisonFullscreen(false)}
                className="w-9 h-9 text-[#34434D] hover:text-[#142D40] hover:bg-[#EAF2F5] rounded-lg flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Close fullscreen comparison"
              >
                <X className="w-5 h-5" strokeWidth={1.7} />
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-[#FAFAF8]">
              <ComparisonSurface
                activePair={activePair}
                sliderPosition={sliderPosition}
                onChangePosition={setSliderPosition}
                size="fullscreen"
              />
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B6D78]">
                <span className="inline-flex items-center gap-2">
                  <Pointer className="w-3.5 h-3.5 text-[#142D40]" strokeWidth={1.7} />
                  Drag or touch horizontally to inspect before and after views. Press Esc to close.
                </span>
                <span className="font-mono text-[#142D40] font-medium tabular-nums">
                  Split: {sliderPosition}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Hospital Environment Photo Lightbox Modal */}
      {lightboxIndex !== null && facilityPhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-[#0D202F]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={facilityPhotos[lightboxIndex].title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-[4px] overflow-hidden border border-[#DCE6EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE6EB]">
              <div>
                <h3 className="font-display font-semibold text-base text-[#142D40]">
                  {facilityPhotos[lightboxIndex].title}
                </h3>
                <p className="text-xs text-[#5B6D78] mt-0.5">
                  {facilityPhotos[lightboxIndex].category} · {lightboxIndex + 1} /{' '}
                  {facilityPhotos.length}
                  {facilityPhotos[lightboxIndex].isIllustrative
                    ? ' · Illustrative Reference'
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="w-9 h-9 text-[#34434D] hover:text-[#142D40] hover:bg-[#EAF2F5] rounded-[3px] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="relative bg-[#0D202F] aspect-[16/10]">
              <ClinicImage
                src={facilityPhotos[lightboxIndex].beforeImageUrl}
                alt={facilityPhotos[lightboxIndex].title}
                className="w-full h-full object-contain"
                loading="eager"
              />
              {facilityPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + facilityPhotos.length) % facilityPhotos.length,
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[3px] bg-white/95 text-[#142D40] hover:bg-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % facilityPhotos.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[3px] bg-white/95 text-[#142D40] hover:bg-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.7} />
                  </button>
                </>
              )}
            </div>

            <div className="px-6 py-4 bg-[#FAFAF8]">
              <p className="text-sm text-[#34434D] leading-relaxed">
                {facilityPhotos[lightboxIndex].caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
