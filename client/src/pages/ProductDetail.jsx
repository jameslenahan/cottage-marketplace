import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '../components/ui';
import StarRating from '../components/reviews/StarRating';
import ReviewCard from '../components/reviews/ReviewCard';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import './ProductDetail.css';

const INDUSTRY_DATA = {
  food: { icon: '🍞', label: 'Food & Baked Goods', color: '#D4A373' },
  candles: { icon: '🕯️', label: 'Candles', color: '#E9C46A' },
  bath_body: { icon: '🧼', label: 'Bath & Body', color: '#90BE6D' },
  textiles: { icon: '🧵', label: 'Textiles', color: '#577590' },
  woodworking: { icon: '🪵', label: 'Woodworking', color: '#8B5E3C' },
};

function ProductDetail() {
  const { id } = useParams();
  const { get, post } = useApi();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showAllDetails, setShowAllDetails] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await get(`/products/${id}`);
        setProduct(data.product);
        setIsFavorited(data.product.isFavorited);

        // Fetch reviews
        const reviewData = await get(`/reviews/product/${id}`);
        setReviews(reviewData.reviews || []);
        setReviewStats(reviewData.stats);
      } catch (error) {
        console.error('Failed to fetch product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, get]);

  const handleFavorite = async () => {
    if (!isAuthenticated) return;

    try {
      const result = await post(`/products/${id}/favorite`);
      setIsFavorited(result.favorited);
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  if (loading) {
    return (
      <div className="product-detail page">
        <div className="container">
          <div className="product-loading">
            <div className="product-loading-layout">
              <div className="loading-image skeleton"></div>
              <div className="loading-info">
                <div className="skeleton skeleton-badge"></div>
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-price"></div>
                <div className="skeleton skeleton-desc"></div>
                <div className="skeleton skeleton-desc short"></div>
                <div className="skeleton skeleton-actions"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail page">
        <div className="container">
          <div className="error-state">
            <div className="error-icon">🔍</div>
            <h2>Product Not Found</h2>
            <p>This product may have been removed or is no longer available.</p>
            <Link to="/discover" className="btn btn-primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { name, description, price, images, industry, seller, details, disclosures, status } = product;
  const industryData = INDUSTRY_DATA[industry] || { icon: '🏷️', label: industry, color: '#6B7280' };

  return (
    <div className="product-detail page">
      {/* Breadcrumb */}
      <div className="product-breadcrumb">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Home</Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
            <Link to="/discover">Products</Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
            <Link to={`/discover?industry=${industry}`}>{industryData.label}</Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
            <span>{name}</span>
          </nav>
        </div>
      </div>

      <div className="container">
        <div className="product-layout">
          {/* Images Section */}
          <div className="product-images">
            <div className="product-main-image">
              {/* Loading skeleton */}
              {!imageLoaded && images[selectedImage] && (
                <div className="image-skeleton">
                  <div className="skeleton-shimmer"></div>
                </div>
              )}

              {images[selectedImage] ? (
                <img
                  src={images[selectedImage]}
                  alt={name}
                  className={imageLoaded ? 'loaded' : ''}
                  onLoad={() => setImageLoaded(true)}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}

              <div className="product-image-placeholder" style={{ display: images[selectedImage] ? 'none' : 'flex' }}>
                <span className="placeholder-emoji">{industryData.icon}</span>
                <span className="placeholder-text">{name}</span>
              </div>

              {/* Image overlay badges */}
              <div className="image-badges">
                {status === 'APPROVED' && (
                  <span className="image-badge verified-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M9 12l2 2 4-4"/>
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    Verified
                  </span>
                )}
              </div>

              {/* Image navigation */}
              {images.length > 1 && (
                <div className="image-nav">
                  <button
                    className="image-nav-btn prev"
                    onClick={() => setSelectedImage(prev => prev === 0 ? images.length - 1 : prev - 1)}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 18l-6-6 6-6"/>
                    </svg>
                  </button>
                  <button
                    className="image-nav-btn next"
                    onClick={() => setSelectedImage(prev => prev === images.length - 1 ? 0 : prev + 1)}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="product-thumbnails">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    className={`thumbnail ${selectedImage === idx ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedImage(idx);
                      setImageLoaded(false);
                    }}
                  >
                    <img src={img} alt={`${name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-info">
            {/* Category Badge */}
            <Link to={`/discover?industry=${industry}`} className="product-category-badge" style={{ '--badge-color': industryData.color }}>
              <span className="badge-icon">{industryData.icon}</span>
              <span className="badge-label">{industryData.label}</span>
            </Link>

            <h1 className="product-title">{name}</h1>

            {/* Price & Rating Row */}
            <div className="product-price-row">
              <div className="product-price">
                <span className="price-currency">$</span>
                <span className="price-amount">{price.toFixed(2)}</span>
              </div>
              {reviewStats && reviewStats.totalReviews > 0 && (
                <div className="product-rating">
                  <StarRating rating={reviewStats.averageRating} size="md" />
                  <span className="rating-value">{reviewStats.averageRating.toFixed(1)}</span>
                  <span className="rating-count">({reviewStats.totalReviews} reviews)</span>
                </div>
              )}
            </div>

            {/* Description */}
            {description && (
              <div className="product-description">
                <p>{description}</p>
              </div>
            )}

            {/* Trust Badges */}
            <div className="trust-badges">
              <div className="trust-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>Compliance Verified</span>
              </div>
              <div className="trust-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span>Local Pickup</span>
              </div>
              <div className="trust-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>Maker Verified</span>
              </div>
            </div>

            {/* Product Details */}
            {details && (
              <div className="product-details-section">
                <h3 className="section-title">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <path d="M14 2v6h6"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <line x1="10" y1="9" x2="8" y2="9"/>
                  </svg>
                  Product Details
                </h3>
                <div className="details-grid">
                  {details.ingredients && (
                    <div className="detail-card">
                      <div className="detail-icon">📝</div>
                      <div className="detail-content">
                        <h4>Ingredients</h4>
                        <p>{details.ingredients.join(', ')}</p>
                      </div>
                    </div>
                  )}
                  {details.netWeight && (
                    <div className="detail-card">
                      <div className="detail-icon">⚖️</div>
                      <div className="detail-content">
                        <h4>Net Weight</h4>
                        <p>{details.netWeight} {details.netWeightUnit}</p>
                      </div>
                    </div>
                  )}
                  {details.dimensions && (
                    <div className="detail-card">
                      <div className="detail-icon">📐</div>
                      <div className="detail-content">
                        <h4>Dimensions</h4>
                        <p>{details.dimensions}</p>
                      </div>
                    </div>
                  )}
                  {details.materials && (
                    <div className="detail-card">
                      <div className="detail-icon">🧶</div>
                      <div className="detail-content">
                        <h4>Materials</h4>
                        <p>{details.materials.join(', ')}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Allergen Warning */}
                {details.allergens && details.allergens.length > 0 && (
                  <div className="allergen-warning">
                    <div className="warning-header">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                      </svg>
                      <strong>Allergen Warning</strong>
                    </div>
                    <p>Contains: {details.allergens.join(', ')}</p>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="product-actions">
              <Button variant="primary" size="lg" className="contact-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
                Contact Seller
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleFavorite}
                disabled={!isAuthenticated}
                className={`favorite-btn ${isFavorited ? 'favorited' : ''}`}
              >
                {isFavorited ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                  </svg>
                )}
                {isFavorited ? 'Saved' : 'Save'}
              </Button>
              <button className="share-btn" title="Share">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="18" cy="5" r="3"/>
                  <circle cx="6" cy="12" r="3"/>
                  <circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
              </button>
            </div>

            {/* Disclosures */}
            {disclosures && disclosures.length > 0 && (
              <div className="product-disclosures">
                <div className="disclosure-header">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="16" x2="12" y2="12"/>
                    <line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                  <h4>Important Information</h4>
                </div>
                {disclosures.map((disclosure, idx) => (
                  <p key={idx} className="disclosure-text">{disclosure}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Seller Card Section */}
        {seller && (
          <div className="seller-section">
            <h2 className="section-heading">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Meet the Maker
            </h2>
            <Link to={`/seller/${seller.id}`} className="seller-card-link">
              <div className="seller-card">
                <div className="seller-card-bg"></div>
                <div className="seller-avatar">
                  {seller.avatar ? (
                    <img src={seller.avatar} alt={seller.businessName} />
                  ) : (
                    <span>{seller.businessName?.[0] || 'S'}</span>
                  )}
                </div>
                <div className="seller-info">
                  <h3 className="seller-name">{seller.businessName || seller.displayName}</h3>
                  <p className="seller-location">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    {seller.city}, {seller.state}
                  </p>
                  {seller.rating > 0 && (
                    <div className="seller-rating">
                      <StarRating rating={seller.rating} size="sm" />
                      <span className="rating-text">{seller.rating.toFixed(1)} ({seller.reviewCount} reviews)</span>
                    </div>
                  )}
                </div>
                <div className="seller-arrow">
                  <span>View Profile</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Reviews Section */}
        <div className="reviews-section">
          <div className="reviews-header">
            <h2 className="section-heading">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              Customer Reviews
            </h2>
            {reviewStats && reviewStats.totalReviews > 0 && (
              <div className="reviews-summary">
                <div className="summary-rating">
                  <span className="big-rating">{reviewStats.averageRating.toFixed(1)}</span>
                  <StarRating rating={reviewStats.averageRating} size="lg" />
                </div>
                <span className="summary-count">{reviewStats.totalReviews} reviews</span>
              </div>
            )}
          </div>

          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div className="no-reviews">
              <div className="no-reviews-icon">⭐</div>
              <h3>No Reviews Yet</h3>
              <p>Be the first to review this product and help other buyers!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
