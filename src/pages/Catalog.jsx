import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import './Catalog.css';

export default function Catalog() {
    const { products } = useProducts();
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('search');

    const [activeCategory, setActiveCategory] = useState('All');
    const [searchResults, setSearchResults] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    const categories = ['All', ...new Set(products.map(p => p.category))];

    useEffect(() => {
        let isMounted = true;

        const performSearch = async () => {
            if (!searchQuery) {
                setSearchResults(null);
                return;
            }

            // 1. Instant local search (exact keyword match)
            const lowerQuery = searchQuery.toLowerCase();
            const localResults = products.filter(p => 
                p.name.toLowerCase().includes(lowerQuery) || 
                p.category.toLowerCase().includes(lowerQuery) ||
                (p.description && p.description.toLowerCase().includes(lowerQuery))
            );
            
            if (isMounted) {
                setSearchResults(localResults);
                setIsSearching(true);
            }

            // 2. Background AI Search (contextual match)
            try {
                const response = await fetch('http://localhost:3000/api/ai/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: searchQuery, products })
                });
                const data = await response.json();

                if (isMounted && data.success) {
                    const aiMatched = products.filter(p => data.matches.includes(p.id));
                    
                    // Combine results without duplicates
                    const combined = [...localResults];
                    aiMatched.forEach(aiProduct => {
                        if (!combined.find(p => p.id === aiProduct.id)) {
                            combined.push(aiProduct);
                        }
                    });
                    setSearchResults(combined);
                }
            } catch (error) {
                console.error("AI Search Failed", error);
            } finally {
                if (isMounted) setIsSearching(false);
            }
        };

        performSearch();

        return () => { isMounted = false; };
    }, [searchQuery, products]);

    // Determine what to display
    let displayedProducts;
    if (searchQuery) {
        displayedProducts = searchResults || [];
    } else {
        displayedProducts = activeCategory === 'All'
            ? products
            : products.filter(p => p.category === activeCategory);
    }

    return (
        <div className="container section fade-in">
            <h1 className="section-title">
                {searchQuery ? `Results for "${searchQuery}"` : 'Full Catalog'}
            </h1>

            {!searchQuery && (
                <div className="catalog-filters">
                    {categories.map(category => (
                        <button
                            key={category}
                            className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
                            onClick={() => setActiveCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            )}

            {isSearching && (
                <div className="loading-state" style={{ marginBottom: '1rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                    <p>✨ AI is analyzing context for more matches...</p>
                </div>
            )}

            <div className="product-grid">
                {displayedProducts.length > 0 ? (
                    displayedProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))
                ) : (
                    !isSearching && <p className="no-results">No products found.</p>
                )}
            </div>
        </div>
    );
}
