import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', ...props }, ref) => {
    return (
      <div className="form-control w-full">
        {label && (
          <label className="label pb-1.5">
            <span className="label-text text-xs font-semibold uppercase tracking-wider text-base-content/60">
              {label}
            </span>
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-base-content/50 flex items-center pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={`input input-bordered rounded-xl w-full transition-colors duration-150 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${
              leftIcon ? 'pl-10' : ''
            } ${rightIcon ? 'pr-10' : ''} ${error ? 'input-error' : ''} ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3.5 text-base-content/50 flex items-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <label className="label pt-1">
            <span className="label-text-alt text-error text-xs">{error}</span>
          </label>
        )}
        {!error && helperText && (
          <label className="label pt-1">
            <span className="label-text-alt text-base-content/50 text-xs">{helperText}</span>
          </label>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
