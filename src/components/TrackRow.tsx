// src/components/TrackRow.tsx
import React from 'react';
import { Track, Album, getLargestImageUrl } from '../api/lastFm';

type TrackItem = Track | Album;

interface TrackRowProps {
  item: TrackItem;
  type: 'track' | 'album';
}

const TrackRow: React.FC<TrackRowProps> = ({ item, type }) => {
  const imageUrl = getLargestImageUrl(item.image);
  const name = item.name || 'Unknown';

  let artistName: string;
  if (type === 'album') {
    artistName = (item as Album).artist || 'Unknown Artist';
  } else {
    const artist = (item as Track).artist;
    if (typeof artist === 'string') {
      artistName = artist;
    } else if (artist && typeof artist === 'object') {
      artistName = artist.name || 'Unknown Artist';
    } else {
      artistName = 'Unknown Artist';
    }
  }

  const playcount = (item as any).playcount
    ? `Playcount: ${parseInt((item as any).playcount).toLocaleString()}`
    : '';

  return (
    <article className="track-row">
      <div className="track-row__info">
        <span className="track-row__play">▶</span>
        <img src={imageUrl} alt={name} className="track-row__image" />
        <div className="track-row__details">
          <h4 className="track-row__name">
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              {name}
            </a>
          </h4>
          <p className="track-row__artist">{artistName}</p>
          <p className="track-row__tags">{playcount}</p>
        </div>
      </div>
      <span className="track-row__duration">...</span>
    </article>
  );
};

export default TrackRow;