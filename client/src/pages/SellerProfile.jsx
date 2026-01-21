import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import StarRating from '../components/reviews/StarRating';
import ReviewCard from '../components/reviews/ReviewCard';
import { useApi } from '../hooks/useApi';
import './SellerProfile.css';

const INDUSTRY_DATA = {
  food: { icon: '🍞', label: 'Food & Baked Goods', color: '#D4A373' },
  candles: { icon: '🕯️', label: 'Candles', color: '#E9C46A' },
  bath_body: { icon: '🧼', label: 'Bath & Body', color: '#90BE6D' },
  textiles: { icon: '🧵', label: 'Textiles', color: '#577590' },
  woodworking: { icon: '🪵', label: 'Woodworking', color: '#8B5E3C' },
};

function SellerProfile() {
  const { id } = useParams();
  const { get } = useApi();

  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [selectedPortfolioItem, setSelectedPortfolioItem] = useState(null);

  useEffect(() => {
    const fetchSeller = async () => {
      try {
        const [sellerData, productsData, portfolioData, reviewsData] = await Promise.all([
          get(`/sellers/${id}`),
          get(`/sellers/${id}/products`),
          get(`/portfolio/seller/${id}`),
          get(`/sellers/${id}/reviews`),
        ]);

        setSeller(sellerData.seller);
        setProducts(productsData.products || []);
        setPortfolio(portfolioData.items || []);
        setReviews(reviewsData.reviews || []);
        setReviewStats(reviewsData.stats);
      } catch (error) {
        console.error('Failed to fetch seller:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeller();
  }, [id, get]);

  if (loading) {
    return (
      <div className="seller-profile page">
        <div className="profile-hero-skeleton">
          <div className="container">
            <div className="skeleton-header">
              <div className="skeleton skeleton-avatar"></div>
              <div className="skeleton-info">
                <div className="skeleton skeleton-name"></div>
                <div className="skeleton skeleton-location"></div>
                <div className="skeleton skeleton-stats"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="container">
          <div className="skeleton skeleton-tabs"></div>
          <div className="skeleton-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton skeleton-card"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="seller-profile page">
        <div className="container">
          <div className="error-state">
            <div className="error-icon">👤</div>
            <h2>Seller Not Found</h2>
            <p>This seller profile may have been removed or doesn't exist.</p>
            <Link to="/discover" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    businessName,
    displayName,
    bio,
    avatar,
    coverPhoto,
    city,
    state,
    industries,
    rating,
    reviewCount,
    completedOrders,
    createdAt,
    licenses,
  } = seller;

  const memberSince = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });

  return (
    <div className="seller-profile page">
      {/* Cover & Profile Hero */}
      <div className="profile-hero">
        <div className="profile-cover" style={{ backgroundImage: coverPhoto ? `url(${coverPhoto})` : undefined }}>
          <div className="cover-overlay"></div>
          <div className="cover-pattern"></div>
        </div>
        <div className="container">
          <div className="profile-header">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                {avatar ? (
                  <img src={avatar} alt={businessName} />
                ) : (
                  <span>{businessName?.[0] || 'S'}</span>
                )}
              </div>
              {rating > 0 && (
                <div className="avatar-badge">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M9 12l2 2 4-4"/>
                  </svg>
                </div>
              )}
            </div>

            <div className="profile-info">
              <div className="profile-name-row">
                <h1 className="profile-name">{businessName || displayName}</h1>
                {licenses && licenses.some(l => l.verified) && (
                  <span className="verified-seller-badge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M9 12l2 2 4-4"/>
                      <circle cx="12" cy="12" r="10"/>
                    </svg>
                    Verified Seller
                  </span>
                )}
              </div>

              <p className="profile-location">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                {city}, {state}
              </p>

              <div className="profile-stats">
                {rating > 0 && (
                  <div className="stat-card">
                    <div className="stat-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">{rating.toFixed(1)}</span>
                      <span className="stat-label">{reviewCount} reviews</span>
                    </div>
                  </div>
                )}
                {completedOrders > 0 && (
                  <div className="stat-card">
                    <div className="stat-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">{completedOrders}</span>
                      <span className="stat-label">orders</span>
                    </div>
                  </div>
                )}
                <div className="stat-card">
                  <div className="stat-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-value">Since</span>
                    <span className="stat-label">{memberSince}</span>
                  </div>
                </div>
              </div>

              {industries && industries.length > 0 && (
                <div className="profile-industries">
                  {industries.map((ind) => {
                    const data = INDUSTRY_DATA[ind] || { icon: '🏷️', label: ind };
                    return (
                      <Link
                        key={ind}
                        to={`/discover?industry=${ind}`}
                        className="industry-tag"
                        style={{ '--tag-color': data.color }}
                      >
                        <span className="tag-icon">{data.icon}</span>
                        <span className="tag-label">{data.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Contact Button */}
            <div className="profile-actions">
              <button className="btn btn-primary contact-seller-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
                Contact Seller
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Bio Section */}
        {bio && (
          <div className="profile-bio">
            <div className="bio-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div className="bio-content">
              <h3>About {businessName || displayName}</h3>
              <p>{bio}</p>
            </div>
          </div>
        )}

        {/* Verified Licenses */}
        {licenses && licenses.filter(l => l.verified).length > 0 && (
          <div className="profile-licenses">
            <h3 className="licenses-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Verified Credentials
            </h3>
            <div className="licenses-grid">
              {licenses.filter(l => l.verified).map((license, idx) => (
                <div key={idx} className="license-card">
                  <div className="license-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 12l2 2 4-4"/>
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                  </div>
                  <div className="license-info">
                    <span className="license-type">{license.type.replace('_', ' ')} License</span>
                    <span className="license-jurisdiction">{license.jurisdiction}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="profile-tabs">
          <div className="tabs-wrapper">
            <button
              className={`tab ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              Products
              <span className="tab-count">{products.length}</span>
            </button>
            <button
              className={`tab ${activeTab === 'portfolio' ? 'active' : ''}`}
              onClick={() => setActiveTab('portfolio')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <path d="M21 15l-5-5L5 21"/>
              </svg>
              Portfolio
              <span className="tab-count">{portfolio.length}</span>
            </button>
            <button
              className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              Reviews
              <span className="tab-count">{reviewCount}</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'products' && (
            <div className="products-tab">
              {products.length > 0 ? (
                <ProductGrid products={products} />
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🛍️</div>
                  <h3>No Products Yet</h3>
                  <p>This seller hasn't listed any products yet. Check back later!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'portfolio' && (
            <div className="portfolio-tab">
              {portfolio.length > 0 ? (
                <div className="portfolio-grid">
                  {portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="portfolio-item"
                      onClick={() => setSelectedPortfolioItem(item)}
                    >
                      <div className="portfolio-image">
                        {item.images?.[0] ? (
                          <img src={item.images[0]} alt={item.title} />
                        ) : (
                          <div className="portfolio-placeholder">
                            <span>📷</span>
                          </div>
                        )}
                        <div className="portfolio-overlay">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"/>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            <line x1="11" y1="8" x2="11" y2="14"/>
                            <line x1="8" y1="11" x2="14" y2="11"/>
                          </svg>
                        </div>
                      </div>
                      <div className="portfolio-info">
                        <h3>{item.title}</h3>
                        {item.description && <p>{item.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🖼️</div>
                  <h3>No Portfolio Items</h3>
                  <p>This seller hasn't added any portfolio pieces yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-tab">
              {reviewStats && reviewStats.totalReviews > 0 && (
                <div className="review-summary">
                  <div className="rating-overview">
                    <div className="rating-score">
                      <span className="big-rating">{reviewStats.averageRating.toFixed(1)}</span>
                      <span className="rating-max">/ 5</span>
                    </div>
                    <StarRating rating={reviewStats.averageRating} size="lg" />
                    <span className="total-reviews">{reviewStats.totalReviews} reviews</span>
                  </div>
                  <div className="rating-breakdown">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewStats.distribution[star] || 0;
                      const percentage = reviewStats.totalReviews > 0
                        ? (count / reviewStats.totalReviews) * 100
                        : 0;
                      return (
                        <div key={star} className="rating-bar">
                          <span className="star-label">
                            {star}
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                            </svg>
                          </span>
                          <div className="bar-track">
                            <div
                              className="bar-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="bar-count">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="reviews-list">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">⭐</div>
                    <h3>No Reviews Yet</h3>
                    <p>Be the first to leave a review for this seller!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Modal */}
      {selectedPortfolioItem && (
        <div className="portfolio-modal" onClick={() => setSelectedPortfolioItem(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedPortfolioItem(null)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div className="modal-image">
              {selectedPortfolioItem.images?.[0] ? (
                <img src={selectedPortfolioItem.images[0]} alt={selectedPortfolioItem.title} />
              ) : (
                <div className="modal-placeholder">📷</div>
              )}
            </div>
            <div className="modal-info">
              <h3>{selectedPortfolioItem.title}</h3>
              {selectedPortfolioItem.description && (
                <p>{selectedPortfolioItem.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerProfile;
