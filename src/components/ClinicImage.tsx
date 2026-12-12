import { useEffect, useState } from 'react';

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

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EAF2F5] text-[#142D40] p-8 text-center border border-[#DCE6EB] ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#2A6E67] font-semibold">
          Dr Pawar Dental Hospital
        </span>
        <span className="mt-2 font-display text-sm font-normal text-[#5B6D78] max-w-[26ch]">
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
