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
    <div className={`flex items-center gap-2 bg-base-100 border border-base-200 rounded-full px-4 py-2 ${className}`}>
      <MagnifyingGlassIcon weight="duotone" size={20} className="text-base-content/50" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch && onSearch()}
        className="bg-transparent outline-none w-full text-sm placeholder:text-base-content/40"
      />
    </div>
  );
};

export default SearchBar;
