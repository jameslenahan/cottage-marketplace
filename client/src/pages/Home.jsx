import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import { useApi } from '../hooks/useApi';
import './Home.css';

const INDUSTRIES = [
  { id: 'food', name: 'Food & Baked Goods', icon: '🍞', description: 'Cookies, breads, jams & more' },
  { id: 'candles', name: 'Candles', icon: '🕯️', description: 'Hand-poured candles & melts' },
  { id: 'bath_body', name: 'Bath & Body', icon: '🧼', description: 'Soaps, lotions & balms' },
  { id: 'textiles', name: 'Textiles', icon: '🧵', description: 'Handmade clothing & crafts' },
  { id: 'woodworking', name: 'Woodworking', icon: '🪵', description: 'Furniture, toys & decor' },
];

const TESTIMONIALS = [
  {
    id: 1,
    quote: "Finally, a platform that understands cottage food laws! I went from selling at farmers markets to reaching customers across my whole county.",
    author: "Mary S.",
    role: "Baker, Hartford CT",
    avatar: "🍪"
  },
  {
    id: 2,
    quote: "The compliance validation gave me confidence that I'm doing everything right. My customers love knowing my products are properly labeled.",
    author: "James L.",
    role: "Candle Maker, Stamford CT",
    avatar: "🕯️"
  },
  {
    id: 3,
    quote: "I've tripled my customer base since joining. The local pickup feature keeps it personal, which is exactly what I wanted.",
    author: "Sarah M.",
    role: "Soap Artisan, New Haven CT",
    avatar: "🧼"
  }
];

const STATS = [
  { value: '500+', label: 'Local Makers' },
  { value: '2,000+', label: 'Products Listed' },
  { value: '15', label: 'States Supported' },
  { value: '98%', label: 'Compliance Rate' },
];

