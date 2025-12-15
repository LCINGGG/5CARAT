import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();

  // --------------------------
  // STATES
  // --------------------------
  const [user, setUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    number: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Avatar
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  // --------------------------
  // EFFECTS
  // --------------------------
  useEffect(() => {
    fetchUserProfile();
  }, []);

  // --------------------------
  // FETCH PROFILE
  // --------------------------
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const userData = localStorage.getItem('user');

      if (!userData) {
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      const res = await axios.get(`/api/users/${parsedUser.id}`);
      setUserDetails(res.data);
      setFormData({
        first_name: res.data.first_name,
        middle_name: res.data.middle_name || '',
        last_name: res.data.last_name,
        email: res.data.email,
        number: res.data.number,
        address: res.data.address
      });

      if (res.data.avatar) setAvatarPreview(res.data.avatar);

    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  // --------------------------
  // HANDLERS
  // --------------------------
  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      alert('File size should be less than 2MB.');
      return;
    }

    setAvatarFile(file);

    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  // --------------------------
  // SAVE PROFILE
  // --------------------------
  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const currentUser = JSON.parse(localStorage.getItem('user'));

      // Update profile data
      const res = await axios.put(`/api/users/${user.id}`, formData, {
        headers: { 'x-user-data': JSON.stringify(currentUser) }
      });

      // Update avatar if uploaded
      if (avatarFile) {
        const formDataAvatar = new FormData();
        formDataAvatar.append('avatar', avatarFile);

        await axios.put(`/api/users/${user.id}/avatar`, formDataAvatar, {
          headers: { 'x-user-data': JSON.stringify(currentUser) }
        });
      }

      setSuccess(res.data.message || 'Profile updated successfully');
      setUserDetails({ ...res.data.user, avatar: avatarPreview });

      const updatedUser = {
        ...currentUser,
        name: `${res.data.user.first_name} ${res.data.user.last_name}`,
        email: res.data.user.email,
        phone: res.data.user.number,
        address: res.data.user.address,
        avatar: avatarPreview || currentUser.avatar
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      setIsEditing(false);

      setTimeout(() => window.location.reload(), 1500);

    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // --------------------------
  // UPDATE PASSWORD
  // --------------------------
  const handlePasswordUpdate = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    try {
      setPasswordLoading(true);
      setPasswordError('');
      setPasswordSuccess('');

      const currentUser = JSON.parse(localStorage.getItem('user'));

      const res = await axios.put(`/api/users/${user.id}/password`, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { 'x-user-data': JSON.stringify(currentUser) }
      });

      setPasswordSuccess(res.data.message);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });

      setTimeout(() => {
        setShowPasswordForm(false);
        setPasswordSuccess('');
      }, 3000);

    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading && !userDetails) return <div className="loading">Loading profile...</div>;

  // --------------------------
  // JSX RENDER
  // --------------------------
  return (
    <div className="profile-container">
      <nav className="profile-nav">
        <button onClick={() => navigate('/')} className="back-btn-p">← Back to Home</button>
        <h1>My Profile</h1>
      </nav>

      <div className="profile-content">
        {error && <div className="alert error">{error}<button onClick={() => setError('')} className="alert-close">×</button></div>}
        {success && <div className="alert success">{success}<button onClick={() => setSuccess('')} className="alert-close">×</button></div>}

        {/* PROFILE HEADER */}
        <div className="profile-header">
        <div className="avatar-wrapper">
  {avatarPreview || userDetails?.avatar ? (
    <img
      src={avatarPreview || userDetails?.avatar}
      alt="Profile"
      className="profile-avatar"
    />
  ) : (
    <div className="profile-avatar placeholder-avatar">
      {userDetails?.username?.charAt(0).toUpperCase() || 'U'}
    </div>
  )}

  {isEditing && (
    <input
      type="file"
      onChange={handleAvatarUpload}
      className="avatar-upload"
              />
            )}
          </div>

          <div className="header-info">
            <h2>{userDetails?.username || 'Loading...'}</h2>
            <p className="user-email">{userDetails?.email || 'Loading...'}</p>
            <span className={`role-badge ${userDetails?.user_role || 'user'}`}>
              {(userDetails?.user_role || 'user').toUpperCase()}
            </span>
          </div>

{/* BUTTONS CONTAINER */}
<div className="profile-header-buttons">
  <button 
    onClick={handleEditToggle} 
    className="edit-btn-p" 
    disabled={loading}
  >
    {isEditing ? 'Cancel' : 'Edit Profile'}
  </button>

  <button 
    onClick={() => navigate('/orders')} 
    className="action-btn"
  >
    View Order History
  </button>
</div>

        </div>

        {/* PROFILE DETAILS */}
        <div className="profile-details-p">

          {/* Personal Info */}
          <div className="detail-section-p">
            <h3>Personal Information</h3>
            <div className="detail-grid-p">
              {['first_name','middle_name','last_name','email','number'].map(field => (
                <div className="detail-item-p" key={field}>
                  <label>{field.replace('_',' ').toUpperCase()}</label>
                  {isEditing ? (
                    <input
                      type={field==='email' ? 'email' : 'text'}
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="edit-input"
                      disabled={loading}
                    />
                  ) : (
                    <p>{userDetails?.[field] || '-'}</p>
                  )}
                </div>
              ))}
              <div className="detail-item-p full-width">
                <label>Address</label>
                {isEditing ? (
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="edit-textarea"
                    rows="3"
                    disabled={loading}
                  />
                ) : (
                  <p>{userDetails?.address || '-'}</p>
                )}
              </div>
            </div>
          </div>

          {/* Account Info */}
          <div className="detail-section-p">
            <h3>Account Information</h3>
            <div className="detail-grid-p">
              <div className="detail-item-p"><label>Username</label><p>{userDetails?.username || '-'}</p></div>
              <div className="detail-item-p">
                <label>Account Created</label>
                <p>{userDetails?.created_at ? new Date(userDetails.created_at).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : '-'}</p>
              </div>
            </div>

            {/* Password Section */}
            <div className="password-section">
              <div className="password-header">
                <h4>Password Management</h4>
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="toggle-password-btn"
                  disabled={loading}
                >
                  {showPasswordForm ? 'Cancel' : 'Change Password'}
                </button>
              </div>

              {showPasswordForm && (
                <div className="password-form">
                  {passwordError && <div className="alert error small">{passwordError}<button onClick={() => setPasswordError('')} className="alert-close">×</button></div>}
                  {passwordSuccess && <div className="alert success small">{passwordSuccess}<button onClick={() => setPasswordSuccess('')} className="alert-close">×</button></div>}

                  {['currentPassword','newPassword','confirmPassword'].map(field => (
                    <div className="form-group" key={field}>
                      <label>{field==='confirmPassword' ? 'Confirm New Password' : field.replace(/([A-Z])/g,' $1')}</label>
                      <input
                        type="password"
                        name={field}
                        value={passwordForm[field]}
                        onChange={handlePasswordChange}
                        placeholder={field==='currentPassword' ? 'Enter current password' : field==='newPassword' ? 'Enter new password (min. 6 chars)' : 'Re-enter new password'}
                        className="password-input"
                        disabled={passwordLoading}
                      />
                    </div>
                  ))}

                  <button
                    onClick={handlePasswordUpdate}
                    className="update-password-btn"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Save/Cancel Buttons */}
          {isEditing && (
            <div className="action-buttons">
              <button onClick={handleSave} className="save-btn" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
              <button onClick={handleEditToggle} className="cancel-btn" disabled={loading}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
