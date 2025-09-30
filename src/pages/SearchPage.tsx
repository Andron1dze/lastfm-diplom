// src/pages/SearchPage.tsx
import React, { useState, useCallback } from 'react';
import { searchLastFm, Artist, Track, Album } from '../api/lastFm';
import ArtistCard from '../components/ArtistCard';
import TrackRow from '../components/TrackRow';

type SearchType = 'artist' | 'album' | 'track';

const SearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<SearchType>('artist');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    setResults([]);

    try {
      const data = await searchLastFm(query, type);
      const matchesKey = `${type}matches`;
      const items = data[matchesKey]?.[type] || [];
      setResults(items);
    } catch (err: any) {
      setError(`Ошибка поиска: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [query, type]);

  const renderResults = () => {
    if (loading) return <p>Загрузка результатов...</p>;
    if (error) return <p style={{ color: 'red' }}>{error}</p>;
    if (searched && results.length === 0) return <p>Ничего не найдено по запросу "{query}".</p>;
    if (!searched) return <p>Введите запрос и нажмите "Искать".</p>;

    if (type === 'artist') {
      return (
        <div className="artist-chart__list">
          {results.map((artist: Artist) => (
            <ArtistCard key={artist.mbid || artist.name} artist={artist} />
          ))}
        </div>
      );
    }

    return (
      <div className="track-list">
        {results.map((item: Track | Album) => (
          <TrackRow
            key={item.url || item.name}
            item={item}
            type={type === 'track' ? 'track' : 'album'}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="main container">
      <section className="search-section">
        <h2 className="section-title">Поиск</h2>
        <div className="search-controls">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Артист, трек или альбом..."
            className="search-input"
          />
          <select
            value={type}
            onChange={e => setType(e.target.value as SearchType)}
            className="search-select"
          >
            <option value="artist">Артисты</option>
            <option value="track">Треки</option>
            <option value="album">Альбомы</option>
          </select>
          <button onClick={handleSearch} disabled={loading} className="search-button">
            Искать
          </button>
        </div>
        <div className="search-results">{renderResults()}</div>
      </section>
    </div>
  );
};

export default SearchPage;