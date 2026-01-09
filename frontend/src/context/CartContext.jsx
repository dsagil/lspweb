import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const API_URL = 'http://127.0.0.1:8000/api';

    const getHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
    };

    const fetchCart = async () => {
        if (!user) {
            setCart(null);
            setCartCount(0);
            return;
        }

        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/cart`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setCart(data);
                if (data.items) {
                    const count = data.items.reduce((acc, item) => acc + item.quantity, 0);
                    setCartCount(count);
                } else {
                    setCartCount(0);
                }
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [user]);

    const addToCart = async (productId, size, quantity) => {
        if (!user) {
            alert('Please login to add items to cart');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/cart`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    product_id: productId,
                    size,
                    quantity
                })
            });

            if (response.ok) {
                await fetchCart();
                return true;
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to add to cart');
                return false;
            }
        } catch (error) {
            console.error('Add to cart error:', error);
            return false;
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            const response = await fetch(`${API_URL}/cart/${itemId}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ quantity })
            });
            if (response.ok) {
                await fetchCart();
            }
        } catch (error) {
            console.error('Update quantity error:', error);
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            const response = await fetch(`${API_URL}/cart/${itemId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            if (response.ok) {
                await fetchCart();
            }
        } catch (error) {
            console.error('Remove from cart error:', error);
        }
    };

    return (
        <CartContext.Provider value={{ cart, cartCount, loading, addToCart, updateQuantity, removeFromCart, refreshCart: fetchCart }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
