import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  MoveHorizontal,
  X,
} from 'lucide-react';
import type { GalleryItem } from '../types/site';
import { ClinicImage } from './ClinicImage';
import { Reveal, Tilt3D } from './MotionPrimitives';

interface BeforeAfterGalleryProps {
  items: GalleryItem[];
}

interface ComparisonSurfaceProps {
  activePair: GalleryItem | null;
  sliderPosition: number;
  onChangePosition: (next: number) => void;
  size?: 'inline' | 'fullscreen';
}

function ComparisonSurface({
  activePair,
  sliderPosition,
  onChangePosition,
  size = 'inline',
}: ComparisonSurfaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(((clientX - rect.left) / rect.width) * 100);
    onChangePosition(Math.min(95, Math.max(5, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full rounded-[4px] overflow-hidden border border-[#DCE6EB] select-none touch-none bg-[#FAFAF8] cursor-ew-resize ${
        size === 'fullscreen' ? 'aspect-[16/10] max-h-[72vh]' : 'aspect-[16/10]'
      }`}
    >
      {activePair ? (
        <>
          <ClinicImage
            src={activePair.afterImageUrl}
            alt={`${activePair.title} — After clinical care`}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <ClinicImage
              src={activePair.beforeImageUrl}
              alt={`${activePair.title} — Before clinical care`}
              className="w-full h-full object-cover"
            />
          </div>
        </>
      ) : (
        <>
          {/* After Diagram Layer */}
          <div className="absolute inset-0 bg-[#FAFAF8] flex flex-col items-center justify-center p-6 pointer-events-none">
            <svg viewBox="0 0 420 180" className="w-full max-w-md" aria-hidden="true">
              <path
                d="M40 120 Q210 152 380 120"
                fill="none"
                stroke="#398C83"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                opacity="0.5"
              />
              {[65, 108, 152, 198, 244, 290, 334].map((x, i) => (
                <rect
                  key={x}
                  x={x}
                  y={54 + Math.abs(3 - i) * 3}
                  width="34"
                  height="52"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#398C83"
                  strokeWidth="1.6"
                />
              ))}
              <text
                x="210"
                y="156"
                textAnchor="middle"
                fill="#2A6E67"
                fontSize="11"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="500"
              >
                Illustrative Aligned Arch Reference (Diagram Only)
              </text>
            </svg>
          </div>

          {/* Before Diagram Layer */}
          <div
            className="absolute inset-0 bg-[#EAF2F5] flex flex-col items-center justify-center p-6 pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <svg viewBox="0 0 420 180" className="w-full max-w-md" aria-hidden="true">
              <path
                d="M40 120 Q210 152 380 120"
                fill="none"
                stroke="#5B6D78"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                opacity="0.45"
              />
              {[
                { x: 64, y: 66, rot: -8 },
                { x: 105, y: 55, rot: 7 },
                { x: 150, y: 62, rot: -10 },
                { x: 196, y: 51, rot: 4 },
                { x: 246, y: 63, rot: -6 },
                { x: 292, y: 54, rot: 9 },
                { x: 334, y: 65, rot: -7 },
              ].map((tooth, idx) => (
                <rect
                  key={idx}
                  x={tooth.x}
                  y={tooth.y}
                  width="34"
                  height="52"
                  rx="10"
                  fill="#FAFAF8"
                  stroke="#142D40"
                  strokeWidth="1.5"
                  transform={`rotate(${tooth.rot} ${tooth.x + 17} ${tooth.y + 26})`}
                />
              ))}
              <text
                x="210"
                y="156"
                textAnchor="middle"
                fill="#142D40"
                fontSize="11"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="500"
              >
                Illustrative Pre-Treatment Crowding (Diagram Only)
              </text>
            </svg>
          </div>
        </>
      )}

      <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#142D40]/90 text-white text-[11px] uppercase tracking-[0.12em] font-medium pointer-events-none rounded-[2px]">
        Before
      </div>
      <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#2A6E67]/95 text-white text-[11px] uppercase tracking-[0.12em] font-medium pointer-events-none rounded-[2px]">
        After
      </div>

      {/* Divider & Handle */}
      <div
        className="absolute inset-y-0 w-[1.5px] bg-[#142D40] pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-[#142D40] text-[#142D40] flex items-center justify-center shadow-sm">
          <MoveHorizontal className="w-4 h-4" strokeWidth={1.6} />
        </div>
      </div>

      {/* Accessible Keyboard & Screen-Reader Control */}
      <input
        type="range"
        min={5}
        max={95}
        value={sliderPosition}
        onChange={(e) => onChangePosition(Number(e.target.value))}
        aria-label="Slide to compare before and after view"
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:left-1/2 focus:-translate-x-1/2 focus:z-20 focus:bg-white focus:px-3 focus:py-1"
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
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: 0,
  });

  const patientPairs = items.filter(
    (item) =>
      item.consentVerified &&
      !item.isIllustrative &&
      item.beforeImageUrl &&
      item.afterImageUrl &&
      item.beforeImageUrl !== item.afterImageUrl,
  );

  const facilityPhotos = items.filter((item) => item.beforeImageUrl);
  const activePair = patientPairs[selectedPairIndex] || null;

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
    setIsDragging(true);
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
    setIsDragging(false);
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
                  {String(Math.min(activeSlideIndex + 1, Math.max(1, facilityPhotos.length))).padStart(
                    2,
                    '0',
                  )}{' '}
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
              isDragging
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

      {/* DENTAL TRANSFORMATION GALLERY — INTERACTIVE COMPARISON SLIDER + CONSENT STANDARD */}
      <section id="gallery" className="py-24 lg:py-32 bg-white border-t border-[#DCE6EB]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-2xl">
            <p className="editorial-kicker">CLINICAL DOCUMENTATION</p>
            <h2
              className="mt-4 font-display font-light text-[#142D40] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Dental Transformation Gallery
            </h2>
            <p className="mt-4 text-[15px] text-[#34434D] leading-relaxed">
              An interactive comparison showcase built strictly around clinical honesty. Dr Pawar
              Dental Hospital displays only genuine, consent-authorised patient photographs and
              never presents fabricated outcomes as real patient results.
            </p>
          </Reveal>

          <div className="mt-14 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Interactive Comparison Slider (7 cols) */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE6EB]">
                <div>
                  <h3 className="font-display font-semibold text-base text-[#142D40]">
                    {activePair
                      ? activePair.title
                      : 'Interactive Comparison Viewer — Alignment Reference'}
                  </h3>
                  <p className="text-xs text-[#5B6D78] mt-0.5">
                    {activePair
                      ? `${activePair.category} · Consent-Verified Patient Case`
                      : 'Illustrative clinical diagram · Verified patient cases publish from Admin'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono tabular-nums text-[#5B6D78]">
                    {sliderPosition}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setComparisonFullscreen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#142D40] border border-[#DCE6EB] hover:border-[#398C83] hover:bg-[#EAF2F5]/50 rounded-[3px] transition-colors cursor-pointer"
                    aria-label="Open comparison viewer in fullscreen lightbox"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#398C83]" strokeWidth={1.75} />
                    <span>Fullscreen</span>
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <ComparisonSurface
                  activePair={activePair}
                  sliderPosition={sliderPosition}
                  onChangePosition={setSliderPosition}
                />
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B6D78]">
                <span>Drag or touch horizontally to compare before and after views.</span>
                {patientPairs.length > 1 && (
                  <div className="flex items-center gap-3">
                    {patientPairs.map((pair, idx) => (
                      <button
                        key={pair.id}
                        type="button"
                        onClick={() => {
                          setSelectedPairIndex(idx);
                          setSliderPosition(50);
                        }}
                        className={`pb-0.5 text-xs transition-colors cursor-pointer border-b ${
                          idx === selectedPairIndex
                            ? 'text-[#142D40] font-semibold border-[#142D40]'
                            : 'text-[#5B6D78] hover:text-[#142D40] border-transparent'
                        }`}
                      >
                        Case {String(idx + 1).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Consent Standard (5 cols) */}
            <Reveal
              delay={0.08}
              className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#DCE6EB] pt-8 lg:pt-0 lg:pl-12"
            >
              <p className="editorial-kicker">Ethical Documentation</p>
              <h3 className="mt-3 font-display font-medium text-2xl text-[#142D40]">
                Authentic Patient Consent Policy
              </h3>
              <p className="mt-4 text-sm text-[#34434D] leading-[1.78]">
                Every clinical outcome depends on individual oral anatomy and health. In keeping
                with transparent medical communication, we publish before-and-after photography
                only once documented written patient consent is on file.
              </p>

              <ul className="mt-8 border-t border-[#DCE6EB] divide-y divide-[#DCE6EB] text-sm text-[#34434D]">
                <li className="py-4">
                  No stock photography or AI-synthesised teeth transformations are presented as
                  patient proof.
                </li>
                <li className="py-4">
                  Authorised staff can publish verified before-and-after cases directly through the
                  Admin Portal.
                </li>
                <li className="py-4">
                  Individual suitability and expected outcomes are discussed candidly during
                  in-person consultation.
                </li>
              </ul>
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
            className="max-w-5xl w-full bg-white rounded-[4px] overflow-hidden border border-[#DCE6EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE6EB]">
              <div>
                <h3 className="font-display font-semibold text-base text-[#142D40]">
                  {activePair
                    ? activePair.title
                    : 'Interactive Comparison Viewer — Alignment Reference'}
                </h3>
                <p className="text-xs text-[#5B6D78] mt-0.5">
                  Drag slider to inspect · {sliderPosition}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComparisonFullscreen(false)}
                className="w-9 h-9 text-[#34434D] hover:text-[#142D40] hover:bg-[#EAF2F5] rounded-[3px] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close fullscreen comparison"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-[#FAFAF8]">
              <ComparisonSurface
                activePair={activePair}
                sliderPosition={sliderPosition}
                onChangePosition={setSliderPosition}
                size="fullscreen"
              />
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
