import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Loader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import './Orders.css';

const STATUS_LABELS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  READY: 'Ready for Pickup',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const STATUS_COLORS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  READY: 'ready',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

function Orders() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const api = useApi();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/orders');
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const data = await api.get('/api/orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="orders-page page">
        <div className="container">
          <Loader centered text="Loading orders..." />
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page page">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders</h1>
        </div>

        {error && <div className="error-message">{error}</div>}

        {orders.length === 0 ? (
          <div className="orders-empty">
            <div className="orders-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2>No orders yet</h2>
            <p>When you place orders, they&apos;ll appear here.</p>
            <Link to="/discover">
              <Button variant="primary">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card card">
                <div className="order-header">
                  <div className="order-info">
                    <span className="order-number">Order #{order.id.slice(-8).toUpperCase()}</span>
                    <span className="order-date">{formatDate(order.createdAt)}</span>
                  </div>
                  <span className={`order-status status-${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="order-seller">
                  <Link to={`/sellers/${order.seller?.id}`}>
                    {order.seller?.businessName || order.seller?.displayName}
                  </Link>
                </div>

                <div className="order-items">
                  {order.items?.map((item) => (
                    <div key={item.id} className="order-item">
                      <div className="order-item-image">
                        {item.product?.images?.[0] ? (
                          <img src={item.product.images[0]} alt={item.product.title} />
                        ) : (
                          <div className="order-item-placeholder">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="order-item-details">
                        <Link to={`/products/${item.product?.id}`} className="order-item-title">
                          {item.product?.title}
                        </Link>
                        <span className="order-item-qty">
                          Qty: {item.quantity} × ${item.priceAtTime?.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="order-total">
                    <span>Total:</span>
                    <span className="order-total-amount">${order.total?.toFixed(2)}</span>
                  </div>

                  {order.status === 'READY' && (
                    <div className="order-pickup">
                      <strong>Pickup:</strong> {order.pickupAddress}
                      {order.pickupInstructions && <p>{order.pickupInstructions}</p>}
                    </div>
                  )}

                  <Link to={`/orders/${order.id}`}>
                    <Button variant="outline" size="small">
                      View Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
