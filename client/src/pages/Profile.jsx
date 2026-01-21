import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import './Profile.css';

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

function Profile() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const api = useApi();

  const [formData, setFormData] = useState({
    email: '',
    displayName: '',
    businessName: '',
    city: '',
    state: '',
    industries: [],
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/profile');
      return;
    }

    setFormData({
      email: user.email || '',
      displayName: user.displayName || '',
      businessName: user.businessName || '',
      city: user.city || '',
      state: user.state || '',
      industries: user.industries || [],
      bio: user.bio || '',
    });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateProfile(formData);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    setPasswordLoading(true);

    try {
      await api.post('/api/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordSuccess('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const toggleIndustry = (industryValue) => {
    setFormData((prev) => ({
      ...prev,
      industries: prev.industries.includes(industryValue)
        ? prev.industries.filter((i) => i !== industryValue)
        : [...prev.industries, industryValue],
    }));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const isSeller = user.role === 'SELLER' || user.role === 'BOTH' || user.role === 'ADMIN';

  return (
    <div className="profile-page page">
      <div className="container">
        <h1>Account Settings</h1>

        <div className="profile-sections">
          {/* Basic Info */}
          <section className="profile-section card">
            <h2>Profile Information</h2>

            <form onSubmit={handleSubmit} className="profile-form">
              {error && <div className="profile-error">{error}</div>}
              {success && <div className="profile-success">{success}</div>}

              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled
                hint="Email cannot be changed"
              />

              <Input
                label="Display Name"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder="Your name"
              />

              {isSeller && (
                <>
                  <Input
                    label="Business Name"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="Your business name"
                  />

                  <div className="form-row">
                    <Input
                      label="City"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g., Hartford"
                    />

                    <Select
                      label="State"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      options={STATES}
                      placeholder="Select state"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Industries</label>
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
                    <label className="form-label">Bio</label>
                    <textarea
                      className="form-textarea"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell customers about yourself and what you make..."
                      rows={4}
                    />
                  </div>
                </>
              )}

              <Button type="submit" variant="primary" loading={loading}>
                Save Changes
              </Button>
            </form>
          </section>

          {/* Password Change */}
          <section className="profile-section card">
            <h2>Change Password</h2>

            <form onSubmit={handlePasswordChange} className="profile-form">
              {passwordError && <div className="profile-error">{passwordError}</div>}
              {passwordSuccess && <div className="profile-success">{passwordSuccess}</div>}

              <Input
                label="Current Password"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, currentPassword: e.target.value })
                }
                required
              />

              <Input
                label="New Password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="At least 8 characters"
                required
              />

              <Input
                label="Confirm New Password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                }
                required
              />

              <Button type="submit" variant="outline" loading={passwordLoading}>
                Change Password
              </Button>
            </form>
          </section>

          {/* Account Actions */}
          <section className="profile-section card">
            <h2>Account</h2>

            <div className="account-actions">
              <div className="account-action">
                <div>
                  <h3>Sign Out</h3>
                  <p>Sign out of your account on this device</p>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                  Sign Out
                </Button>
              </div>

              {!isSeller && (
                <div className="account-action">
                  <div>
                    <h3>Become a Seller</h3>
                    <p>Start selling your homemade goods</p>
                  </div>
                  <Button variant="primary" onClick={() => navigate('/register?seller=true')}>
                    Get Started
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Profile;
