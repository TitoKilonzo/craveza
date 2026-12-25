import { useState, type ImgHTMLAttributes } from 'react';

const FALLBACK_IMAGE = '/images/food-fallback.svg';

type SafeImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string;
};

/** Keeps the interface presentable when a remote catalogue photo is unavailable. */
export default function SafeImage({ src, fallbackSrc = FALLBACK_IMAGE, onError, ...props }: SafeImageProps) {
  const primarySrc = typeof src === 'string' && src.trim() ? src : fallbackSrc;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const usingFallback = failedSource === primarySrc;
  const displaySrc = usingFallback ? fallbackSrc : primarySrc;

  return (
    <img
      {...props}
      src={displaySrc}
      onError={(event) => {
        onError?.(event);
        if (!usingFallback) setFailedSource(primarySrc);
      }}
    />
  );
}
