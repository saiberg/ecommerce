import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import './ProductDetails.css';

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { products } = useProducts();

    const product = products.find(p => p.id === parseInt(id));

    if (!product) {
        return (
            <div className="container section text-center">
                <h2>Product not found</h2>
                <button onClick={() => navigate('/catalog')} className="btn-back">Back to Catalog</button>
            </div>
        );
    }

    return (
        <div className="container section fade-in">
            <button onClick={() => navigate(-1)} className="back-link">← Back</button>

            <div className="product-details-container">
                <div className="details-image-wrapper">
                    <img src={product.image} alt={product.name} className="details-image" />
                </div>

                <div className="details-info">
                    <span className="details-category">{product.category}</span>
                    <h1 className="details-title">{product.name}</h1>
                    <p className="details-price">${product.price.toFixed(2)}</p>

                    <div className="details-description">
                        <p>{product.description}</p>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
                    </div>

                    <div className="details-actions">
                        <button className="add-cart-btn-large" onClick={() => addToCart(product)}>
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
