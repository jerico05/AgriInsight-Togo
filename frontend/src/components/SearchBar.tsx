import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { CATEGORY_LABELS, searchIndex, type SearchItem } from '../config/searchIndex';
import { useLayout } from '../context/LayoutContext';

export default function SearchBar() {
  const navigate = useNavigate();
  const { closeSidebar } = useLayout();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [results, setResults] = useState<SearchItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setResults(searchIndex(query));
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const goTo = (item: SearchItem) => {
    navigate(item.path);
    setQuery('');
    setOpen(false);
    closeSidebar();
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open && e.key === 'ArrowDown' && results.length > 0) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      goTo(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative max-w-lg flex-1">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" strokeWidth={2} />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Rechercher une région, une coopérative..."
        className="w-full rounded-full border border-gray-200 bg-[#f8f9fb] py-2 pl-9 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#7B3FE4] focus:bg-white focus:ring-1 focus:ring-[#7B3FE4]"
        aria-label="Rechercher"
        aria-expanded={showDropdown}
        aria-autocomplete="list"
        role="combobox"
      />

      {showDropdown && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
          role="listbox"
        >
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-500">Aucun résultat pour « {query} »</p>
          ) : (
            <ul className="max-h-72 overflow-y-auto scrollbar-modern py-1">
              {results.map((item, index) => (
                <li key={item.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => goTo(item)}
                    className={`flex w-full items-start gap-3 px-4 py-2.5 text-left transition ${
                      index === activeIndex ? 'bg-[#f5f0ff]' : 'hover:bg-gray-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        item.category === 'region' ? 'bg-indigo-50 text-indigo-600' : 'bg-purple-50 text-[#7B3FE4]'
                      }`}
                    >
                      {item.category === 'region' ? (
                        <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        <Search className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-800">{item.label}</span>
                      <span className="block truncate text-xs text-gray-500">{item.subtitle}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
