import React from 'react';

interface BadgeProps {
  variant: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'ghost' | 'neutral';
  children: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  variant,
  children,
  size = 'md',
  className = '',
}) => {
  return (
    <span className={`badge badge-${variant} ${size === 'sm' ? 'badge-sm' : ''} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
