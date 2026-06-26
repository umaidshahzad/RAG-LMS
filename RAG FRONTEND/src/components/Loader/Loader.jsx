import React from 'react';
import './Loader.css';

export const Spinner = ({ fullscreen = false, message = 'Loading...' }) => {
  return (
    <div className={`loader-container ${fullscreen ? 'fullscreen' : ''}`}>
      <div className="spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      {message && <p className="loader-message">{message}</p>}
    </div>
  );
};

export const Skeleton = ({ height = '20px', width = '100%', count = 1, borderRadius = '4px' }) => {
  const items = Array.from({ length: count });

  return (
    <div className="skeleton-wrapper">
      {items.map((_, index) => (
        <div
          key={index}
          className="skeleton-item"
          style={{ height, width, borderRadius }}
        />
      ))}
    </div>
  );
};

export default Spinner;
