import React, { useState, useEffect } from 'react';
import HeroSection from '../components/Discovery/HeroSection';
import InfiniteGrid from '../components/Discovery/InfiniteGrid';
import { contentService } from '../services/contentService';

const Series = () => {
    const [heroContent, setHeroContent] = useState(null);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const init = async () => {
            const trending = await contentService.getTrending();
            const seriesHero = trending.find(item => item.type === 'series') || trending[0];
            setHeroContent(seriesHero);
            loadMore();
        };
        init();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadMore = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const newItems = await contentService.getContentByPage('series', page);
            if (newItems.length === 0) setHasMore(false);
            else {
                setItems(prev => [...prev, ...newItems]);
                setPage(prev => prev + 1);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (!heroContent) return <div style={{ height: '100vh', background: '#000' }}></div>;

    return (
        <div style={{ paddingBottom: '0rem' }}>
            <HeroSection content={heroContent} />
            <div style={{ marginTop: '-4rem', position: 'relative', zIndex: 10 }}>
                <InfiniteGrid
                    items={items}
                    onLoadMore={loadMore}
                    hasMore={hasMore}
                    loading={loading}
                />
            </div>
        </div>
    );
};

export default Series;
