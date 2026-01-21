import StarRating from './StarRating';
import './ReviewCard.css';

function ReviewCard({ review }) {
  const {
    rating,
    title,
    body,
    buyer,
    verifiedPurchase,
    helpfulVotes,
    sellerResponse,
    createdAt,
    edited,
  } = review;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-author">
          <div className="review-avatar">
            {buyer?.avatar ? (
              <img src={buyer.avatar} alt={buyer.displayName} />
            ) : (
              <span>{buyer?.displayName?.[0] || 'A'}</span>
            )}
          </div>
          <div className="review-author-info">
            <span className="review-author-name">{buyer?.displayName || 'Anonymous'}</span>
            <span className="review-date">
              {formatDate(createdAt)}
              {edited && ' (edited)'}
            </span>
          </div>
        </div>

        <div className="review-rating">
          <StarRating rating={rating} size="sm" />
        </div>
      </div>

      <div className="review-content">
        {title && <h4 className="review-title">{title}</h4>}
        {body && <p className="review-body">{body}</p>}
      </div>

      <div className="review-meta">
        {verifiedPurchase && (
          <span className="review-badge verified">
            <CheckIcon /> Verified Purchase
          </span>
        )}
        {helpfulVotes > 0 && (
          <span className="review-helpful">
            {helpfulVotes} found this helpful
          </span>
        )}
      </div>

      {sellerResponse && (
        <div className="seller-response">
          <div className="seller-response-header">
            <span className="seller-response-label">Seller Response</span>
          </div>
          <p className="seller-response-body">{sellerResponse}</p>
        </div>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default ReviewCard;
