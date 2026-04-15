import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import chapters from '../data/chapters.json';
import '../styles/search.css';

const fuse = new Fuse(chapters, {
  keys: ['title', 'searchText'],
  threshold: 0.3,
  includeMatches: true,
  minMatchCharLength: 3,
});

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    if (query.length >= 2) {
      const found = fuse.search(query).slice(0, 8);
      setResults(found);
      setIsOpen(found.length > 0);
      setSelectedIndex(-1);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query]);

  const goToResult = (item) => {
    const path = item.id === 'cover' ? '/' : `/chapter/${item.id}`;
    navigate(path);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      goToResult(results[selectedIndex].item);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const getSnippet = (result) => {
    const text = result.item.searchText;
    const q = query.toLowerCase();
    const idx = text.toLowerCase().indexOf(q);
    if (idx === -1) return text.slice(0, 100) + '...';
    const start = Math.max(0, idx - 40);
    const end = Math.min(text.length, idx + query.length + 60);
    let snippet = '';
    if (start > 0) snippet += '...';
    snippet += text.slice(start, end);
    if (end < text.length) snippet += '...';
    return snippet;
  };

  return (
    <div className="search-container" role="search">
      <label htmlFor="search-input" className="sr-only">
        Search the lab manual
      </label>
      <input
        ref={inputRef}
        id="search-input"
        type="text"
        role="searchbox"
        placeholder="Search chapters..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => results.length > 0 && setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        aria-expanded={isOpen}
        aria-controls="search-results"
        aria-autocomplete="list"
        aria-activedescendant={selectedIndex >= 0 ? `search-result-${selectedIndex}` : undefined}
        className="search-input"
      />
      {isOpen && (
        <ul
          id="search-results"
          ref={resultsRef}
          className="search-results"
          role="listbox"
          aria-label="Search results"
        >
          {results.map((result, i) => (
            <li
              key={result.item.id}
              id={`search-result-${i}`}
              role="option"
              aria-selected={i === selectedIndex}
              className={`search-result ${i === selectedIndex ? 'search-result--selected' : ''}`}
              onMouseDown={() => goToResult(result.item)}
            >
              <div className="search-result-title">{result.item.title}</div>
              <div className="search-result-snippet">{getSnippet(result)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
