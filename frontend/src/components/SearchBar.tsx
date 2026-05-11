import { SearchIcon } from "./Icon";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  style?: React.CSSProperties;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "SEARCH",
  autoFocus,
  style,
}: SearchBarProps) {
  return (
    <div className="search-bar" style={style}>
      <SearchIcon className="search-icon" />
      <input
        className="search-input"
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
      />
    </div>
  );
}
