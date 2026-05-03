import React from 'react';
import { Link } from 'react-router-dom';
import '../index.css';

const LandingPage = () => {
  return (
    <div className="landing-container">
      <nav className="landing-nav">
        <div className="logo-mark">
          <div className="logo-icon">⚡</div>
          <span className="logo-text">Study<span>Pulse</span></span>
        </div>
        <div className="nav-actions">
          <Link to="/login" className="btn btn-ghost">Login</Link>
          <Link to="/register" className="btn btn-primary">Sign Up Free</Link>
        </div>
      </nav>

      <header className="landing-hero">
        <div className="hero-content">
          <div className="badge badge-accent" style={{ marginBottom: '20px' }}>Part of Team 19's Master Suite</div>
          <h1 className="hero-title">Study smarter,<br/>not harder.</h1>
          <p className="hero-description">
            Track your study sessions, organize your tasks, visualize your learning progress, and manage your student team roster seamlessly with StudyPulse.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
            <Link to="/login" className="btn btn-ghost btn-lg">Log Into Platform</Link>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="hero-graphic">
             <div className="graphic-circle c1"></div>
             <div className="graphic-circle c2"></div>
             <div className="graphic-circle c3"></div>
             <div className="graphic-card main">
                <div className="g-line w-full"></div>
                <div className="g-line w-3-4"></div>
                <div className="g-line w-1-2"></div>
             </div>
             <div className="graphic-card float">
               <span className="g-emoji">🔥</span>
               <div className="flex-col">
                 <span className="g-text-small">Current Streak</span>
                 <span className="g-text-big">12 Days</span>
               </div>
             </div>
          </div>
        </div>
      </header>
    </div>
  );
};

export default LandingPage;
