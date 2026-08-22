import React from 'react';

interface FilterToolbarProps {
  onGroupBy?: () => void;
  onFilter?: () => void;
  onSortBy?: () => void;
  showGroupBy?: boolean;
  showFilter?: boolean;
  showSortBy?: boolean;
  className?: string;
}

const FilterToolbar: React.FC<FilterToolbarProps> = ({
  onGroupBy,
  onFilter,
  onSortBy,
  showGroupBy = true,
  showFilter = true,
  showSortBy = true,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showGroupBy && (
        <button onClick={onGroupBy} className="btn btn-outline btn-sm rounded-full font-medium">
          Group by
        </button>
      )}
      {showFilter && (
        <button onClick={onFilter} className="btn btn-outline btn-sm rounded-full font-medium">
          Filter
        </button>
      )}
      {showSortBy && (
        <button onClick={onSortBy} className="btn btn-outline btn-sm rounded-full font-medium">
          Sort by
        </button>
      )}
    </div>
  );
};

export default FilterToolbar;
