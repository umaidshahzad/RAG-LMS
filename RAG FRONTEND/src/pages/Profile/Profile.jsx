import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDocuments } from '../../context/DocumentContext';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const { documents } = useDocuments();
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your account configurations, active metrics, and theme choices.</p>
      </div>

      <div className="profile-card glass">
        <h3 className="profile-section-title">User Account Details</h3>
        
        <div className="profile-details-row">
          <label>Full Name</label>
          <div className="profile-details-value">{user?.name || 'Student'}</div>
        </div>

        <div className="profile-details-row">
          <label>Email Address</label>
          <div className="profile-details-value">{user?.email || 'student@university.edu'}</div>
        </div>
      </div>

      <div className="profile-card glass">
        <h3 className="profile-section-title">Visual Customization</h3>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
          Select your preferred application look and feel.
        </p>

        <div className="theme-options-grid">
          <div 
            className={`theme-option-card ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => handleThemeChange('dark')}
          >
            <h4>Dark Mode</h4>
            <p>Subtle, modern deep dark slate appearance</p>
          </div>
          <div 
            className={`theme-option-card ${theme === 'light' ? 'active' : ''}`}
            onClick={() => handleThemeChange('light')}
          >
            <h4>Light Mode</h4>
            <p>High contrast crisp clean interface</p>
          </div>
        </div>
      </div>

      <div className="profile-card glass">
        <h3 className="profile-section-title">Academic Study Statistics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '10px 0' }}>
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
            <h4 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Indexed Textbooks</h4>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>{documents.length}</span>
          </div>
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
            <h4 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Active Study Sessions</h4>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>{documents.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
