// src/pages/HomePage.tsx
import React, { useState, useEffect } from 'react';
import { getTopArtists, getTopTracks, Artist, Track } from '../api/lastFm';
import ArtistCard from '../components/ArtistCard';
import TrackRow from '../components/TrackRow';

const HomePage: React.FC = () => {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCharts = async () => {
      try {
        setLoading(true);
        const [topArtists, topTracks] = await Promise.all([
          getTopArtists(8),
          getTopTracks(18),
        ]);
        setArtists(topArtists);
        setTracks(topTracks);
      } catch (err: any) {
        setError(`Ошибка загрузки: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadCharts();
  }, []);

  return (
    <div className="main container">
      {error && <div className="error-message">{error}</div>}

      <section className="artist-chart">
        <h2 className="section-title artist-chart__title">Hot right now</h2>
        <div className="artist-chart__list">
          {loading ? (
            <p>Загрузка...</p>
          ) : (
            artists.map(artist => (
              <ArtistCard key={artist.url || artist.name} artist={artist} />
            ))
          )}
        </div>
      </section>

      <section className="track-chart">
        <h2 className="section-title track-chart__title">Popular tracks</h2>
        <div className="track-chart__list">
          {loading ? (
            <p>Загрузка...</p>
          ) : (
            tracks.map(track => (
              <TrackRow key={track.url || track.name} item={track} type="track" />
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;