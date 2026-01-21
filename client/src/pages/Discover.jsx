import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import { Select } from '../components/ui';
import { useApi } from '../hooks/useApi';
import './Discover.css';

const INDUSTRIES = [
  { value: '', label: 'All Industries', icon: '🏠' },
  { value: 'food', label: 'Food & Baked Goods', icon: '🍞' },
  { value: 'candles', label: 'Candles', icon: '🕯️' },
  { value: 'bath_body', label: 'Bath & Body', icon: '🧼' },
  { value: 'textiles', label: 'Textiles', icon: '🧵' },
  { value: 'woodworking', label: 'Woodworking', icon: '🪵' },
];

const STATES = [
  { value: '', label: 'All States' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'NY', label: 'New York' },
  { value: 'MA', label: 'Massachusetts' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
];

const PRICE_RANGES = [
  { value: '', label: 'Any Price' },
  { value: '0-25', label: 'Under $25' },
  { value: '25-50', label: '$25 - $50' },
  { value: '50-100', label: '$50 - $100' },
  { value: '100+', label: 'Over $100' },
];

function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { get, loading } = useApi();
  const resultsRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [viewMode, setViewMode] = useState('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filters from URL
  const filters = {
    industry: searchParams.get('industry') || '',
    state: searchParams.get('state') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    priceRange: searchParams.get('priceRange') || '',
    page: parseInt(searchParams.get('page')) || 1,
  };

  const activeFilterCount = [filters.industry, filters.state, filters.priceRange].filter(Boolean).length;

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    if (key !== 'page') {
      newParams.set('page', '1');
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    const newParams = new URLSearchParams();
    if (filters.search) {
      newParams.set('search', filters.search);
    }
    setSearchParams(newParams);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = {
          limit: 12,
          ...filters,
        };
        // Remove empty values
        Object.keys(params).forEach((key) => {
          if (!params[key]) delete params[key];
        });

        const data = await get('/products', params);
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (error) {
        console.error('Failed to fetch products:', error);
      }
    };

    fetchProducts();
  }, [searchParams, get]);

  const getIndustryIcon = (value) => {
    const industry = INDUSTRIES.find(i => i.value === value);
    return industry?.icon || '🏠';
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="discover page">
      {/* Hero Header */}
      <div className="discover-hero">
        <div className="discover-hero-bg">
          <div className="discover-hero-shape discover-hero-shape-1"></div>
          <div className="discover-hero-shape discover-hero-shape-2"></div>
        </div>
        <div className="container">
          <div className="discover-hero-content">
            {filters.search ? (
              <>
                <span className="discover-eyebrow">Search Results</span>
                <h1 className="discover-title">
                  Results for "<span className="highlight">{filters.search}</span>"
                </h1>
                <p className="discover-subtitle">
                  {pagination.total} {pagination.total === 1 ? 'product' : 'products'} found matching your search
                </p>
              </>
            ) : filters.industry ? (
              <>
                <span className="discover-eyebrow">
                  <span className="eyebrow-icon">{getIndustryIcon(filters.industry)}</span>
                  Category
                </span>
                <h1 className="discover-title">
                  {INDUSTRIES.find(i => i.value === filters.industry)?.label || 'Products'}
                </h1>
                <p className="discover-subtitle">
                  Discover handmade treasures from local artisans
                </p>
              </>
            ) : (
              <>
                <span className="discover-eyebrow">Explore</span>
                <h1 className="discover-title">Discover Local Products</h1>
                <p className="discover-subtitle">
                  Browse unique handmade goods from verified makers in your community
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        {/* Quick Category Pills */}
        <div className="category-pills">
          {INDUSTRIES.map((industry) => (
            <button
              key={industry.value}
              className={`category-pill ${filters.industry === industry.value ? 'active' : ''}`}
              onClick={() => updateFilter('industry', industry.value)}
            >
              <span className="pill-icon">{industry.icon}</span>
              <span className="pill-label">{industry.value ? industry.label.split(' ')[0] : 'All'}</span>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="discover-filter-bar">
          <div className="filter-bar-left">
            <button
              className="mobile-filter-toggle"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span className="filter-badge">{activeFilterCount}</span>
              )}
            </button>

            <div className={`filter-dropdowns ${showMobileFilters ? 'show-mobile' : ''}`}>
              <div className="filter-group">
                <label className="filter-label">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Location
                </label>
                <Select
                  value={filters.state}
                  onChange={(e) => updateFilter('state', e.target.value)}
                  options={STATES}
                  placeholder=""
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="1" x2="12" y2="23"/>
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                  </svg>
                  Price Range
                </label>
                <Select
                  value={filters.priceRange}
                  onChange={(e) => updateFilter('priceRange', e.target.value)}
                  options={PRICE_RANGES}
                  placeholder=""
                />
              </div>

              {activeFilterCount > 0 && (
                <button className="clear-filters-btn" onClick={clearAllFilters}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Clear All
                </button>
              )}
            </div>
          </div>

          <div className="filter-bar-right">
            <div className="results-count">
              <span className="results-number">{pagination.total}</span>
              <span className="results-text">{pagination.total === 1 ? 'product' : 'products'}</span>
            </div>

            <div className="view-sort-controls">
              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                  </svg>
                </button>
                <button
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List view"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="8" y1="6" x2="21" y2="6"/>
                    <line x1="8" y1="12" x2="21" y2="12"/>
                    <line x1="8" y1="18" x2="21" y2="18"/>
                    <line x1="3" y1="6" x2="3.01" y2="6"/>
                    <line x1="3" y1="12" x2="3.01" y2="12"/>
                    <line x1="3" y1="18" x2="3.01" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="sort-control">
                <label className="sort-label">Sort by</label>
                <Select
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  options={SORT_OPTIONS}
                  placeholder=""
                />
              </div>
            </div>
          </div>
        </div>

        {/* Active Filters Tags */}
        {activeFilterCount > 0 && (
          <div className="active-filters">
            {filters.industry && (
              <span className="filter-tag">
                <span className="tag-icon">{getIndustryIcon(filters.industry)}</span>
                {INDUSTRIES.find(i => i.value === filters.industry)?.label}
                <button onClick={() => updateFilter('industry', '')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </span>
            )}
            {filters.state && (
              <span className="filter-tag">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                {STATES.find(s => s.value === filters.state)?.label}
                <button onClick={() => updateFilter('state', '')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </span>
            )}
            {filters.priceRange && (
              <span className="filter-tag">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23"/>
                  <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                </svg>
                {PRICE_RANGES.find(p => p.value === filters.priceRange)?.label}
                <button onClick={() => updateFilter('priceRange', '')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </span>
            )}
          </div>
        )}

        {/* Product Grid */}
        <div ref={resultsRef} className={`discover-results ${viewMode}`}>
          <ProductGrid
            products={products}
            loading={loading}
            emptyMessage="No products match your filters. Try adjusting your search."
          />
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn pagination-prev"
              disabled={filters.page <= 1}
              onClick={() => {
                updateFilter('page', filters.page - 1);
                scrollToResults();
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6"/>
              </svg>
              Previous
            </button>

            <div className="pagination-pages">
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                let pageNum;
                if (pagination.pages <= 5) {
                  pageNum = i + 1;
                } else if (filters.page <= 3) {
                  pageNum = i + 1;
                } else if (filters.page >= pagination.pages - 2) {
                  pageNum = pagination.pages - 4 + i;
                } else {
                  pageNum = filters.page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`pagination-page ${filters.page === pageNum ? 'active' : ''}`}
                    onClick={() => {
                      updateFilter('page', pageNum);
                      scrollToResults();
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              className="pagination-btn pagination-next"
              disabled={filters.page >= pagination.pages}
              onClick={() => {
                updateFilter('page', filters.page + 1);
                scrollToResults();
              }}
            >
              Next
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Discover;
