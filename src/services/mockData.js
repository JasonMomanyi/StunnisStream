export const MOCK_TRENDING = [
    {
        id: 1,
        title: "Cyberpunk: Edgerunners",
        backdrop: "https://image.tmdb.org/t/p/original/23v3l5i0I0g4VwN2iLXVQoAw5eU.jpg", // Example valid URL structure
        description: "In a dystopia riddled with corruption and cybernetic implants, a talented but reckless street kid strives to become a mercenary outlaw — an edgerunner.",
        rating: 9.8,
        year: 2022,
        genre: "Sci-Fi, Anime",
        type: "series"
    },
    {
        id: 2,
        title: "Dune: Part Two",
        backdrop: "https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
        description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
        rating: 8.9,
        year: 2024,
        genre: "Sci-Fi, Adventure",
        type: "movie"
    },
    {
        id: 3,
        title: "The Batman",
        backdrop: "https://image.tmdb.org/t/p/original/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg",
        description: "In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.",
        rating: 8.5,
        year: 2022,
        genre: "Action, Crime",
        type: "movie"
    }
];

export const MOCK_CATEGORIES = [
    {
        title: "Popular Movies",
        items: [
            { id: 101, title: "Oppenheimer", poster: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg", rating: 9.0 },
            { id: 102, title: "Interstellar", poster: "https://image.tmdb.org/t/p/w500/gEU2QniL6E8ahDnMNatnZsUh8qU.jpg", rating: 8.7 },
            { id: 103, title: "Inception", poster: "https://image.tmdb.org/t/p/w500/9gk7admal4ZLvd9ZbfqFbyDSbnY.jpg", rating: 8.8 },
            { id: 104, title: "The Dark Knight", poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", rating: 9.0 },
            { id: 105, title: "Blade Runner 2049", poster: "https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg", rating: 8.5 },
            { id: 106, title: "Spider-Man: Across the Spider-Verse", poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg", rating: 9.1 },
        ]
    },
    {
        title: "Trending Series",
        items: [
            { id: 201, title: "Breaking Bad", poster: "https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg", rating: 9.5 },
            { id: 202, title: "Arcane", poster: "https://image.tmdb.org/t/p/w500/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg", rating: 9.7 },
            { id: 203, title: "The Last of Us", poster: "https://image.tmdb.org/t/p/w500/uKVV4ZKLCcIQtepwuZileKJtrX9.jpg", rating: 9.2 },
            { id: 204, title: "Stranger Things", poster: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg", rating: 8.7 },
            { id: 205, title: "Succession", poster: "https://image.tmdb.org/t/p/w500/7T5xXfQPucjYUfrmRXVd For4t1.jpg", rating: 8.8 },
        ]
    }
];
