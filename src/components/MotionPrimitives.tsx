import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const MEDICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Calm IntersectionObserver scroll reveal using GPU-composited transform & opacity.
 */
export function Reveal({ children, className = '', delay = 0, y = 16 }: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: MEDICAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Smooth editorial image reveal (gentle opacity + scale settling from 1.035 to 1).
 */
export function ClipReveal({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: ClipRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.72, delay, ease: MEDICAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.035 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.68, delay, ease: MEDICAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  elevationShadow?: boolean;
  sheen?: boolean;
}

/**
 * Subtle, luxury 3D perspective cursor response (GPU transform only).
 * Automatically disables pointer tilt on touch devices and prefers-reduced-motion.
 */
export function Tilt3D({
  children,
  className = '',
  maxTilt = 3.2,
  elevationShadow = true,
  sheen = true,
}: Tilt3DProps) {
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [hovered, setHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const rotateX = useSpring(rotateXRaw, { stiffness: 210, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 210, damping: 26, mass: 0.6 });
  const sheenBackground = useMotionTemplate`radial-gradient(520px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.16), transparent 62%)`;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const enabled = finePointer && !reduced;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    rotateYRaw.set((clampedX - 0.5) * 2 * maxTilt);
    rotateXRaw.set((0.5 - clampedY) * 2 * maxTilt);
    sheenX.set(clampedX * 100);
    sheenY.set(clampedY * 100);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  return (
    <div style={{ perspective: '1200px' }} className={className}>
      <motion.div
        onPointerEnter={() => enabled && setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          enabled
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={`relative h-full w-full will-change-transform transition-shadow duration-300 ${
          elevationShadow && hovered
            ? 'shadow-[0_22px_48px_-26px_rgba(20,45,64,0.32)]'
            : ''
        }`}
      >
        {children}
        {enabled && sheen && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBackground }}
            className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </motion.div>
    </div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Gentle GPU-only vertical scroll parallax for large architectural photography frames.
 */
export function ParallaxFrame({
  children,
  className = '',
  offset = 16,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  if (reduced) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale: 1.06 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
