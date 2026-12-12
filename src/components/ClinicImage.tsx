import { useState } from 'react';

interface ClinicImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function ClinicImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: ClinicImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FAF9F6] text-[#142B3B] p-8 text-center border border-[#E8E7E2] ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#35726A] font-medium">
          Dr Pawar Dental Hospital
        </span>
        <span className="mt-2 font-display text-sm font-normal text-[#68747B] max-w-[26ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
