import React from 'react';
import { UserIcon, CameraIcon } from '@phosphor-icons/react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface AvatarProps {
  src?: string | null;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showUploadOverlay?: boolean;
  onUpload?: () => void;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  size = 'md',
  showUploadOverlay = false,
  onUpload,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const iconSizeMap = {
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
  };

  return (
    <div 
      className={`relative inline-block rounded-full ${showUploadOverlay ? 'cursor-pointer group' : ''} ${className}`}
      onClick={showUploadOverlay ? onUpload : undefined}
      role={showUploadOverlay ? 'button' : undefined}
      tabIndex={showUploadOverlay ? 0 : undefined}
      onKeyDown={showUploadOverlay ? (e) => (e.key === 'Enter' || e.key === ' ') && onUpload?.() : undefined}
    >
      <div className={`avatar placeholder ${sizeMap[size]}`}>
        <div className="bg-neutral text-neutral-content rounded-full w-full h-full border-2 border-base-100 flex items-center justify-center overflow-hidden shadow-sm transition-transform group-hover:scale-[1.02]">
          {src ? (
            <ImageWithFallback src={src} alt={alt} className="w-full h-full object-cover" />
          ) : (
            <UserIcon weight="duotone" size={iconSizeMap[size]} />
          )}
        </div>
      </div>
      {showUploadOverlay && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUpload?.();
          }}
          aria-label="Upload profile picture"
          className="absolute bottom-0 right-0 p-2 bg-primary text-primary-content rounded-full border-2 border-base-100 hover:bg-primary-focus cursor-pointer shadow-md transition-all group-hover:scale-110"
        >
          <CameraIcon weight="bold" size={16} />
        </button>
      )}
    </div>
  );
};

export default Avatar;
