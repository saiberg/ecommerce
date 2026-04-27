import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import { useNavigate } from 'react-router-dom';
import './Admin.css';

function Admin() {
    const { addProduct, products } = useProducts();
    const navigate = useNavigate();
    const [isGenerating, setIsGenerating] = useState(false);
    const [insights, setInsights] = useState(null);
    const [loadingInsights, setLoadingInsights] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: '',
        description: '',
        image: '',
        featured: false
    });

    const handleMagicWrite = async () => {
        if (!formData.name || !formData.category) {
            alert('Please enter a Name and Category first!');
            return;
        }

        setIsGenerating(true);
        try {
            const response = await fetch('http://localhost:3000/api/ai/generate-description', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    category: formData.category,
                    price: formData.price || 0
                })
            });
            const data = await response.json();
            if (data.success) {
                setFormData(prev => ({ ...prev, description: data.description }));
            } else {
                alert('AI Error: ' + data.message);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to connect to AI Service');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateInsights = async () => {
        setLoadingInsights(true);
        try {
            const response = await fetch('http://localhost:3000/api/ai/insights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ products })
            });
            const data = await response.json();
            if (data.success) {
                setInsights(data.insights);
            } else {
                alert('AI Error: ' + data.message);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to fetch insights');
        } finally {
            setLoadingInsights(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.price || !formData.category) return;

        const newProduct = {
            ...formData,
            price: parseFloat(formData.price),
            image: formData.image || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800'
        };

        // 1. Add to Local Storage
        addProduct(newProduct);

        // 2. Send to Backend (Google Merchant Sync)
        try {
            const response = await fetch('http://localhost:3000/api/products/publish', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProduct),
            });

            const data = await response.json();
            if (data.googleSynced) {
                alert('Product Published & Synced to Google Merchant Center!');
            } else {
                alert(`Product Published Locally.\nServer Message: ${data.message}`);
            }
        } catch (error) {
            console.error('Failed to connect to backend:', error);
            alert('Product Published Locally only.\n(Backend server not reachable for Google Sync)');
        }

        navigate('/catalog');
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    return (
        <div className="admin-page section fade-in">
            <div className="container">
                <div className="admin-header">
                    <h1>Store Management</h1>
                    <button
                        className="btn-insights"
                        onClick={handleGenerateInsights}
                        disabled={loadingInsights}
                    >
                        {loadingInsights ? 'Analyzing...' : '✨ Analyze Store Insights'}
                    </button>
                </div>

                {insights && (
                    <div className="insights-panel fade-in">
                        <h2>📊 AI Business Analysis</h2>
                        <div className="insights-grid">
                            <div className="insight-card strengths">
                                <h3>Strengths</h3>
                                <ul>{insights.strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                            </div>
                            <div className="insight-card gaps">
                                <h3>Gaps & Opportunities</h3>
                                <ul>{insights.gaps?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                            </div>
                            <div className="insight-card strategy">
                                <h3>Strategic Advice</h3>
                                <p><strong>Pricing:</strong> {insights.pricing_advice}</p>
                                <p><strong>Marketing Idea:</strong> {insights.marketing_idea}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="admin-content-wrapper">
                    <h2>Publish New Product</h2>
                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="form-group">
                            <label htmlFor="name">Product Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="price">Price</label>
                                <input
                                    type="number"
                                    id="price"
                                    name="price"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="category">Category</label>
                                <select
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    <option value="Accessories">Accessories</option>
                                    <option value="Bags">Bags</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Home">Home</option>
                                    <option value="Clothing">Clothing</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <div className="label-with-action">
                                <label htmlFor="description">Description</label>
                                <button
                                    type="button"
                                    className="magic-write-btn"
                                    onClick={handleMagicWrite}
                                    disabled={isGenerating}
                                >
                                    {isGenerating ? 'Validating...' : '✨ Magic Write'}
                                </button>
                            </div>
                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="image">Image URL</label>
                            <input
                                type="url"
                                id="image"
                                name="image"
                                placeholder="https://..."
                                value={formData.image}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group checkbox-group">
                            <label>
                                <input
                                    type="checkbox"
                                    name="featured"
                                    checked={formData.featured}
                                    onChange={handleChange}
                                />
                                Featured Product
                            </label>
                        </div>

                        <button type="submit" className="submit-btn">
                            Publish Product
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Admin;