function Home() {
  const { get } = useApi();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await get('/products', { limit: 8, sort: 'popular' });
        setFeaturedProducts(data.products || []);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, [get]);

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-shape hero-shape-1"></div>
          <div className="hero-shape hero-shape-2"></div>
          <div className="hero-shape hero-shape-3"></div>
        </div>
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge animate-fade-in">
              <span className="hero-badge-dot"></span>
              Trusted by 500+ local makers
            </span>
            <h1 className="hero-title animate-fade-in-up">
              Discover Handmade
              <span className="hero-title-gradient"> Treasures </span>
              From Your Neighbors
            </h1>
            <p className="hero-subtitle animate-fade-in-up stagger-1">
              A hyperlocal marketplace for compliant homemade goods.
              Every product validated, every maker verified, every purchase supports your community.
            </p>
            <div className="hero-actions animate-fade-in-up stagger-2">
              <Link to="/discover" className="btn btn-primary btn-lg hero-btn-primary">
                <span>Explore Products</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
              <Link to="/register?seller=true" className="btn btn-outline btn-lg hero-btn-outline">
                Start Selling
              </Link>
            </div>
            <div className="hero-trust animate-fade-in-up stagger-3">
              <div className="hero-trust-avatars">
                <span className="trust-avatar">👩‍🍳</span>
                <span className="trust-avatar">👨‍🎨</span>
                <span className="trust-avatar">👩‍🔧</span>
                <span className="trust-avatar">👨‍🌾</span>
                <span className="trust-avatar trust-avatar-more">+</span>
              </div>
              <span className="hero-trust-text">
                Join <strong>500+</strong> makers already selling
              </span>
            </div>
          </div>
          <div className="hero-visual animate-fade-in-up stagger-2">
            <div className="hero-cards">
              <div className="hero-card hero-card-1 animate-float">
                <div className="hero-card-inner">
                  <span className="hero-card-emoji">🍪</span>
                  <span className="hero-card-label">Baked Goods</span>
                </div>
              </div>
              <div className="hero-card hero-card-2 animate-float" style={{ animationDelay: '0.5s' }}>
                <div className="hero-card-inner">
                  <span className="hero-card-emoji">🕯️</span>
                  <span className="hero-card-label">Candles</span>
                </div>
              </div>
              <div className="hero-card hero-card-3 animate-float" style={{ animationDelay: '1s' }}>
                <div className="hero-card-inner">
                  <span className="hero-card-emoji">🧼</span>
                  <span className="hero-card-label">Soaps</span>
                </div>
              </div>
              <div className="hero-card hero-card-4 animate-float" style={{ animationDelay: '1.5s' }}>
                <div className="hero-card-inner">
                  <span className="hero-card-emoji">🪵</span>
                  <span className="hero-card-label">Woodwork</span>
                </div>
              </div>
            </div>
            <div className="hero-glow"></div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((stat, index) => (
              <div key={stat.label} className={`stat-item animate-fade-in-up stagger-${index + 1}`}>
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories section">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Shop By Category</span>
            <h2 className="section-title">Find What You Love</h2>
            <p className="section-subtitle">
              Explore handmade goods across all cottage industries
            </p>
          </div>

          <div className="category-grid">
            {INDUSTRIES.map((industry, index) => (
              <Link
                key={industry.id}
                to={`/discover?industry=${industry.id}`}
                className={`category-card animate-fade-in-up stagger-${index + 1}`}
              >
                <div className="category-icon-wrapper">
                  <span className="category-icon">{industry.icon}</span>
                </div>
                <h3 className="category-name">{industry.name}</h3>
                <p className="category-desc">{industry.description}</p>
                <span className="category-arrow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Handpicked For You</span>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Discover unique items from talented local makers
              </p>
            </div>
            <Link to="/discover" className="btn btn-outline view-all-btn">
              View All Products
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>

          <ProductGrid products={featuredProducts} loading={loading} />
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works section">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Simple Process</span>
            <h2 className="section-title">How Cottage Works</h2>
            <p className="section-subtitle">
              Compliance built in, community first
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon-wrapper">
                <div className="step-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div className="step-number">1</div>
              </div>
              <h3 className="step-title">List Your Products</h3>
              <p className="step-desc">
                Add your handmade goods with photos and details.
                Our AI helps ensure your listing is complete.
              </p>
            </div>

            <div className="step-connector">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </div>

            <div className="step-card">
              <div className="step-icon-wrapper">
                <div className="step-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <div className="step-number">2</div>
              </div>
              <h3 className="step-title">Get Validated</h3>
              <p className="step-desc">
                Our compliance engine checks against state cottage food laws,
                FDA cosmetics rules, and more.
              </p>
            </div>

            <div className="step-connector hide-mobile">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </div>

            <div className="step-card">
              <div className="step-icon-wrapper">
                <div className="step-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
                </div>
                <div className="step-number">3</div>
              </div>
              <h3 className="step-title">Connect Locally</h3>
              <p className="step-desc">
                Buyers discover your products, place orders,
                and pick up locally or get delivery.
              </p>
            </div>

            <div className="step-connector">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </div>

            <div className="step-card">
              <div className="step-icon-wrapper">
                <div className="step-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
                  </svg>
                </div>
                <div className="step-number">4</div>
              </div>
              <h3 className="step-title">Build Trust</h3>
              <p className="step-desc">
                Reviews, portfolios, and verified badges
                help establish your reputation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials section">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">What Makers Say</span>
            <h2 className="section-title">Loved by Local Artisans</h2>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((testimonial, index) => (
              <div key={testimonial.id} className={`testimonial-card animate-fade-in-up stagger-${index + 1}`}>
                <div className="testimonial-quote">
                  <svg className="quote-icon" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
                  </svg>
                  <p>{testimonial.quote}</p>
                </div>
                <div className="testimonial-author">
                  <span className="testimonial-avatar">{testimonial.avatar}</span>
                  <div>
                    <strong>{testimonial.author}</strong>
                    <span>{testimonial.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-bg">
              <div className="cta-shape cta-shape-1"></div>
              <div className="cta-shape cta-shape-2"></div>
            </div>
            <div className="cta-content">
              <span className="cta-eyebrow">Start Your Journey</span>
              <h2 className="cta-title">Ready to Share Your Craft?</h2>
              <p className="cta-desc">
                Join our community of local makers. Get your products
                validated and start connecting with customers today.
              </p>
              <div className="cta-actions">
                <Link to="/register?seller=true" className="btn btn-secondary btn-lg">
                  Get Started Free
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </Link>
                <Link to="/compliance" className="btn btn-ghost btn-lg cta-secondary-btn">
                  Learn About Compliance
                </Link>
              </div>
              <p className="cta-note">
                No credit card required. Free to list up to 10 products.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
