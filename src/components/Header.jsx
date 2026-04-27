import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Header.css';

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();
    const { cartCount, toggleCart } = useCart();
    const [searchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

    const isActive = (path) => location.pathname === path ? 'active' : '';

    // Sync search bar with URL when navigating back/forward
    useEffect(() => {
        setSearchQuery(searchParams.get('search') || '');
    }, [searchParams]);

    // Debounced search trigger
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.trim()) {
                if (location.pathname !== '/catalog' || searchParams.get('search') !== searchQuery) {
                    navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
                }
            } else if (searchQuery === '' && searchParams.has('search')) {
                // Clear search if empty
                navigate('/catalog');
            }
        }, 300); // Reduced delay for faster local feedback

        return () => clearTimeout(timer);
    }, [searchQuery, navigate, location.pathname, searchParams]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    return (
        <header className="header">
            <div className="container header-container">
                <Link to="/" className="logo">LUXE COMMERCE</Link>

                <form onSubmit={handleSearch} className="search-bar">
                    <input
                        type="text"
                        placeholder="✨ AI Smart Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </form>

                <nav>
                    <ul className="nav-links">
                        <li><Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link></li>
                        <li><Link to="/catalog" className={`nav-link ${isActive('/catalog')}`}>Catalog</Link></li>
                        <li><Link to="/admin" className={`nav-link ${isActive('/admin')}`}>Publish</Link></li>
                    </ul>
                </nav>
                <div className="cart-icon" onClick={toggleCart} style={{ cursor: 'pointer' }}>
                    🛒
                    {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                </div>
            </div>
        </header>
    );
}
