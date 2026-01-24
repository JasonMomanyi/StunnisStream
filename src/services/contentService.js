// Service to handle content discovery with REAL TMDB Data
// uses api.themoviedb.org for global database access

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = '4e44d9029b1270a757cddc766a1bcb63'; // Demo Key
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

// Fallback Mock Data (in case API quota exceeded or key invalid)
const MOCK_FALLBACK = [
    {
        id: '693134', title: "Dune: Part Two", poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', backdrop: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg', rating: 8.3, year: 2024, type: 'movie',
        description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family."
    },
    {
        id: '108545', title: "Fallout", poster: 'https://image.tmdb.org/t/p/w500/8cO88437d057h00522qLhXfBBfK.jpg', backdrop: 'https://image.tmdb.org/t/p/original/s9hW14f8280fM5g7wO2UeK4JvY.jpg', rating: 8.4, year: 2024, type: 'series',
        description: "The story of haves and have-nots in a world in which there’s almost nothing left to have."
    }
];

// Helper to transform TMDB data to our app's internal format
const transformMedia = (item) => {
    if (!item) return null;
    return {
        id: item.id.toString(),
        title: item.title || item.name, // TMDB uses 'name' for TV, 'title' for Movie
        original_title: item.original_title || item.original_name,
        description: item.overview,
        poster: item.poster_path ? `${IMAGE_BASE}${item.poster_path}` : null,
        backdrop: item.backdrop_path ? `${BACKDROP_BASE}${item.backdrop_path}` : null,
        rating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A',
        year: (item.release_date || item.first_air_date || '').split('-')[0],
        type: item.media_type || (item.title ? 'movie' : 'series'), // Infer if missing
        genres: item.genre_ids, // We'd need to map IDs to names, but for now passing IDs
        language: item.original_language
    };
};

export const contentService = {
    // Discovery: Trending
    getTrending: async () => {
        try {
            const res = await fetch(`${TMDB_BASE_URL}/trending/all/week?api_key=${API_KEY}`);
            if (!res.ok) throw new Error("API Limit");
            const data = await res.json();
            return data.results.map(transformMedia);
        } catch (error) {
            console.warn("ContentService: API failed, using fallback.", error);
            return MOCK_FALLBACK;
        }
    },

    // Discovery: Categories (Movies/Series/Top)
    getCategories: async () => {
        try {
            // Concurrent fetches for speed
            const [popularMovies, popularTV, topRated] = await Promise.all([
                fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${API_KEY}`).then(r => r.json()),
                fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${API_KEY}`).then(r => r.json()),
                fetch(`${TMDB_BASE_URL}/movie/top_rated?api_key=${API_KEY}`).then(r => r.json())
            ]);

            return [
                { title: "Popular Movies", items: popularMovies.results ? popularMovies.results.map(i => ({ ...transformMedia(i), type: 'movie' })) : MOCK_FALLBACK },
                { title: "Hit Series", items: popularTV.results ? popularTV.results.map(i => ({ ...transformMedia(i), type: 'series' })) : MOCK_FALLBACK },
                { title: "Top Rated Movies", items: topRated.results ? topRated.results.map(i => ({ ...transformMedia(i), type: 'movie' })) : MOCK_FALLBACK }
            ];
        } catch (error) {
            console.warn("ContentService: Categories failed, using fallback.", error);
            return [
                { title: "Trending (Offline Mode)", items: MOCK_FALLBACK }
            ];
        }
    },

    // Universal Search (Movies & TV)
    searchContent: async (query) => {
        if (!query) return [];
        try {
            console.log(`[ContentService] Searching for: ${query}`);
            const res = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`);
            const data = await res.json();

            // Filter only movie and tv (ignore 'person')
            const filtered = data.results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
            return filtered.map(transformMedia);
        } catch (error) {
            console.error("ContentService: Search failed", error);
            return [];
        }
    },

    // Infinite Scroll / Load More (Generic pages)
    getContentByPage: async (type, page) => {
        try {
            const endpoint = type === 'movie' ? 'movie/popular' : 'tv/popular';
            const res = await fetch(`${TMDB_BASE_URL}/${endpoint}?api_key=${API_KEY}&page=${page}`);
            const data = await res.json();
            return data.results.map(i => ({ ...transformMedia(i), type: type || 'movie' }));
        } catch (error) {
            return [];
        }
    },

    // Detailed Metadata for Watch Page
    getDetails: async (id, type) => {
        try {
            // Smart Type Detection
            let targetType = (type === 'series') ? 'tv' : (type || 'movie');
            let res = await fetch(`${TMDB_BASE_URL}/${targetType}/${id}?api_key=${API_KEY}&append_to_response=credits,similar`);

            // If failed and no type specified, try the other type (assuming ID might be TV)
            if (!res.ok && !type) {
                targetType = 'tv';
                res = await fetch(`${TMDB_BASE_URL}/${targetType}/${id}?api_key=${API_KEY}&append_to_response=credits,similar`);
            }

            if (!res.ok) throw new Error("Content not found");

            const data = await res.json();
            const transformed = transformMedia(data);

            // Add specific details
            transformed.type = targetType;
            transformed.genres = data.genres ? data.genres.map(g => g.name) : [];

            // Format Seasons for TV
            if (targetType === 'tv' || targetType === 'series') {
                transformed.seasons = data.seasons
                    ? data.seasons
                        .filter(s => s.season_number > 0) // Skip specials
                        .map(s => ({
                            id: s.id,
                            number: s.season_number,
                            title: s.name, // "Season 1"
                            episode_count: s.episode_count,
                            poster: s.poster_path ? `${IMAGE_BASE}${s.poster_path}` : null,
                            // We don't fetch episodes here to save bandwidth, we do it on demand
                            episodes: []
                        }))
                    : [];
            } else {
                transformed.seasons = null;
            }

            return transformed;
        } catch (error) {
            console.error("ContentService: GetDetails failed", error);
            return null;
        }
    },

    // New: Fetch Episodes for a specific Season
    getSeasonDetails: async (seriesId, seasonNumber) => {
        try {
            const res = await fetch(`${TMDB_BASE_URL}/tv/${seriesId}/season/${seasonNumber}?api_key=${API_KEY}`);
            if (!res.ok) return [];

            const data = await res.json();
            return data.episodes.map(e => ({
                id: e.id,
                number: e.episode_number,
                title: e.name,
                description: e.overview,
                thumbnail: e.still_path ? `${IMAGE_BASE}${e.still_path}` : null,
                air_date: e.air_date
            }));
        } catch (error) {
            console.error(`ContentService: Failed to fetch Season ${seasonNumber}`, error);
            return [];
        }
    }
};
