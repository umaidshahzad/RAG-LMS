import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <header className="home-nav glass">
        <div className="logo-container">
          <div className="logo-icon">Ω</div>
          <span>LMS RAG AI</span>
        </div>
        <nav className="nav-links">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-nav-accent">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
              <Link to="/signup" className="btn-nav-accent">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="hero-section">
        <div className="hero-badge">Next-Gen RAG Study Assistant</div>
        <h1>
          Study Smarter.<br />
          <span className="gradient-text">Learn 10x Faster.</span>
        </h1>
        <p>
          Upload your lecture slides, academic documents, or textbooks in PDF format. Chat with your content, generate multiple-choice questions, create flashcards, and outline university lecture materials in seconds.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary btn-large">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn-primary btn-large">
                Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary btn-large glass">
                Sign In
              </Link>
            </>
          )}
        </div>
      </main>

      <section className="features-section">
        <div className="features-grid">
          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3>Intelligent RAG Chat</h3>
            <p>Ask questions directly to your textbooks. Get exact references and detailed explanations powered by Gemini's contextual vector search.</p>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h3>Custom MCQ Tests</h3>
            <p>Generate exactly 5 multiple choice questions on-demand from any document. Test your understanding and see the correct options instantly.</p>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3>AI Study Flashcards</h3>
            <p>Extract core definitions, terminology, and complex mathematical formulas into dual-sided flip flashcards for active recall study.</p>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h3>Lecture Outlines</h3>
            <p>Convert long PDFs into 5 structured university lecture slides complete with spoken narrations scripts, perfect for academic prep.</p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <p>&copy; {new Date().getFullYear()} LMS RAG Chatbot. Built with React, Express, MongoDB, and Google Gemini AI.</p>
      </footer>
    </div>
  );
};

export default Home;
