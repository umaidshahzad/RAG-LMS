import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDocuments } from '../../context/DocumentContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { documents, loading, uploadPDF, deletePDF } = useDocuments();
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [notification, setNotification] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const triggerNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await handleFileValidationAndUpload(file);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await handleFileValidationAndUpload(file);
    }
  };

  const handleFileValidationAndUpload = async (file) => {
    if (file.type !== "application/pdf") {
      triggerNotification('error', 'Only PDF files are supported.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      triggerNotification('error', 'PDF file size exceeds the 10MB limit.');
      return;
    }

    setUploading(true);
    setUploadPercent(25);
    
    const interval = setInterval(() => {
      setUploadPercent((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 400);

    const result = await uploadPDF(file);
    clearInterval(interval);
    setUploadPercent(100);
    
    setTimeout(() => {
      setUploading(false);
      setUploadPercent(0);
      if (result.success) {
        triggerNotification('success', `"${file.name}" uploaded and vector indexed successfully!`);
        if (result.document?.id) {
          navigate(`/chat/${result.document.id}`);
        }
      } else {
        triggerNotification('error', result.message || 'Failed to process document.');
      }
    }, 500);
  };

  const handleDelete = async (docId, docName) => {
    if (window.confirm(`Are you sure you want to delete "${docName}"? This will permanently erase the document, its vector database embeddings, and all associated chat logs.`)) {
      const result = await deletePDF(docId);
      if (result.success) {
        triggerNotification('success', `"${docName}" deleted successfully.`);
      } else {
        triggerNotification('error', result.message || 'Failed to delete document.');
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name || 'Student'}!</h1>
        <p>Upload lecture materials to initiate AI contextual chats and custom study guides.</p>
      </div>

      {notification && (
        <div className={`toast-message ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card glass">
          <h3>Uploaded Materials</h3>
          <div className="stat-value">{documents.length}</div>
          <div className="stat-desc">Indexed PDFs in database</div>
        </div>
        <div className="stat-card glass">
          <h3>AI Chat Rooms</h3>
          <div className="stat-value">{documents.length}</div>
          <div className="stat-desc">Conversations with context</div>
        </div>
        <div className="stat-card glass">
          <h3>RAG Status</h3>
          <div className="stat-value" style={{ color: documents.length > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
            {documents.length > 0 ? 'ONLINE' : 'IDLE'}
          </div>
          <div className="stat-desc">MongoDB Vector indexing</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card glass" style={{ padding: '30px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--card-border)' }}>
          <h2 className="dashboard-card-title">
            <svg className="dashboard-card-title-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Textbook or Slides
          </h2>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            style={{ display: 'none' }}
          />

          <div
            className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current.click()}
          >
            {uploading ? (
              <>
                <svg className="upload-icon pulsate" style={{ color: 'var(--accent-primary)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.2" />
                </svg>
                <div className="upload-text">
                  <h4>Extracting & Embedding PDF...</h4>
                  <p>Splitting text, running vector search generation, and indexing database</p>
                </div>
                <div className="upload-progress-container">
                  <div className="upload-progress-bar">
                    <div className="upload-progress-fill" style={{ width: `${uploadPercent}%` }}></div>
                  </div>
                  <div className="upload-progress-text">{uploadPercent}% completed</div>
                </div>
              </>
            ) : (
              <>
                <svg className="upload-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <div className="upload-text">
                  <h4>Drag & Drop PDF here</h4>
                  <p>or click to browse local files (Max 10MB)</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="dashboard-card glass" style={{ padding: '30px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--card-border)' }}>
          <h2 className="dashboard-card-title">
            <svg className="dashboard-card-title-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Active Study Documents
          </h2>

          <div className="docs-list-card">
            {loading && documents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>Loading documents...</div>
            ) : documents.length === 0 ? (
              <div className="empty-docs-view">
                <svg className="empty-docs-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No Documents Found</p>
                  <p style={{ fontSize: '13px', marginTop: '4px' }}>Upload your first PDF study material to get started.</p>
                </div>
              </div>
            ) : (
              documents.map((doc) => (
                <div key={doc._id} className="doc-item-row">
                  <div className="doc-item-left">
                    <div className="doc-item-pdf-icon">
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2zM9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5v2z"/>
                        <path d="M4.603 14.087a.81.81 0 0 1-.438-.42c-.195-.388-.13-.776.08-1.102.198-.307.526-.568.897-.787a2.08 2.08 0 0 1-.248-1.006c0-.412.099-.746.277-.929.178-.184.451-.27.819-.27.619 0 .984.34 1.086.977.01.065.015.13.015.197 0 .528-.266.929-.645 1.272.2.493.447.965.733 1.397.35-.11.716-.178 1.08-.178.694 0 1.2.227 1.424.64.224.412.122.841-.27 1.102-.198.13-.483.209-.788.209-.819 0-1.579-.475-2.017-1.24a4.91 4.91 0 0 1-1.251-.237c-.528.281-.974.528-1.295.694-.28.145-.529.237-.733.237a.813.813 0 0 1-.438-.119zm4.218-1.238c.13-.08.188-.188.151-.309-.038-.12-.195-.195-.47-.195-.15 0-.29.014-.42.046a1.4 1.4 0 0 0 .739.458zm-3.06-1.522c.113-.08.214-.17.307-.268a.742.742 0 0 0-.138-.434c-.05-.084-.148-.121-.293-.121-.151 0-.25.066-.29.2-.04.136-.02.306.06.51.08.15.22.188.354.113zm-1.802 1.652c.08-.041.24-.13.43-.247a3.46 3.46 0 0 0-.47-.13c-.07 0-.113.02-.137.058-.024.037-.024.113.01.218.034.103.11.122.167.101zm5.063-2.188c0-.136-.008-.255-.02-.346-.024-.165-.083-.263-.197-.263-.112 0-.236.143-.306.402-.07.259-.09.525-.09.704 0 .041.004.075.008.106.19-.19.4-.41.605-.703z"/>
                      </svg>
                    </div>
                    <div className="doc-info">
                      <span className="doc-name-text">{doc.doc_name}</span>
                      <span className="doc-meta-text">
                        <span>Uploaded {formatDate(doc.uploadDate)}</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="doc-item-right">
                    <button
                      className="btn-icon-action chat"
                      onClick={() => navigate(`/chat/${doc._id}`)}
                      title="Enter AI Chat Room"
                    >
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </button>
                    <button
                      className="btn-icon-action delete"
                      onClick={() => handleDelete(doc._id, doc.doc_name)}
                      title="Delete study session"
                    >
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
