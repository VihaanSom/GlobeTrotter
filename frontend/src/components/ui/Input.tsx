import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, className = '', ...props }, ref) => {
    return (
      <div className="form-control w-full">
        {label && (
          <label className="label">
            <span className="label-text text-xs font-semibold uppercase tracking-wider text-base-content/60">
              {label}
            </span>
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-4 text-base-content/50">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={`input input-bordered rounded-xl w-full ${leftIcon ? 'pl-10' : ''} ${
              error ? 'input-error' : ''
            } ${className}`}
            {...props}
          />
        </div>
        {error && (
          <label className="label">
            <span className="label-text-alt text-error text-sm">{error}</span>
          </label>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
