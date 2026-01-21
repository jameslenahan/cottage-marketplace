import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Loader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import './Favorites.css';

function Favorites() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const api = useApi();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/favorites');
      return;
    }
    fetchFavorites();
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const data = await api.get('/api/products?favorites=true');
      setFavorites(data.products || []);
    } catch (err) {
      setError('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId) => {
    try {
      await api.post(`/api/products/${productId}/favorite`);
      setFavorites(favorites.filter((p) => p.id !== productId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="favorites-page page">
        <div className="container">
          <Loader centered text="Loading favorites..." />
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page page">
      <div className="container">
        <div className="favorites-header">
          <h1>My Favorites</h1>
          <p>{favorites.length} saved items</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {favorites.length === 0 ? (
          <div className="favorites-empty">
            <div className="favorites-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h2>No favorites yet</h2>
            <p>Start exploring and save products you love!</p>
            <Link to="/discover">
              <Button variant="primary">Discover Products</Button>
            </Link>
          </div>
        ) : (
          <div className="favorites-grid">
            {favorites.map((product) => (
              <div key={product.id} className="favorite-item card">
                <Link to={`/products/${product.id}`} className="favorite-image">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} />
                  ) : (
                    <div className="favorite-placeholder">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                      </svg>
                    </div>
                  )}
                </Link>

                <div className="favorite-content">
                  <Link to={`/products/${product.id}`} className="favorite-title">
                    {product.name}
                  </Link>

                  <Link to={`/sellers/${product.seller?.id}`} className="favorite-seller">
                    {product.seller?.businessName || product.seller?.displayName}
                  </Link>

                  <div className="favorite-meta">
                    <span className="favorite-price">
                      ${product.price?.toFixed(2)}
                      {product.details?.unit && <span className="favorite-unit">/ {product.details.unit}</span>}
                    </span>

                    <button
                      className="favorite-remove"
                      onClick={() => handleRemoveFavorite(product.id)}
                      aria-label="Remove from favorites"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
