import React, { createContext, useContext, useState, useEffect } from 'react';
import { products as initialProducts } from '../data/products';

const ProductContext = createContext();

export const useProducts = () => {
    const context = useContext(ProductContext);
    if (!context) {
        throw new Error('useProducts must be used within a ProductProvider');
    }
    return context;
};

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState(() => {
        const savedProducts = localStorage.getItem('ecommerce_products');
        return savedProducts ? JSON.parse(savedProducts) : initialProducts;
    });

    useEffect(() => {
        localStorage.setItem('ecommerce_products', JSON.stringify(products));
    }, [products]);

    const addProduct = (newProduct) => {
        setProducts(prevProducts => {
            // Generate a new ID based on the highest existing ID + 1
            const maxId = prevProducts.reduce((max, p) => (p.id > max ? p.id : max), 0);
            return [...prevProducts, { ...newProduct, id: maxId + 1 }];
        });
    };

    return (
        <ProductContext.Provider value={{ products, addProduct }}>
            {children}
        </ProductContext.Provider>
    );
};
