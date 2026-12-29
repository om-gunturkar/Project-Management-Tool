import { Search, X } from 'lucide-react'

const SearchBox = ({ value, onChange, className = '' }) => (
  <div className={`relative ${className}`}>
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search tasks"
      aria-label="Search tasks"
      className="w-full h-10 pl-9 pr-10 bg-field text-ink text-sm border border-field-border rounded-lg placeholder-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-0 top-0 h-10 w-10 grid place-items-center text-muted hover:text-accent rounded-lg"
      >
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
)

export default SearchBox
