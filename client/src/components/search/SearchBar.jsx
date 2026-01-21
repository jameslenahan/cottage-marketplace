import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import './SearchBar.css';

function SearchBar({ onClose }) {
  const navigate = useNavigate();
  const api = useApi();
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ products: [], sellers: [] });
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (query.length >= 2) {
        performSearch();
      } else {
        setResults({ products: [], sellers: [] });
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(debounce);
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const [productsData, sellersData] = await Promise.all([
        api.get(`/api/products?search=${encodeURIComponent(query)}&limit=5`),
        api.get(`/api/sellers?search=${encodeURIComponent(query)}&limit=3`),
      ]);
      setResults({
        products: productsData.products || [],
        sellers: sellersData.sellers || [],
      });
      setShowResults(true);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/discover?search=${encodeURIComponent(query.trim())}`);
      onClose?.();
    }
  };

  const handleResultClick = (path) => {
    navigate(path);
    onClose?.();
  };

  const hasResults = results.products.length > 0 || results.sellers.length > 0;

  return (
    <div className="search-bar-wrapper">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrapper">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, sellers..."
            className="search-input"
          />

          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}

          {loading && <div className="search-spinner" />}
        </div>

        {onClose && (
          <button type="button" className="search-close" onClick={onClose}>
            Cancel
          </button>
        )}
      </form>

      {showResults && (
        <div className="search-results">
          {!hasResults ? (
            <div className="search-no-results">
              <p>No results found for "{query}"</p>
            </div>
          ) : (
            <>
              {results.products.length > 0 && (
                <div className="search-section">
                  <h3>Products</h3>
                  {results.products.map((product) => (
                    <button
                      key={product.id}
                      className="search-result-item"
                      onClick={() => handleResultClick(`/products/${product.id}`)}
                    >
                      <div className="result-image">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt="" />
                        ) : (
                          <div className="result-placeholder">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="result-info">
                        <span className="result-title">{product.title}</span>
                        <span className="result-meta">
                          ${product.price?.toFixed(2)} ·{' '}
                          {product.seller?.businessName || product.seller?.displayName}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.sellers.length > 0 && (
                <div className="search-section">
                  <h3>Sellers</h3>
                  {results.sellers.map((seller) => (
                    <button
                      key={seller.id}
                      className="search-result-item"
                      onClick={() => handleResultClick(`/sellers/${seller.id}`)}
                    >
                      <div className="result-avatar">
                        {seller.businessName?.[0] || seller.displayName?.[0] || 'S'}
                      </div>
                      <div className="result-info">
                        <span className="result-title">
                          {seller.businessName || seller.displayName}
                        </span>
                        <span className="result-meta">
                          {seller.city}, {seller.state} · {seller.industries?.join(', ')}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <button
                className="search-view-all"
                onClick={() => handleResultClick(`/discover?search=${encodeURIComponent(query)}`)}
              >
                View all results for "{query}"
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
