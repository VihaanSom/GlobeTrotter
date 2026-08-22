import React from 'react';
import SearchBar from './SearchBar';
import FilterToolbar, { FilterConfig } from './FilterToolbar';

interface SearchWithFiltersProps {
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  groupBy?: FilterConfig;
  filter?: FilterConfig;
  sortBy?: FilterConfig;
  className?: string;
}

const SearchWithFilters: React.FC<SearchWithFiltersProps> = ({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  groupBy,
  filter,
  sortBy,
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
        groupBy={groupBy}
        filter={filter}
        sortBy={sortBy}
      />
    </div>
  );
};

export default SearchWithFilters;
