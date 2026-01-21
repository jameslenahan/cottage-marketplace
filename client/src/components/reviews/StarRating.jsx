import './StarRating.css';

function StarRating({ rating, maxRating = 5, size = 'md', interactive = false, onChange }) {
  const stars = [];

  for (let i = 1; i <= maxRating; i++) {
    const isFilled = i <= rating;
    const isHalf = !isFilled && i - 0.5 <= rating;

    stars.push(
      <span
        key={i}
        className={`star star-${size} ${isFilled ? 'filled' : ''} ${isHalf ? 'half' : ''} ${interactive ? 'interactive' : ''}`}
        onClick={() => interactive && onChange && onChange(i)}
        onKeyDown={(e) => {
          if (interactive && onChange && (e.key === 'Enter' || e.key === ' ')) {
            onChange(i);
          }
        }}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
      >
        <StarIcon filled={isFilled || isHalf} />
      </span>
    );
  }

  return <div className="star-rating">{stars}</div>;
}

function StarIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default StarRating;
