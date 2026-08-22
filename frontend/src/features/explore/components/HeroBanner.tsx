import React, { useState, useEffect } from 'react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';
import { MapPinIcon } from '@phosphor-icons/react';

interface HeroBannerProps {
  title?: string;
  subtitle?: string;
  backgroundImageUrl?: string;
  className?: string;
}

const HD_TOURIST_DESTINATIONS = [
  {
    location: 'Kyoto, Japan',
    url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Amalfi Coast, Italy',
    url: 'https://images.unsplash.com/photo-1533676802871-efa83f0ef3b4?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Santorini, Greece',
    url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Swiss Alps, Switzerland',
    url: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Banff National Park, Canada',
    url: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Machu Picchu, Peru',
    url: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Cappadocia, Turkey',
    url: 'https://images.unsplash.com/photo-1609137144822-261556948512?q=85&w=1920&auto=format&fit=crop',
  },
  {
    location: 'Norwegian Fjords, Norway',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=85&w=1920&auto=format&fit=crop',
  },
];

const HeroBanner: React.FC<HeroBannerProps> = ({
  title = 'Your Next Trip Awaits',
  subtitle = 'Discover incredible destinations, build seamless multi-day schedules, and share journeys with explorers.',
  backgroundImageUrl,
  className = '',
}) => {
  const [currentHero, setCurrentHero] = useState(() => {
    if (backgroundImageUrl) {
      return { location: 'World Explorer', url: backgroundImageUrl };
    }
    const randomIndex = Math.floor(Math.random() * HD_TOURIST_DESTINATIONS.length);
    return HD_TOURIST_DESTINATIONS[randomIndex];
  });

  useEffect(() => {
    if (backgroundImageUrl) {
      setCurrentHero({ location: 'World Explorer', url: backgroundImageUrl });
    }
  }, [backgroundImageUrl]);

  return (
    <div className={`relative w-full h-72 sm:h-84 md:h-96 overflow-hidden rounded-3xl shadow-lg group ${className}`}>
      {/* HD Background Image */}
      <ImageWithFallback
        src={currentHero.url}
        alt={currentHero.location}
        containerClassName="absolute inset-0 w-full h-full"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Cinematic Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

      {/* Hero Content */}
      <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 md:p-12 z-10">
        {/* Top Location Badge */}
        <div className="flex items-center gap-1.5 self-start bg-black/40 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/10 shadow-sm">
          <MapPinIcon size={14} weight="fill" className="text-primary" />
          <span>{currentHero.location}</span>
        </div>

        {/* Bottom Headline & Subtitle */}
        <div className="max-w-xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight mb-2 drop-shadow-md font-['Outfit']">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed drop-shadow">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
