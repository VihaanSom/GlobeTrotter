import React from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';

interface SearchBarProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder,
  value,
  onChange,
  onSearch,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center gap-3 bg-base-100 border border-base-200 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 rounded-full px-5 py-3 shadow-sm transition-all ${className}`}
    >
      <MagnifyingGlassIcon weight="bold" size={20} className="text-primary shrink-0" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch && onSearch()}
        className="bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none w-full text-sm text-base-content placeholder:text-base-content/40"
      />
    </div>
  );
};

export default SearchBar;
