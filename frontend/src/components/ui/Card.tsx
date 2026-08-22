import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  hover = false,
}) => {
  const paddingMap = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={`card bg-base-100 shadow-sm border border-base-200 rounded-3xl overflow-hidden ${
        hover ? 'hover:shadow-md transition-shadow' : ''
      } ${paddingMap[padding]} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
