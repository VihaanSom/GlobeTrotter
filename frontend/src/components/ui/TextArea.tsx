import React, { forwardRef } from 'react';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="form-control w-full">
        {label && (
          <label className="label">
            <span className="label-text text-xs font-semibold uppercase tracking-wider text-base-content/60">
              {label}
            </span>
          </label>
        )}
        <textarea
          ref={ref}
          className={`textarea textarea-bordered rounded-xl w-full ${
            error ? 'textarea-error' : ''
          } ${className}`}
          {...props}
        />
        {error && (
          <label className="label">
            <span className="label-text-alt text-error text-sm">{error}</span>
          </label>
        )}
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';
export default TextArea;
