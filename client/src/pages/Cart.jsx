import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

// Simple local storage cart for MVP
const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem('cottage_cart') || '[]');
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem('cottage_cart', JSON.stringify(cart));
};

function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCartItems(getCart());
  }, []);

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeItem(productId);
      return;
    }

    const updated = cartItems.map((item) =>
      item.productId === productId ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updated);
    saveCart(updated);
  };

  const removeItem = (productId) => {
    const updated = cartItems.filter((item) => item.productId !== productId);
    setCartItems(updated);
    saveCart(updated);
  };

  const clearCart = () => {
    setCartItems([]);
    saveCart([]);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/cart');
      return;
    }
    // In a full implementation, this would create an order
    alert('Order functionality coming soon! For now, contact sellers directly.');
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page page">
        <div className="container">
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h1>Your Cart is Empty</h1>
            <p>Discover amazing local products from artisan makers in your area.</p>
            <Link to="/discover">
              <Button variant="primary">Browse Products</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Group items by seller
  const itemsBySeller = cartItems.reduce((acc, item) => {
    const sellerId = item.sellerId;
    if (!acc[sellerId]) {
      acc[sellerId] = {
        sellerName: item.sellerName,
        sellerId: item.sellerId,
        items: [],
      };
    }
    acc[sellerId].items.push(item);
    return acc;
  }, {});

  return (
    <div className="cart-page page">
      <div className="container">
        <div className="cart-header">
          <h1>Shopping Cart</h1>
          <button className="cart-clear-btn" onClick={clearCart}>
            Clear Cart
          </button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {Object.values(itemsBySeller).map((seller) => (
              <div key={seller.sellerId} className="cart-seller-group card">
                <div className="cart-seller-header">
                  <Link to={`/sellers/${seller.sellerId}`} className="cart-seller-name">
                    {seller.sellerName}
                  </Link>
                </div>

                <div className="cart-seller-items">
                  {seller.items.map((item) => (
                    <div key={item.productId} className="cart-item">
                      <div className="cart-item-image">
                        {item.image ? (
                          <img src={item.image} alt={item.title} />
                        ) : (
                          <div className="cart-item-placeholder">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                            </svg>
                          </div>
                        )}
                      </div>

                      <div className="cart-item-details">
                        <Link to={`/products/${item.productId}`} className="cart-item-title">
                          {item.title}
                        </Link>
                        <p className="cart-item-unit">
                          ${item.price.toFixed(2)} / {item.unit}
                        </p>
                      </div>

                      <div className="cart-item-quantity">
                        <button
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="quantity-value">{item.quantity}</span>
                        <button
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <div className="cart-item-total">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>

                      <button
                        className="cart-item-remove"
                        onClick={() => removeItem(item.productId)}
                        aria-label="Remove item"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary card">
            <h2>Order Summary</h2>

            <div className="cart-summary-rows">
              <div className="cart-summary-row">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Pickup</span>
                <span className="cart-free">Coordinate with seller</span>
              </div>
            </div>

            <div className="cart-summary-total">
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <Button variant="primary" fullWidth onClick={handleCheckout} loading={loading}>
              {user ? 'Proceed to Checkout' : 'Sign in to Checkout'}
            </Button>

            <p className="cart-note">
              Pickup details will be coordinated directly with each seller after placing your order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Export helper for adding items to cart from other components
export const addToCart = (product, seller, quantity = 1) => {
  const cart = getCart();
  const existingIndex = cart.findIndex((item) => item.productId === product.id);

  if (existingIndex >= 0) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      unit: product.unit,
      image: product.images?.[0],
      sellerId: seller.id,
      sellerName: seller.businessName || seller.displayName,
      quantity,
    });
  }

  saveCart(cart);
  return cart;
};

export default Cart;
