import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  label?: string;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color = 'primary',
  label,
  className = '',
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex justify-between mb-1">
          <span className="text-xs font-semibold">{label}</span>
          <span className="text-xs font-medium">{Math.round((value / max) * 100)}%</span>
        </div>
      )}
      <progress
        className={`progress progress-${color} w-full`}
        value={value}
        max={max}
      ></progress>
    </div>
  );
};

export default ProgressBar;
