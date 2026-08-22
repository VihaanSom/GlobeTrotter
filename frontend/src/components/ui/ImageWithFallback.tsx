import React, { useState, useEffect, useRef } from 'react';
import { ImageSquareIcon } from '@phosphor-icons/react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackIconSize?: number | string;
  containerClassName?: string;
  showSkeleton?: boolean;
}

// Helper to optimize unsplash image sizes for faster downloads
function optimizeImageUrl(url?: string, width?: number): string | undefined {
  if (!url) return url;
  if (url.includes('images.unsplash.com')) {
    // If width is specified or default to optimized size
    const targetWidth = width || 800;
    try {
      const parsed = new URL(url);
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      if (!parsed.searchParams.has('q')) {
        parsed.searchParams.set('q', '80');
      }
      if (!parsed.searchParams.has('w')) {
        parsed.searchParams.set('w', String(targetWidth));
      }
      return parsed.toString();
    } catch {
      return url;
    }
  }
  return url;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({ 
  fallbackIconSize = 48,
  className = '',
  containerClassName = '',
  showSkeleton = true,
  src,
  alt,
  loading = 'lazy',
  decoding = 'async',
  ...props 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const optimizedSrc = optimizeImageUrl(src);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);

    if (imgRef.current && imgRef.current.complete) {
      if (imgRef.current.naturalWidth > 0) {
        setIsLoading(false);
      }
    }
  }, [src]);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError || !src) {
    return (
      <div 
        className={`flex items-center justify-center bg-base-200 text-base-content/30 ${className}`} 
        {...(props as any)}
      >
        <ImageSquareIcon size={fallbackIconSize} weight="duotone" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden w-full h-full ${containerClassName}`}>
      {/* Animated Skeleton Shimmer placeholder */}
      {showSkeleton && isLoading && (
        <div 
          className="absolute inset-0 z-10 bg-base-300 animate-pulse flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="w-8 h-8 rounded-full bg-base-content/10 animate-ping opacity-25" />
        </div>
      )}

      <img
        ref={imgRef}
        src={optimizedSrc}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={handleLoad}
        onError={handleError}
        className={`${className} ${
          isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        } transition-all duration-300 ease-out`}
        {...props}
      />
    </div>
  );
};

export default ImageWithFallback;
