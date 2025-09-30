// src/components/ArtistCard.tsx
import React from 'react';
import { Artist, getLargestImageUrl } from '../api/lastFm';

interface ArtistCardProps {
  artist: Artist;
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist }) => {
  const listeners = artist.listeners
    ? parseInt(artist.listeners).toLocaleString()
    : '0';

  return (
    <article className="artist-card">
      <div className="artist-card__image-wrapper">
        <img
          src={getLargestImageUrl(artist.image)}
          alt={artist.name}
          className="artist-card__image"
        />
      </div>
      <h3 className="artist-card__name">
        <a href={artist.url} target="_blank" rel="noopener noreferrer">
          {artist.name}
        </a>
      </h3>
      <p className="artist-card__tags">Listeners: {listeners}</p>
    </article>
  );
};

export default ArtistCard;