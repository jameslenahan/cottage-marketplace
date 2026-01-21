import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const industryIcons = {
  food: '🍞',
  candles: '🕯️',
  bath_body: '🧼',
  textiles: '🧵',
  woodworking: '🪵',
};

const industryLabels = {
  food: 'Food',
  candles: 'Candles',
  bath_body: 'Bath & Body',
  textiles: 'Textiles',
  woodworking: 'Woodworking',
};

function ProductCard({ product, showQuickView = false }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const {
    id,
    name,
    price,
    images = [],
    industry,
    seller,
    _count,
    status,
    details,
  } = product;

  const imageUrl = images[0];
  const hasValidImage = imageUrl && imageUrl.includes('.');

  return (
    <Link
      to={`/product/${id}`}
      className="product-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="product-card-image-container">
        {/* Image or Placeholder */}
        {hasValidImage && !imageError ? (
          <>
            {!imageLoaded && (
              <div className="product-card-skeleton">
                <div className="skeleton-shimmer"></div>
              </div>
            )}
            <img
              src={imageUrl}
              alt={name}
              className={`product-card-image ${imageLoaded ? 'loaded' : ''}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          </>
        ) : (
          <div className="product-card-placeholder">
            <span className="placeholder-icon">{industryIcons[industry] || '🏷️'}</span>
            <span className="placeholder-label">{industryLabels[industry] || 'Product'}</span>
          </div>
        )}

        {/* Overlay Actions */}
        <div className={`product-card-overlay ${isHovered ? 'visible' : ''}`}>
          <button className="product-card-action favorite-btn" onClick={(e) => { e.preventDefault(); }}>
            <HeartIcon />
          </button>
          {showQuickView && (
            <button className="product-card-action quick-view-btn" onClick={(e) => { e.preventDefault(); }}>
              <EyeIcon />
            </button>
          )}
        </div>

        {/* Badges */}
        <div className="product-card-badges">
          <span className="product-card-badge industry-badge">
            {industryIcons[industry] || '🏷️'}
          </span>
          {status === 'APPROVED' && (
            <span className="product-card-badge verified-badge" title="Compliance Verified">
              <CheckIcon />
            </span>
          )}
        </div>

        {/* Price Tag */}
        <div className="product-card-price-tag">
          ${price?.toFixed(2)}
          {details?.unit && <span className="price-unit">/{details.unit}</span>}
        </div>
      </div>

      <div className="product-card-content">
        <h3 className="product-card-name">{name}</h3>

        {seller && (
          <div className="product-card-seller">
            <span className="seller-avatar">
              {seller.businessName?.[0] || seller.displayName?.[0] || '?'}
            </span>
            <div className="seller-info">
              <span className="seller-name">{seller.businessName || seller.displayName}</span>
              {seller.city && seller.state && (
                <span className="seller-location">
                  <LocationIcon /> {seller.city}, {seller.state}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="product-card-footer">
          <div className="product-card-stats">
            {_count?.favorites > 0 && (
              <span className="stat-item">
                <HeartIcon filled /> {_count.favorites}
              </span>
            )}
            {_count?.reviews > 0 && (
              <span className="stat-item">
                <StarIcon /> {_count.reviews}
              </span>
            )}
          </div>
          <span className="view-details">
            View Details
            <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

// Icons
function HeartIcon({ filled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  );
}

export default ProductCard;
