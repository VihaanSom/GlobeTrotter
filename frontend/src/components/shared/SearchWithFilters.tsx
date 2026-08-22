import React from 'react';
import SearchBar from './SearchBar';
import FilterToolbar from './FilterToolbar';

interface SearchWithFiltersProps {
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onGroupBy?: () => void;
  onFilter?: () => void;
  onSortBy?: () => void;
  className?: string;
}

const SearchWithFilters: React.FC<SearchWithFiltersProps> = ({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  onGroupBy,
  onFilter,
  onSortBy,
  className = '',
}) => {
  return (
    <div className={`flex flex-col md:flex-row md:items-center gap-4 ${className}`}>
      <div className="flex-1">
        <SearchBar
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={onSearchChange}
        />
      </div>
      <FilterToolbar
        onGroupBy={onGroupBy}
        onFilter={onFilter}
        onSortBy={onSortBy}
        showGroupBy={!!onGroupBy}
        showFilter={!!onFilter}
        showSortBy={!!onSortBy}
      />
    </div>
  );
};

export default SearchWithFilters;
