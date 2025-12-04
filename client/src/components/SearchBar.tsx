// client/src/components/SearchBar.tsx
import React, { useState } from 'react';

interface Props {
  onSearch: (q: string) => void;
  loading?: boolean;
}

const SearchBar: React.FC<Props> = ({ onSearch, loading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(input);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search city (e.g., Calgary, Paris, Tokyo)"
        value={input}
        onChange={e => setInput(e.target.value)}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
};

export default SearchBar;
