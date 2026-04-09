import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { HiOutlineDocumentText, HiOutlineChartBar, HiOutlineBriefcase, HiOutlineSparkles, HiOutlineUpload } from 'react-icons/hi';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ resumes: 0, analyses: 0, latestScore: null });
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resumeRes, analysisRes] = await Promise.all([
          resumeAPI.getAll(),
          analysisAPI.getAll(),
        ]);
        const resumes = resumeRes.data.data.resumes || [];
        const analyses = analysisRes.data.data.analyses || [];

        setStats({
          resumes: resumes.length,
          analyses: analyses.length,
          latestScore: analyses.length > 0 ? analyses[0].atsScore : null,
        });
        setRecentAnalyses(analyses.slice(0, 3));
      } catch {
        // API might fail on first load
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p className="loading-screen__text">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Welcome */}
      <div className="page-header">
        <h1 className="page-header__title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-header__subtitle">Here's an overview of your resume analyses</p>
      </div>

      {/* Stats */}
      <div className="grid-stats" style={{ marginBottom: 32 }}>
        <div className="card stat-card animate-fade-in animate-delay-1">
          <div className="stat-card__icon stat-card__icon--primary">
            <HiOutlineDocumentText />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Resumes</div>
            <div className="stat-card__value">{stats.resumes}</div>
          </div>
        </div>

        <div className="card stat-card animate-fade-in animate-delay-2">
          <div className="stat-card__icon stat-card__icon--success">
            <HiOutlineChartBar />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Analyses</div>
            <div className="stat-card__value">{stats.analyses}</div>
          </div>
        </div>

        <div className="card stat-card animate-fade-in animate-delay-3">
          <div className="stat-card__icon stat-card__icon--accent">
            <HiOutlineSparkles />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Latest ATS Score</div>
            <div className="stat-card__value">
              {stats.latestScore !== null ? `${stats.latestScore}/100` : '—'}
            </div>
          </div>
        </div>

        <div className="card stat-card animate-fade-in animate-delay-4">
          <div className="stat-card__icon stat-card__icon--warning">
            <HiOutlineBriefcase />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Job Matches</div>
            <div className="stat-card__value">
              {recentAnalyses.reduce((acc, a) => acc + (a.matchedJobs?.length || 0), 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid-2col" style={{ marginBottom: 32 }}>
        <Link to="/upload" className="card" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 20, padding: 28 }}>
          <div className="stat-card__icon stat-card__icon--primary" style={{ width: 56, height: 56, fontSize: '1.5rem' }}>
            <HiOutlineUpload />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Upload Resume</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Upload a new resume for AI analysis</p>
          </div>
        </Link>

        <Link to="/jobs" className="card" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 20, padding: 28 }}>
          <div className="stat-card__icon stat-card__icon--accent" style={{ width: 56, height: 56, fontSize: '1.5rem' }}>
            <HiOutlineBriefcase />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Browse Jobs</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Explore opportunities matching your skills</p>
          </div>
        </Link>
      </div>

      {/* Recent Analyses */}
      <div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>Recent Analyses</h2>
        {recentAnalyses.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-state__icon"><HiOutlineChartBar /></div>
            <h3 className="empty-state__title">No analyses yet</h3>
            <p className="empty-state__text">Upload a resume and run your first AI analysis to see results here.</p>
            <Link to="/upload" className="btn btn--primary">
              <HiOutlineUpload /> Upload Resume
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentAnalyses.map((analysis) => (
              <Link
                key={analysis._id}
                to={`/analysis/${analysis.resume?._id || analysis.resume}`}
                className="card resume-card"
                style={{ textDecoration: 'none' }}
              >
                <div className="resume-card__icon">
                  <HiOutlineChartBar />
                </div>
                <div className="resume-card__info">
                  <div className="resume-card__name">
                    {analysis.resume?.originalName || 'Resume Analysis'}
                  </div>
                  <div className="resume-card__meta">
                    Score: {analysis.atsScore}/100 · {analysis.skills?.length || 0} skills found ·{' '}
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className={`badge ${
                      analysis.atsScore >= 70
                        ? 'badge--success'
                        : analysis.atsScore >= 50
                        ? 'badge--warning'
                        : 'badge--danger'
                    }`}
                  >
                    {analysis.atsScore}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
