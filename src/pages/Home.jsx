import React, { useEffect, useState } from 'react';
import HeroSection from '../components/Discovery/HeroSection';
import ContentRow from '../components/Discovery/ContentRow';
import AIRecommendationRow from '../components/Discovery/AIRecommendationRow';
import { contentService } from '../services/contentService'; // Real Service

const Home = () => {
    const [trending, setTrending] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadHomeData = async () => {
            setLoading(true);
            try {
                // Fetch Trending
                const trendingItems = await contentService.getTrending();
                setTrending(trendingItems[0]); // Pick top item for Hero

                // Fetch Rows
                const cats = await contentService.getCategories();
                // Ensure Top Rated is present
                setCategories(cats);
            } catch (e) {
                console.error("Failed to load home data", e);
            } finally {
                setLoading(false);
            }
        };
        loadHomeData();
    }, []);

    if (loading) {
        return (
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div style={{ paddingBottom: '5rem' }}>
            {trending && <HeroSection content={trending} />}

            <div style={{ marginTop: '-6rem', position: 'relative', zIndex: 10 }}>
                {/* AI Recommendations (Only renders if logged in) */}
                <AIRecommendationRow />

                {categories.map((cat, index) => (
                    <ContentRow key={index} title={cat.title} items={cat.items} />
                ))}
            </div>
        </div>
    );
};

export default Home;
