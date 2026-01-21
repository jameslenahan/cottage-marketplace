import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button, Input, Loader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import './OrderDetail.css';

const STATUS_LABELS = {
  PENDING: 'Pending Confirmation',
  CONFIRMED: 'Confirmed',
  READY: 'Ready for Pickup',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const STATUS_STEPS = ['PENDING', 'CONFIRMED', 'READY', 'COMPLETED'];

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const api = useApi();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/orders/' + id);
      return;
    }
    fetchOrder();
  }, [user, id]);

  const fetchOrder = async () => {
    try {
      const data = await api.get(`/api/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError('Order not found');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSendingMessage(true);
    try {
      await api.post(`/api/orders/${id}/messages`, { message: newMessage });
      setNewMessage('');
      fetchOrder();
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSendingMessage(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getCurrentStep = () => {
    if (order?.status === 'CANCELLED') return -1;
    return STATUS_STEPS.indexOf(order?.status);
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="order-detail-page page">
        <div className="container">
          <Loader centered text="Loading order..." />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-detail-page page">
        <div className="container">
          <div className="order-error">
            <h2>Order Not Found</h2>
            <p>This order doesn&apos;t exist or you don&apos;t have permission to view it.</p>
            <Link to="/orders">
              <Button variant="primary">Back to Orders</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStep = getCurrentStep();

  return (
    <div className="order-detail-page page">
      <div className="container">
        <Link to="/orders" className="back-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Orders
        </Link>

        <div className="order-detail-header">
          <div>
            <h1>Order #{order.id.slice(-8).toUpperCase()}</h1>
            <p className="order-date">Placed {formatDate(order.createdAt)}</p>
          </div>
          <span className={`order-status status-${order.status.toLowerCase()}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        {/* Status Progress */}
        {order.status !== 'CANCELLED' && (
          <div className="order-progress card">
            <div className="progress-steps">
              {STATUS_STEPS.map((step, index) => (
                <div
                  key={step}
                  className={`progress-step ${index <= currentStep ? 'active' : ''} ${index === currentStep ? 'current' : ''}`}
                >
                  <div className="step-indicator">
                    {index < currentStep ? (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span className="step-label">{STATUS_LABELS[step]}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="order-detail-content">
          {/* Order Items */}
          <div className="order-items-section card">
            <h2>Order Items</h2>

            <div className="order-items-list">
              {order.items?.map((item) => (
                <div key={item.id} className="order-detail-item">
                  <div className="item-image">
                    {item.product?.images?.[0] ? (
                      <img src={item.product.images[0]} alt={item.product.title} />
                    ) : (
                      <div className="item-placeholder">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="item-details">
                    <Link to={`/products/${item.product?.id}`} className="item-title">
                      {item.product?.title}
                    </Link>
                    <p className="item-seller">
                      by{' '}
                      <Link to={`/sellers/${order.seller?.id}`}>
                        {order.seller?.businessName || order.seller?.displayName}
                      </Link>
                    </p>
                  </div>
                  <div className="item-quantity">Qty: {item.quantity}</div>
                  <div className="item-price">${(item.priceAtTime * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>${order.subtotal?.toFixed(2)}</span>
              </div>
              <div className="total-row total-final">
                <span>Total</span>
                <span>${order.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Pickup Info */}
          {(order.status === 'READY' || order.status === 'COMPLETED') && order.pickupAddress && (
            <div className="order-pickup-section card">
              <h2>Pickup Information</h2>
              <div className="pickup-details">
                <div className="pickup-address">
                  <strong>Address:</strong>
                  <p>{order.pickupAddress}</p>
                </div>
                {order.pickupInstructions && (
                  <div className="pickup-instructions">
                    <strong>Instructions:</strong>
                    <p>{order.pickupInstructions}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="order-messages-section card">
            <h2>Messages</h2>

            <div className="messages-list">
              {order.messages?.length === 0 ? (
                <p className="no-messages">No messages yet. Send a message to the seller below.</p>
              ) : (
                order.messages?.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.senderId === user.id ? 'sent' : 'received'}`}
                  >
                    <div className="message-content">{message.content}</div>
                    <div className="message-meta">
                      <span className="message-sender">
                        {message.senderId === user.id ? 'You' : order.seller?.businessName}
                      </span>
                      <span className="message-time">{formatDate(message.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendMessage} className="message-form">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
              />
              <Button type="submit" variant="primary" loading={sendingMessage}>
                Send
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
