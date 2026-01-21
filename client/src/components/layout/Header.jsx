import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../search/SearchBar';
import './Header.css';

function Header() {
  const { user, isAuthenticated, isSeller, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/discover?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <>
      <header className="header">
        <div className="header-container container">
          {/* Logo */}
          <Link to="/" className="logo">
            <span className="logo-icon">🏡</span>
            <span className="logo-text">Cottage</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form className="search-form hide-mobile" onSubmit={handleSearch}>
            <input
              type="text"
              className="search-input"
              placeholder="Search products, sellers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-btn">
              <SearchIcon />
            </button>
          </form>

          {/* Navigation */}
          <nav className="nav">
            <Link to="/discover" className="nav-link hide-mobile">
              Discover
            </Link>

            {isAuthenticated ? (
              <>
                {isSeller && (
                  <>
                    <Link to="/submit" className="nav-link hide-mobile">
                      Sell
                    </Link>
                    <Link to="/dashboard" className="nav-link hide-mobile">
                      Dashboard
                    </Link>
                  </>
                )}

                {/* Favorites Icon */}
                <Link to="/favorites" className="nav-icon-link hide-mobile" title="Favorites">
                  <HeartIcon />
                </Link>

                {/* Cart Icon */}
                <Link to="/cart" className="nav-icon-link hide-mobile" title="Cart">
                  <CartIcon />
                </Link>

                <div className="user-menu" ref={menuRef}>
                  <button
                    className="user-menu-trigger"
                    onClick={() => setMenuOpen(!menuOpen)}
                  >
                    <div className="avatar-placeholder">
                      {user?.displayName?.[0] || user?.businessName?.[0] || user?.email?.[0] || 'U'}
                    </div>
                    <ChevronIcon />
                  </button>

                  {menuOpen && (
                    <div className="user-dropdown">
                      <div className="dropdown-header">
                        <span className="dropdown-name">{user?.displayName || user?.businessName}</span>
                        <span className="dropdown-email">{user?.email}</span>
                      </div>
                      <div className="dropdown-divider" />
                      <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                        <SettingsIcon />
                        Account Settings
                      </Link>
                      <Link to="/orders" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                        <OrdersIcon />
                        My Orders
                      </Link>
                      <Link to="/favorites" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                        <HeartIcon />
                        Favorites
                      </Link>
                      {isSeller && (
                        <>
                          <div className="dropdown-divider" />
                          <Link to="/dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                            <DashboardIcon />
                            Seller Dashboard
                          </Link>
                          <Link to="/submit" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                            <PlusIcon />
                            List a Product
                          </Link>
                        </>
                      )}
                      {!isSeller && (
                        <>
                          <div className="dropdown-divider" />
                          <Link to="/register?seller=true" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                            <PlusIcon />
                            Become a Seller
                          </Link>
                        </>
                      )}
                      <div className="dropdown-divider" />
                      <button className="dropdown-item" onClick={handleLogout}>
                        <LogoutIcon />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </>
            )}

            {/* Mobile Search Toggle */}
            <button
              className="mobile-search-toggle hide-desktop"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="mobile-menu-toggle hide-desktop"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </nav>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="mobile-menu hide-desktop">
            <Link to="/discover" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
              Discover
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/favorites" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  Favorites
                </Link>
                <Link to="/cart" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  Cart
                </Link>
                <Link to="/orders" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  My Orders
                </Link>
                <Link to="/profile" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  Account Settings
                </Link>
                {isSeller && (
                  <>
                    <div className="mobile-menu-divider" />
                    <Link to="/submit" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                      List a Product
                    </Link>
                    <Link to="/dashboard" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                      Seller Dashboard
                    </Link>
                  </>
                )}
                <div className="mobile-menu-divider" />
                <button className="mobile-menu-link mobile-logout" onClick={handleLogout}>
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  Log In
                </Link>
                <Link to="/register" className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      {/* Mobile Search Overlay */}
      {searchOpen && (
        <div className="search-overlay">
          <SearchBar onClose={() => setSearchOpen(false)} />
        </div>
      )}
    </>
  );
}

// Icons
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default Header;
