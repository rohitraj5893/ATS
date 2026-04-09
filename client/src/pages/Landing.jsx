import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineSparkles, HiOutlineChartBar, HiOutlineBriefcase, HiOutlineLightningBolt, HiOutlineShieldCheck, HiOutlineDocumentText, HiMenuAlt3, HiX } from 'react-icons/hi';
import { RiAiGenerate2 } from 'react-icons/ri';

const features = [
  {
    icon: HiOutlineSparkles,
    title: 'AI-Powered Analysis',
    text: 'Get your resume scored by advanced AI that understands what recruiters and ATS systems look for.',
    color: 'var(--primary-400)',
    bg: 'rgba(99, 102, 241, 0.12)',
  },
  {
    icon: HiOutlineChartBar,
    title: 'ATS Score & Insights',
    text: 'Receive a detailed ATS compatibility score with actionable strengths, weaknesses, and suggestions.',
    color: 'var(--success-400)',
    bg: 'rgba(34, 197, 94, 0.12)',
  },
  {
    icon: HiOutlineBriefcase,
    title: 'Smart Job Matching',
    text: 'Instantly discover job opportunities that match your skills with relevance scoring.',
    color: 'var(--accent-400)',
    bg: 'rgba(6, 182, 212, 0.12)',
  },
  {
    icon: HiOutlineLightningBolt,
    title: 'Instant Results',
    text: 'Upload your resume and get comprehensive analysis results in seconds, not hours.',
    color: 'var(--warning-400)',
    bg: 'rgba(245, 158, 11, 0.12)',
  },
  {
    icon: HiOutlineShieldCheck,
    title: 'Privacy First',
    text: 'Your data is encrypted and secure. We never share your resume with third parties.',
    color: 'var(--danger-400)',
    bg: 'rgba(239, 68, 68, 0.12)',
  },
  {
    icon: HiOutlineDocumentText,
    title: 'PDF & DOCX Support',
    text: 'Upload resumes in PDF or DOCX format. Our parser handles complex layouts seamlessly.',
    color: 'var(--primary-300)',
    bg: 'rgba(165, 180, 252, 0.12)',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="landing__nav">
        <Link to="/" className="landing__nav-logo">
          <div className="sidebar__logo-icon" style={{ width: 36, height: 36, fontSize: '1rem' }}>
            <RiAiGenerate2 />
          </div>
          <span className="sidebar__logo-text">ATS Analyzer</span>
        </Link>

        {/* Desktop nav */}
        <div className="landing__nav-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn--primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn--secondary">Sign In</Link>
              <Link to="/register" className="btn btn--primary">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="landing__nav-mobile-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <HiX /> : <HiMenuAlt3 />}
        </button>
      </nav>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="landing__mobile-menu">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn--primary btn--full" onClick={() => setMobileMenuOpen(false)}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn--secondary btn--full" onClick={() => setMobileMenuOpen(false)}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn--primary btn--full" onClick={() => setMobileMenuOpen(false)}>
                Get Started
              </Link>
            </>
          )}
        </div>
      )}

      {/* Hero */}
      <section className="landing__hero">
        <div className="landing__badge animate-fade-in">
          <HiOutlineSparkles /> AI-Powered Resume Analysis
        </div>
        <h1 className="landing__title animate-fade-in animate-delay-1">
          Land Your Dream Job with <span>AI Resume Analysis</span>
        </h1>
        <p className="landing__description animate-fade-in animate-delay-2">
          Upload your resume and get instant ATS compatibility scores, skill gap analysis,
          improvement suggestions, and personalized job matches — all powered by advanced AI.
        </p>
        <div className="landing__cta animate-fade-in animate-delay-3">
          <Link to={isAuthenticated ? '/upload' : '/register'} className="btn btn--primary btn--lg">
            <HiOutlineSparkles /> Analyze My Resume
          </Link>
          <Link to={isAuthenticated ? '/jobs' : '/login'} className="btn btn--secondary btn--lg">
            Browse Jobs
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="landing__features">
        <h2 className="landing__features-title">
          Everything You Need to <span style={{ color: 'var(--primary-400)' }}>Stand Out</span>
        </h2>
        <div className="landing__features-grid">
          {features.map((f, i) => (
            <div key={i} className="card feature-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}>
              <div className="feature-card__icon" style={{ background: f.bg, color: f.color }}>
                <f.icon />
              </div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__text">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        © 2026 ATS Resume Analyzer. Built with AI & ❤️
      </footer>
    </div>
  );
}
