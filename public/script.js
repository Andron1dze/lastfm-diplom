/**
 * last.fm Diploma Project - Stage 2 (API Integration - Pure JavaScript)
 * * This file handles all communication with the last.fm API, processes responses,
 * handles errors, and dynamically renders data into the static HTML structure.
 * * API Key: 43b7ffccd182a445cccf1659805881cd
 */

const LASTFM_API_KEY = '43b7ffccd182a445cccf1659805881cd';
const LASTFM_BASE_URL = 'https://ws.audioscrobbler.com/2.0/';
const DEFAULT_LIMIT = 10; // Лимит для популярных треков/артистов
const SEARCH_LIMIT = 3;   // Лимит для поисковой выдачи

// --- Вспомогательные функции (Utility) ---

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Статус успешности запроса.
 * @property {Object|null} data - Полученные данные (если успех).
 * @property {string|null} error - Сообщение об ошибке (если неудача).
 */

/**
 * @description Выполняет универсальный запрос к Last.fm API.
 * @param {string} method - Метод API (например, 'chart.getTopArtists').
 * @param {Object} [params={}] - Дополнительные параметры запроса.
 * @returns {Promise<ApiResponse>} Объект с результатом запроса.
 */
async function fetchLastFmApi(method, params = {}) {
    const queryParams = new URLSearchParams({
        method: method,
        api_key: LASTFM_API_KEY,
        format: 'json',
        ...params
    });

    const url = `${LASTFM_BASE_URL}?${queryParams.toString()}`;

    try {
        const response = await fetch(url);
        
        // Обработка сетевых ошибок (например, 404, 500)
        if (!response.ok) {
            throw new Error(`Сетевая ошибка: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Обработка ошибок, возвращаемых самим API Last.fm (поле 'error')
        if (data.error) {
            throw new Error(`API ошибка (${data.error}): ${data.message}`);
        }

        return { success: true, data: data, error: null };

    } catch (error) {
        console.error(`Ошибка при выполнении запроса API (${method}):`, error);
        return { success: false, data: null, error: error.message };
    }
}

/**
 * @description Создает и отображает сообщение об ошибке в указанном контейнере.
 * @param {HTMLElement} container - DOM-элемент, куда будет добавлено сообщение.
 * @param {string} message - Текст ошибки для пользователя.
 */
function displayError(container, message) {
    container.innerHTML = `<div class="error-message">
        <p>⚠️ Ошибка загрузки данных:</p>
        <p>${message}</p>
        <p>Пожалуйста, проверьте ваше интернет-соединение или попробуйте позже.</p>
    </div>`;
}

// --- Функции рендеринга (Rendering) ---

/**
 * @description Создает HTML-разметку для карточки исполнителя.
 * @param {Object} artist - Объект исполнителя из API.
 * @param {string} artist.name - Имя исполнителя.
 * @param {string} artist.url - Ссылка на страницу исполнителя.
 * @param {Array<Object>} artist.image - Массив изображений разного размера.
 * @returns {string} HTML-строка.
 */
function createArtistCardHtml(artist) {
    const imageUrl = artist.image.find(img => img.size === 'large' || img.size === '')?.['#text'] || 'https://via.placeholder.com/174';
    
    // В API last.fm для top artists нет тэгов, поэтому оставляем заглушку, 
    // чтобы не нарушать верстку этапа 1. В React это будет чище.
    const tags = 'tag · tag · tag'; 

    return `
        <article class="artist-card">
            <a href="${artist.url}" class="artist-card__link" target="_blank">
                <div class="artist-card__image-container">
                    <img src="${imageUrl}" alt="${artist.name}" class="artist-card__image">
                </div>
                <h3 class="artist-card__name">${artist.name}</h3>
                <p class="artist-card__info">${tags}</p>
            </a>
        </article>
    `;
}

/**
 * @description Создает HTML-разметку для элемента трека.
 * @param {Object} track - Объект трека из API.
 * @param {number} index - Позиция трека в списке (для нумерации).
 * @param {string} track.name - Название трека.
 * @param {string} track.url - Ссылка на трек.
 * @param {Object} track.artist - Объект исполнителя трека.
 * @param {string} track.artist.name - Имя исполнителя.
 * @param {Array<Object>} track.image - Массив изображений обложки.
 * @returns {string} HTML-строка.
 */
function createTrackItemHtml(track, index) {
    const coverUrl = track.image.find(img => img.size === 'medium' || img.size === '')?.['#text'] || 'https://via.placeholder.com/50';
    
    // Аналогично, tags недоступен в chart.getTopTracks, используем заглушку
    const tags = 'tag · tag · tag'; 

    return `
        <li class="track-item" style="counter-reset: track-counter ${index};">
            <button class="track-item__play-button" aria-label="Воспроизвести"></button>
            <img src="${coverUrl}" alt="Обложка трека" class="track-item__cover">
            <div class="track-item__details">
                <a href="${track.url}" class="track-item__name" target="_blank">${track.name}</a>
                <a href="${track.artist.url || '#'}" class="track-item__artist" target="_blank">${track.artist.name}</a>
                <p class="track-item__tags">${tags}</p>
            </div>
        </li>
    `;
}


// --- Функции загрузки данных (Data Fetching) ---

/**
 * @description Загружает и отображает список популярных исполнителей.
 */
async function loadTopArtists() {
    const container = document.querySelector('.artist-chart__list');
    if (!container) return;
    
    container.innerHTML = '<p>Загрузка популярных исполнителей...</p>';

    const response = await fetchLastFmApi('chart.getTopArtists', { limit: DEFAULT_LIMIT });

    if (response.success) {
        const artists = response.data.artists?.artist;
        if (artists && artists.length > 0) {
            container.innerHTML = artists.map(artist => createArtistCardHtml(artist)).join('');
        } else {
            container.innerHTML = '<p>Список популярных исполнителей не найден.</p>';
        }
    } else {
        displayError(container, response.error);
    }
}

/**
 * @description Загружает и отображает список популярных треков.
 */
async function loadTopTracks() {
    const container = document.querySelector('.track-chart__list');
    if (!container) return;

    container.innerHTML = '<p>Загрузка популярных треков...</p>';
    
    const response = await fetchLastFmApi('chart.getTopTracks', { limit: DEFAULT_LIMIT * 3 }); // Берем 30 треков для 3 колонок

    if (response.success) {
        const tracks = response.data.tracks?.track;
        if (tracks && tracks.length > 0) {
            // Разделяем треки на 3 колонки для верстки
            const cols = 3;
            const tracksPerCol = Math.ceil(tracks.length / cols);
            let html = '';

            for (let i = 0; i < cols; i++) {
                const start = i * tracksPerCol;
                const end = start + tracksPerCol;
                const columnTracks = tracks.slice(start, end);

                const colHtml = columnTracks.map((track, index) => 
                    // Индекс для нумерации должен быть глобальным
                    createTrackItemHtml(track, start + index + 1) 
                ).join('');

                // Используем тег <ol> из статической верстки
                html += `<ol class="track-chart__column" start="${start + 1}">${colHtml}</ol>`;
            }

            container.innerHTML = html;

        } else {
            container.innerHTML = '<p>Список популярных треков не найден.</p>';
        }
    } else {
        displayError(container, response.error);
    }
}

/**
 * @description Выполняет поиск исполнителей и треков и отображает результаты.
 * Примечание: Мы будем отображать результаты поиска в модальном окне/отдельном блоке
 * или перенаправлять на отдельную страницу (для простоты - перенаправляем на заглушку поиска).
 * На этом этапе просто логируем результат и показываем уведомление.
 * @param {string} query - Поисковый запрос.
 */
async function search(query) {
    if (!query) return;

    console.log(`Выполняется поиск по запросу: "${query}"`);
    
    // Имитация загрузки
    alert(`Выполняется поиск "${query}". Смотрите результаты в консоли.`);

    // 1. Поиск исполнителей
    const artistResponse = await fetchLastFmApi('artist.search', { artist: query, limit: SEARCH_LIMIT });
    
    if (artistResponse.success) {
        const artists = artistResponse.data.results?.artistmatches?.artist;
        console.log('Результаты поиска исполнителей:', artists);
        // В рамках текущей верстки нет отдельного блока для отображения результатов поиска.
        // На React этапе это будет реализовано через роутинг.
    } else {
        console.error('Ошибка поиска исполнителей:', artistResponse.error);
    }

    // 2. Поиск треков
    const trackResponse = await fetchLastFmApi('track.search', { track: query, limit: SEARCH_LIMIT });
    
    if (trackResponse.success) {
        const tracks = trackResponse.data.results?.trackmatches?.track;
        console.log('Результаты поиска треков:', tracks);
    } else {
        console.error('Ошибка поиска треков:', trackResponse.error);
    }
}


// --- Инициализация и обработчики событий (Initialization) ---

/**
 * @description Настраивает обработчики событий и запускает загрузку начальных данных.
 */
function initializeApiPage() {
    console.log('last.fm API Page Initialized. Loading data...');

    // 1. Загрузка основных чартов
    loadTopArtists();
    loadTopTracks();

    // 2. Настройка обработчика поиска (по кнопке или Enter)
    const searchButton = document.querySelector('.header__search-button');
    if (searchButton) {
        searchButton.addEventListener('click', () => {
            // В статичной верстке нет поля ввода, поэтому запрашиваем через prompt
            const query = prompt('Введите поисковый запрос (например, "Never Gonna Give Up"):');
            if (query) {
                search(query.trim());
            }
        });
    }

    // 3. Обработчик для кнопок воспроизведения (они будут динамически созданы)
    // Используем делегирование событий для динамически созданных элементов.
    document.querySelector('.main').addEventListener('click', (event) => {
        if (event.target.classList.contains('track-item__play-button')) {
             alert('Воспроизведение трека не реализовано в API, это заглушка.');
        }
    });
}

// Запускаем инициализацию при полной загрузке DOM
document.addEventListener('DOMContentLoaded', initializeApiPage);