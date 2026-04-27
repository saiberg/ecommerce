import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Checkout.css';

export default function Checkout() {
    const { cart, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        address: '',
        card: ''
    });

    if (cart.length === 0) {
        return (
            <div className="container section text-center">
                <h2>Your cart is empty</h2>
                <button onClick={() => navigate('/catalog')} className="btn-back">Continue Shopping</button>
            </div>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Validate logic here
        alert('Order placed successfully! (Mock)');
        clearCart();
        navigate('/');
    };

    return (
        <div className="container section fade-in">
            <h1 className="section-title">Checkout</h1>

            <div className="checkout-container">
                <form className="checkout-form" onSubmit={handleSubmit}>
                    <h2>Shipping Information</h2>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" name="name" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" name="email" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Address</label>
                        <input type="text" name="address" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Card Number (Mock)</label>
                        <input type="text" name="card" placeholder="0000 0000 0000 0000" required onChange={handleChange} />
                    </div>
                    <button type="submit" className="place-order-btn">Place Order (${cartTotal.toFixed(2)})</button>
                </form>

                <div className="checkout-summary">
                    <h2>Order Summary</h2>
                    {cart.map(item => (
                        <div key={item.id} className="summary-item">
                            <span>{item.name} x {item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                    <div className="summary-total">
                        <span>Total</span>
                        <span>${cartTotal.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
