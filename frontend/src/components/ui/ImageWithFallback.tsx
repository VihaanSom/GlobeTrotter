import React, { useState } from 'react';
import { ImageSquareIcon } from '@phosphor-icons/react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackIconSize?: number | string;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({ 
  fallbackIconSize = 48,
  className,
  src,
  alt,
  ...props 
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className={`flex items-center justify-center bg-base-200 text-base-content/20 ${className}`} {...(props as any)}>
        <ImageSquareIcon size={fallbackIconSize} weight="duotone" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      {...props}
    />
  );
};

export default ImageWithFallback;
