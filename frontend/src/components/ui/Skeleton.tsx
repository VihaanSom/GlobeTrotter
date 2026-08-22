import React from 'react';

interface SkeletonProps {
  variant: 'text' | 'rect' | 'circle';
  width?: string;
  height?: string;
  className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({
  variant,
  width = 'w-full',
  height,
  className = '',
}) => {
  let shapeClass = '';
  
  if (variant === 'circle') {
    shapeClass = 'rounded-full shrink-0';
    // If width/height not provided for circle, give it a default square size
    if (width === 'w-full') width = 'w-12';
    if (!height) height = 'h-12';
  } else if (variant === 'rect') {
    shapeClass = 'rounded-xl';
    if (!height) height = 'h-32';
  } else if (variant === 'text') {
    shapeClass = 'rounded';
    if (!height) height = 'h-4';
  }

  return (
    <div className={`skeleton ${shapeClass} ${width} ${height} ${className}`}></div>
  );
};

export default Skeleton;
