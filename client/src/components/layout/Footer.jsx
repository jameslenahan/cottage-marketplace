import { Link } from 'react-router-dom';
import './Footer.css';

const FOOTER_LINKS = {
  shop: {
    title: 'Shop',
    links: [
      { label: 'Browse Products', to: '/discover' },
      { label: 'Food & Baked Goods', to: '/discover?industry=food' },
      { label: 'Candles', to: '/discover?industry=candles' },
      { label: 'Bath & Body', to: '/discover?industry=bath_body' },
      { label: 'Woodworking', to: '/discover?industry=woodworking' },
    ],
  },
  sell: {
    title: 'Sell',
    links: [
      { label: 'Start Selling', to: '/register?seller=true' },
      { label: 'Seller Dashboard', to: '/dashboard' },
      { label: 'List a Product', to: '/submit' },
      { label: 'Compliance Guide', to: '/compliance' },
    ],
  },
  company: {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  legal: {
    title: 'Legal',
    links: [
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Privacy Policy', to: '/privacy' },
    ],
  },
};

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content container">
        {/* Brand Section */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">🏡</span>
            <span className="footer-logo-text">Cottage</span>
          </Link>
          <p className="footer-tagline">
            The hyperlocal marketplace for compliant homemade goods.
            Supporting local makers, one product at a time.
          </p>
          <div className="footer-social">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook">
              <FacebookIcon />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Twitter">
              <TwitterIcon />
            </a>
          </div>
        </div>

        {/* Link Sections */}
        <div className="footer-links-grid">
          {Object.entries(FOOTER_LINKS).map(([key, section]) => (
            <div key={key} className="footer-section">
              <h4 className="footer-section-title">{section.title}</h4>
              <ul className="footer-section-list">
                {section.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="footer-newsletter">
          <h4 className="footer-section-title">Stay Updated</h4>
          <p className="newsletter-text">
            Get the latest from local makers and seasonal products.
          </p>
          <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email"
              className="newsletter-input"
              aria-label="Email for newsletter"
            />
            <button type="submit" className="newsletter-btn">
              <ArrowIcon />
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p className="footer-copyright">
            &copy; {currentYear} Cottage. All rights reserved.
          </p>
          <div className="footer-badges">
            <span className="footer-badge">
              <ShieldIcon />
              Secure
            </span>
            <span className="footer-badge">
              <LeafIcon />
              Local
            </span>
            <span className="footer-badge">
              <CheckIcon />
              Verified
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Icons
function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

export default Footer;
