// src/api/lastFm.ts

const API_KEY = '43b7ffccd182a445cccf1659805881cd';
const BASE_URL = 'https://ws.audioscrobbler.com/2.0/';

export interface LastFmImage {
  '#text': string;
  size: 'small' | 'medium' | 'large' | 'extralarge';
}

export interface Artist {
  name: string;
  mbid: string;
  url: string;
  listeners: string;
  image: LastFmImage[];
}

export interface Track {
  name: string;
  url: string;
  playcount: string;
  artist: string | { name: string; url: string; mbid?: string };
  image?: LastFmImage[];
}

export interface Album {
  name: string;
  artist: string;
  url: string;
  image: LastFmImage[];
}

/**
 * Возвращает URL изображения максимального размера или fallback на placehold.co
 */
export function getLargestImageUrl(imageArray: LastFmImage[] | undefined): string {
  if (!imageArray || imageArray.length === 0) {
    return 'https://placehold.co/150/cccccc/969696?text=No+Image';
  }

  const largeImage =
    imageArray.find(img => img.size === 'extralarge') ||
    imageArray.find(img => img.size === 'large') ||
    imageArray.find(img => img.size === 'medium') ||
    imageArray[0];

  return largeImage?.['#text'] || 'https://placehold.co/150/cccccc/969696?text=No+Image';
}

/**
 * Универсальная функция для запросов к Last.fm API
 */
async function fetchLastFmApi(method: string, params: Record<string, string> = {}): Promise<any> {
  const urlParams = new URLSearchParams({
    method,
    api_key: API_KEY,
    format: 'json',
    ...params,
  });

  const url = `${BASE_URL}?${urlParams.toString()}`;

  const response = await fetch(url, {
    headers: {
      // Обязательно по требованиям Last.fm
      'User-Agent': 'lastfm_project/1.0 (+http://localhost:3000)',
    },
  });

  if (!response.ok) {
    throw new Error(`Сетевая ошибка: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(`Ошибка API (${data.error}): ${data.message}`);
  }

  return data;
}

/**
 * Получить топ исполнителей
 */
export async function getTopArtists(limit: number = 8): Promise<Artist[]> {
  const data = await fetchLastFmApi('chart.getTopArtists', { limit: String(limit) });
  return data.artists?.artist || [];
}

/**
 * Получить топ треков
 */
export async function getTopTracks(limit: number = 18): Promise<Track[]> {
  const data = await fetchLastFmApi('chart.getTopTracks', { limit: String(limit) });
  return data.tracks?.track || [];
}

/**
 * Поиск по Last.fm
 */
export async function searchLastFm(
  query: string,
  type: 'artist' | 'album' | 'track'
): Promise<any> {
  const methodMap = {
    artist: 'artist.search',
    album: 'album.search',
    track: 'track.search',
  };

  const searchKey = type === 'artist' ? 'artist' : type === 'track' ? 'track' : 'album';

  const data = await fetchLastFmApi(methodMap[type], {
    [searchKey]: query,
    limit: '50',
  });

  return data.results;
}

// Обязательно для isolatedModules
export {};