import React from 'react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface HeroBannerProps {
  title: string;
  subtitle: string;
  backgroundImageUrl: string;
  className?: string;
}

const HeroBanner: React.FC<HeroBannerProps> = ({
  title,
  subtitle,
  backgroundImageUrl,
  className = '',
}) => {
  return (
    <div className={`relative w-full h-64 md:h-80 overflow-hidden rounded-2xl ${className}`}>
      <ImageWithFallback src={backgroundImageUrl} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
      <div className="absolute inset-0 flex flex-col justify-center p-8 md:p-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white italic mb-2 tracking-tight">{title}</h1>
        <p className="text-base text-white/80 max-w-md">{subtitle}</p>
      </div>
    </div>
  );
};

export default HeroBanner;

