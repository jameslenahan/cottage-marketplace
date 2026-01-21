import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import './SellerDashboard.css';

function SellerDashboard() {
  const navigate = useNavigate();
  const { get } = useApi();
  const { isAuthenticated, isSeller } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/dashboard');
      return;
    }
    if (!isSeller) {
      navigate('/register?seller=true');
      return;
    }

    const fetchDashboard = async () => {
      try {
        const [dashData, productsData] = await Promise.all([
          get('/sellers/me/dashboard'),
          get('/sellers/me/products'),
        ]);
        setDashboard(dashData.dashboard);
        setProducts(productsData.products || []);
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAuthenticated, isSeller, navigate, get]);

  if (loading) {
    return (
      <div className="dashboard page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner spinner-lg" />
          </div>
        </div>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const pendingActions = dashboard?.pendingActions || {};
  const recentOrders = dashboard?.recentOrders || [];
  const recentReviews = dashboard?.recentReviews || [];

  return (
    <div className="dashboard page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Seller Dashboard</h1>
            <p>Manage your products and orders</p>
          </div>
          <Link to="/submit" className="btn btn-primary">
            + Add Product
          </Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.activeProducts || 0}</span>
            <span className="stat-label">Active Products</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.completedOrders || 0}</span>
            <span className="stat-label">Completed Orders</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">${(stats.totalRevenue || 0).toFixed(2)}</span>
            <span className="stat-label">Total Revenue</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.totalViews || 0}</span>
            <span className="stat-label">Product Views</span>
          </div>
        </div>

        {/* Pending Actions */}
        {(pendingActions.ordersToProcess > 0 || pendingActions.reviewsToRespond > 0) && (
          <div className="pending-actions">
            <h3>Pending Actions</h3>
            <div className="action-cards">
              {pendingActions.ordersToProcess > 0 && (
                <div className="action-card">
                  <span className="action-count">{pendingActions.ordersToProcess}</span>
                  <span className="action-text">orders to process</span>
                </div>
              )}
              {pendingActions.reviewsToRespond > 0 && (
                <div className="action-card">
                  <span className="action-count">{pendingActions.reviewsToRespond}</span>
                  <span className="action-text">reviews to respond</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="dashboard-grid">
          {/* Products */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Your Products</h2>
              <Link to="/submit" className="btn btn-outline btn-sm">
                Add New
              </Link>
            </div>

            {products.length > 0 ? (
              <div className="products-list">
                {products.slice(0, 5).map((product) => (
                  <div key={product.id} className="product-row">
                    <div className="product-thumb">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} />
                      ) : (
                        <div className="thumb-placeholder">{product.name[0]}</div>
                      )}
                    </div>
                    <div className="product-info">
                      <h4>{product.name}</h4>
                      <span className="product-price">${product.price.toFixed(2)}</span>
                    </div>
                    <span className={`status-badge ${product.status.toLowerCase()}`}>
                      {product.status}
                    </span>
                    <div className="product-stats">
                      <span>{product._count?.favorites || 0} saves</span>
                      <span>{product._count?.orderItems || 0} orders</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-section">
                <p>No products yet</p>
                <Link to="/submit" className="btn btn-primary">
                  Add Your First Product
                </Link>
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Orders</h2>
            </div>

            {recentOrders.length > 0 ? (
              <div className="orders-list">
                {recentOrders.map((order) => (
                  <div key={order.id} className="order-row">
                    <div className="order-info">
                      <h4>Order #{order.orderNumber?.slice(-8)}</h4>
                      <span className="order-buyer">{order.buyer?.displayName}</span>
                    </div>
                    <div className="order-details">
                      <span className="order-total">${order.total.toFixed(2)}</span>
                      <span className={`status-badge ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-section">
                <p>No orders yet</p>
              </div>
            )}
          </div>

          {/* Recent Reviews */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Reviews</h2>
            </div>

            {recentReviews.length > 0 ? (
              <div className="reviews-list">
                {recentReviews.map((review) => (
                  <div key={review.id} className="review-row">
                    <div className="review-rating">
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </div>
                    <div className="review-content">
                      <p>{review.body?.slice(0, 100)}{review.body?.length > 100 ? '...' : ''}</p>
                      <span className="review-author">
                        — {review.buyer?.displayName}
                        {review.product && ` on ${review.product.name}`}
                      </span>
                    </div>
                    {!review.sellerResponse && (
                      <Button variant="ghost" size="sm">
                        Respond
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-section">
                <p>No reviews yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SellerDashboard;
