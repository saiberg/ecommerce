import React from 'react';
import { Link } from 'react-router-dom';

import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import './Home.css';

export default function Home() {
    const { products } = useProducts();
    const featuredProducts = products.filter(p => p.featured);

    return (
        <div className="home-page fade-in">
            <section className="hero">
                <div className="hero-content container">
                    <h1 className="hero-title">Elevate Your Lifestyle</h1>
                    <p className="hero-subtitle">Discover our curated collection of premium goods.</p>
                    <Link to="/catalog" className="hero-btn">Shop Now</Link>
                </div>
            </section>

            <section className="container section">
                <h2 className="section-title">Featured Collection</h2>
                <div className="product-grid">
                    {featuredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>
        </div>
    );
}
