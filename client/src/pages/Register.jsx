import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, Select } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const STATES = [
  { value: 'CT', label: 'Connecticut' },
  { value: 'NY', label: 'New York' },
  { value: 'MA', label: 'Massachusetts' },
];

const INDUSTRIES = [
  { value: 'food', label: 'Food & Baked Goods' },
  { value: 'candles', label: 'Candles' },
  { value: 'bath_body', label: 'Bath & Body' },
  { value: 'textiles', label: 'Textiles' },
  { value: 'woodworking', label: 'Woodworking' },
];

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const isSeller = searchParams.get('seller') === 'true';
  const redirect = searchParams.get('redirect') || '/';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    // Seller fields
    businessName: '',
    city: '',
    state: '',
    industries: [],
    bio: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [wantsSeller, setWantsSeller] = useState(isSeller);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (wantsSeller && (!formData.businessName || !formData.city || !formData.state)) {
      setError('Please fill in all seller information');
      return;
    }

    setLoading(true);

    try {
      const userData = {
        email: formData.email,
        password: formData.password,
        role: wantsSeller ? 'SELLER' : 'BUYER',
      };

      if (wantsSeller) {
        userData.businessName = formData.businessName;
        userData.displayName = formData.businessName;
        userData.city = formData.city;
        userData.state = formData.state;
        userData.industries = formData.industries;
        userData.bio = formData.bio;
      }

      await register(userData);
      navigate(wantsSeller ? '/dashboard' : redirect);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleIndustry = (industryId) => {
    setFormData((prev) => ({
      ...prev,
      industries: prev.industries.includes(industryId)
        ? prev.industries.filter((i) => i !== industryId)
        : [...prev.industries, industryId],
    }));
  };

  return (
    <div className="auth-page page">
      <div className="container">
        <div className="auth-card card">
          <div className="auth-header">
            <h1>{wantsSeller ? 'Become a Seller' : 'Create Account'}</h1>
            <p>
              {wantsSeller
                ? 'Start selling your homemade goods locally'
                : 'Join Cottage to discover local makers'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">{error}</div>}

            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="At least 8 characters"
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="Confirm your password"
              required
            />

            {/* Seller Toggle */}
            <div className="seller-toggle">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={wantsSeller}
                  onChange={(e) => setWantsSeller(e.target.checked)}
                />
                <span className="toggle-text">I want to sell products</span>
              </label>
            </div>

            {/* Seller Fields */}
            {wantsSeller && (
              <div className="seller-fields">
                <Input
                  label="Business Name"
                  name="businessName"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  placeholder="Your business or maker name"
                  required
                />

                <div className="form-row">
                  <Input
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g., Hartford"
                    required
                  />

                  <Select
                    label="State"
                    name="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    options={STATES}
                    placeholder="Select state"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">What do you make?</label>
                  <div className="industry-options">
                    {INDUSTRIES.map((industry) => (
                      <label
                        key={industry.value}
                        className={`industry-option ${formData.industries.includes(industry.value) ? 'selected' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.industries.includes(industry.value)}
                          onChange={() => toggleIndustry(industry.value)}
                        />
                        {industry.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">About Your Business (optional)</label>
                  <textarea
                    className="form-textarea"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Tell customers about yourself and what you make..."
                    rows={3}
                  />
                </div>
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={loading}>
              {wantsSeller ? 'Create Seller Account' : 'Create Account'}
            </Button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
