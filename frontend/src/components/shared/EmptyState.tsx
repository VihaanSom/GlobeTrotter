import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 min-h-[300px] ${className}`}>
      {icon && <div className="mb-4 text-base-content/20">{icon}</div>}
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-base-content/60 max-w-md mb-6">{description}</p>
      {action && (
        <button onClick={action.onClick} className="btn btn-primary rounded-full">
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
