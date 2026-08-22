import React, { useState } from 'react';
import { StarIcon } from '@phosphor-icons/react';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 'sm',
  interactive = false,
  onChange,
  className = '',
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const currentRating = hoverRating !== null ? hoverRating : rating;
  const iconSize = size === 'sm' ? 16 : 24;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {[...Array(maxStars)].map((_, index) => {
        const starValue = index + 1;
        const isFilled = currentRating >= starValue;
        const isHalfFilled = !isFilled && currentRating >= starValue - 0.5;

        return (
          <div
            key={index}
            className={`${interactive ? 'cursor-pointer' : ''}`}
            onMouseEnter={() => interactive && setHoverRating(starValue)}
            onMouseLeave={() => interactive && setHoverRating(null)}
            onClick={() => interactive && onChange && onChange(starValue)}
          >
            <StarIcon
              weight={isFilled || isHalfFilled ? "fill" : "duotone"}
              size={iconSize}
              className={isFilled || isHalfFilled ? "text-warning" : "text-base-content/20"}
            />
          </div>
        );
      })}
    </div>
  );
};

export default StarRating;
