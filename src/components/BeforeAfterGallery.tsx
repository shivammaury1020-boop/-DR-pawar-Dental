import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, MoveHorizontal, X } from 'lucide-react';
import type { GalleryItem } from '../types/site';
import { ClinicImage } from './ClinicImage';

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
      className={`relative w-full rounded-[2px] overflow-hidden border border-[#E8E7E2] select-none touch-none bg-[#FAF9F6] cursor-ew-resize ${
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
          <div className="absolute inset-0 bg-[#FAF9F6] flex flex-col items-center justify-center p-6 pointer-events-none">
            <svg viewBox="0 0 420 180" className="w-full max-w-md" aria-hidden="true">
              <path
                d="M40 120 Q210 152 380 120"
                fill="none"
                stroke="#438C83"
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
                  stroke="#438C83"
                  strokeWidth="1.6"
                />
              ))}
              <text
                x="210"
                y="156"
                textAnchor="middle"
                fill="#35726A"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
              >
                Illustrative Aligned Arch Reference (Diagram Only)
              </text>
            </svg>
          </div>

          {/* Before Diagram Layer */}
          <div
            className="absolute inset-0 bg-[#F3F1EC] flex flex-col items-center justify-center p-6 pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <svg viewBox="0 0 420 180" className="w-full max-w-md" aria-hidden="true">
              <path
                d="M40 120 Q210 152 380 120"
                fill="none"
                stroke="#68747B"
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
                  fill="#FAF9F6"
                  stroke="#142B3B"
                  strokeWidth="1.5"
                  transform={`rotate(${tooth.rot} ${tooth.x + 17} ${tooth.y + 26})`}
                />
              ))}
              <text
                x="210"
                y="156"
                textAnchor="middle"
                fill="#142B3B"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
              >
                Illustrative Pre-Treatment Crowding (Diagram Only)
              </text>
            </svg>
          </div>
        </>
      )}

      <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#142B3B]/90 text-white text-[11px] uppercase tracking-[0.12em] font-medium pointer-events-none">
        Before
      </div>
      <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#35726A]/95 text-white text-[11px] uppercase tracking-[0.12em] font-medium pointer-events-none">
        After
      </div>

      {/* Divider & Handle */}
      <div
        className="absolute inset-y-0 w-[1.5px] bg-[#142B3B] pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-[#142B3B] text-[#142B3B] flex items-center justify-center shadow-sm">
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

export function BeforeAfterGallery({ items }: BeforeAfterGalleryProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [comparisonFullscreen, setComparisonFullscreen] = useState(false);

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

  const getGridSpanClass = (index: number) => {
    const pattern = index % 4;
    if (pattern === 0) return 'md:col-span-7 lg:col-span-8';
    if (pattern === 1) return 'md:col-span-5 lg:col-span-4';
    if (pattern === 2) return 'md:col-span-5 lg:col-span-5';
    return 'md:col-span-7 lg:col-span-7';
  };

  const getAspectClass = (index: number) => {
    const pattern = index % 4;
    if (pattern === 0) return 'aspect-[16/10]';
    if (pattern === 1) return 'aspect-[4/3] md:aspect-[4/5] lg:aspect-[4/4.9]';
    if (pattern === 2) return 'aspect-[4/3]';
    return 'aspect-[16/10]';
  };

  return (
    <>
      {/* CLINIC ENVIRONMENT — ASYMMETRIC ARCHITECTURAL GALLERY */}
      <section
        id="environment"
        className="py-24 lg:py-32 bg-[#FAF9F6] border-t border-[#E8E7E2]"
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <p className="editorial-kicker">THE HOSPITAL</p>
              <h2
                className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
              >
                Designed Around Your Comfort
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm text-[#68747B] leading-relaxed">
              Daylight treatment rooms, quiet consultation spaces, and disciplined clinical
              infrastructure curated to make every dental visit feel composed and reassuring.
            </p>
          </div>

          <div className="mt-14 grid md:grid-cols-12 gap-6 lg:gap-8">
            {facilityPhotos.map((photo, index) => (
              <figure key={photo.id} className={getGridSpanClass(index)}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
                  aria-label={`View ${photo.title} in lightbox`}
                >
                  <div
                    className={`w-full overflow-hidden rounded-[2px] bg-[#F3F1EC] ${getAspectClass(
                      index,
                    )}`}
                  >
                    <ClinicImage
                      src={photo.beforeImageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                    />
                  </div>
                  <figcaption className="mt-3.5 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] text-[#35726A] mr-2">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-sm font-medium text-[#142B3B] group-hover:text-[#35726A] transition-colors">
                        {photo.title}
                      </span>
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[#68747B] shrink-0">
                      {photo.category}
                    </span>
                  </figcaption>
                </button>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* DENTAL TRANSFORMATION GALLERY — INTERACTIVE COMPARISON SLIDER + FULLSCREEN LIGHTBOX */}
      <section id="gallery" className="py-24 lg:py-32 bg-white border-t border-[#E8E7E2]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="editorial-kicker">CLINICAL DOCUMENTATION</p>
            <h2
              className="mt-4 font-display font-light text-[#142B3B] leading-[1.12] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3.1rem)' }}
            >
              Dental Transformation Gallery
            </h2>
            <p className="mt-4 text-[15px] text-[#525E65] leading-relaxed">
              An interactive comparison showcase built strictly around clinical honesty. Dr Pawar
              Dental Hospital displays only genuine, consent-authorised patient photographs and
              never presents AI-generated dental outcomes as real patient results.
            </p>
          </div>

          <div className="mt-14 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Interactive Comparison Slider (7 cols) */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E7E2]">
                <div>
                  <h3 className="font-display font-medium text-base text-[#142B3B]">
                    {activePair
                      ? activePair.title
                      : 'Interactive Comparison Viewer — Alignment Reference'}
                  </h3>
                  <p className="text-xs text-[#68747B] mt-0.5">
                    {activePair
                      ? `${activePair.category} · Consent-Verified Patient Case`
                      : 'Illustrative clinical diagram · Verified patient cases publish from Admin'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono tabular-nums text-[#68747B]">
                    {sliderPosition}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setComparisonFullscreen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#142B3B] border border-[#E8E7E2] hover:border-[#142B3B] rounded-[2px] transition-colors cursor-pointer"
                    aria-label="Open comparison viewer in fullscreen lightbox"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#438C83]" strokeWidth={1.75} />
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

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#68747B]">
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
                            ? 'text-[#142B3B] font-medium border-[#142B3B]'
                            : 'text-[#68747B] hover:text-[#142B3B] border-transparent'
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
            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E8E7E2] pt-8 lg:pt-0 lg:pl-12">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#35726A] font-medium">
                Ethical Documentation
              </p>
              <h3 className="mt-3 font-display font-normal text-2xl text-[#142B3B]">
                Authentic Patient Consent Policy
              </h3>
              <p className="mt-4 text-sm text-[#525E65] leading-[1.75]">
                Every clinical outcome depends on individual oral anatomy and health. In keeping
                with transparent medical communication, we publish before-and-after photography
                only once documented written patient consent is on file.
              </p>

              <ul className="mt-8 border-t border-[#E8E7E2] divide-y divide-[#E8E7E2] text-sm text-[#4A555C]">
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
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Before/After Comparison Lightbox */}
      {comparisonFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#0E1F2B]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen before and after comparison"
          onClick={() => setComparisonFullscreen(false)}
        >
          <div
            className="max-w-5xl w-full bg-white rounded-[2px] overflow-hidden border border-[#E8E7E2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E7E2]">
              <div>
                <h3 className="font-display font-medium text-base text-[#142B3B]">
                  {activePair
                    ? activePair.title
                    : 'Interactive Comparison Viewer — Alignment Reference'}
                </h3>
                <p className="text-xs text-[#68747B] mt-0.5">
                  Drag slider to inspect · {sliderPosition}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComparisonFullscreen(false)}
                className="w-9 h-9 text-[#525E65] hover:text-[#142B3B] hover:bg-[#FAF9F6] flex items-center justify-center cursor-pointer"
                aria-label="Close fullscreen comparison"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-[#FAF9F6]">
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

      {/* Minimal Editorial Clinic Photo Lightbox Modal */}
      {lightboxIndex !== null && facilityPhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-[#0E1F2B]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={facilityPhotos[lightboxIndex].title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-[2px] overflow-hidden border border-[#E8E7E2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E7E2]">
              <div>
                <h3 className="font-display font-medium text-base text-[#142B3B]">
                  {facilityPhotos[lightboxIndex].title}
                </h3>
                <p className="text-xs text-[#68747B] mt-0.5">
                  {facilityPhotos[lightboxIndex].category} · {lightboxIndex + 1} /{' '}
                  {facilityPhotos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="w-9 h-9 text-[#525E65] hover:text-[#142B3B] hover:bg-[#FAF9F6] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="relative bg-[#0E1F2B] aspect-[16/10]">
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
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 text-[#142B3B] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % facilityPhotos.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 text-[#142B3B] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
                  </button>
                </>
              )}
            </div>

            <div className="px-6 py-4 bg-[#FAF9F6]">
              <p className="text-sm text-[#525E65] leading-relaxed">
                {facilityPhotos[lightboxIndex].caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
