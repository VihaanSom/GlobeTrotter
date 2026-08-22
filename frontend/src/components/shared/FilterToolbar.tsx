import React from 'react';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  options: FilterOption[];
  value: string;
  onChange: (val: string) => void;
  label?: string;
}

interface FilterToolbarProps {
  groupBy?: FilterConfig;
  filter?: FilterConfig;
  sortBy?: FilterConfig;
  className?: string;
}

const FilterToolbar: React.FC<FilterToolbarProps> = ({
  groupBy,
  filter,
  sortBy,
  className = '',
}) => {
  const renderSelect = (config?: FilterConfig, defaultLabel?: string) => {
    if (!config) return null;
    return (
      <select 
        className="select select-bordered select-sm rounded-full font-medium"
        value={config.value}
        onChange={(e) => config.onChange(e.target.value)}
      >
        {config.options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    );
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {renderSelect(groupBy, 'Group by')}
      {renderSelect(filter, 'Filter')}
      {renderSelect(sortBy, 'Sort by')}
    </div>
  );
};

export default FilterToolbar;
