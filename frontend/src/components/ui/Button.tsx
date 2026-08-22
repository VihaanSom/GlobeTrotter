import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent' | 'danger' | 'error';
  size?: 'sm' | 'md' | 'lg' | 'xs';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  ...props
}) => {
  let variantClass = 'btn-primary';
  if (variant === 'danger' || variant === 'error') {
    variantClass = 'btn-error text-white';
  } else if (variant !== 'primary') {
    variantClass = `btn-${variant}`;
  }

  const sizeClass = size !== 'md' ? `btn-${size}` : '';

  return (
    <button
      className={`btn ${variantClass} ${sizeClass} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <span className="loading loading-spinner loading-sm"></span>}
      {!isLoading && leftIcon && <span className="mr-1.5 flex items-center">{leftIcon}</span>}
      {children}
      {!isLoading && rightIcon && <span className="ml-1.5 flex items-center">{rightIcon}</span>}
    </button>
  );
};

export default Button;
