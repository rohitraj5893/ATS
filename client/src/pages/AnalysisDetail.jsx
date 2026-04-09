import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { analysisAPI, jobsAPI } from '../api/axios';
import ScoreGauge from '../components/ScoreGauge';
import {
  HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineLightBulb,
  HiOutlineSparkles, HiOutlineBriefcase, HiOutlineArrowLeft, HiOutlineRefresh,
} from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function AnalysisDetail() {
  const { resumeId } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchAnalysis = async () => {
    try {
      const res = await analysisAPI.get(resumeId);
      setAnalysis(res.data.data);

      // Fetch matched jobs if analysis has them
      if (res.data.data?.matchedJobs?.length > 0) {
        try {
          const jobRes = await jobsAPI.getMatched(res.data.data._id);
          setMatchedJobs(jobRes.data.data.matchedJobs || []);
        } catch {
          // Jobs might fail
        }
      }
    } catch {
      // No analysis yet — that's okay, user can trigger it
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [resumeId]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await analysisAPI.analyze(resumeId);
      const data = res.data.data;
      setAnalysis(data.analysis || data);
      toast.success('Analysis complete! 🎉');
      // Re-fetch to get populated data
      await fetchAnalysis();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReanalyze = async () => {
    setReanalyzing(true);
    try {
      const res = await analysisAPI.reanalyze(resumeId);
      setAnalysis(res.data.data.analysis || res.data.data);
      toast.success('Re-analysis complete!');
      await fetchAnalysis();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Re-analysis failed.');
    } finally {
      setReanalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p className="loading-screen__text">Loading analysis...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="animate-fade-in" style={{ maxWidth: 500, margin: '60px auto', textAlign: 'center' }}>
        <div className="card" style={{ padding: 48 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 20 }}>🔍</div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>Ready to Analyze</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28, fontSize: '0.95rem', lineHeight: 1.6 }}>
            Your resume is uploaded and parsed. Click below to run AI-powered ATS analysis and get actionable insights.
          </p>
          <button
            className="btn btn--primary btn--lg"
            onClick={handleAnalyze}
            disabled={analyzing}
            style={{ marginBottom: 16 }}
          >
            {analyzing ? (
              <>
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div>
                Analyzing...
              </>
            ) : (
              <>
                <HiOutlineSparkles /> Analyze with AI
              </>
            )}
          </button>
          {analyzing && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              This may take a few seconds...
            </p>
          )}
          <div style={{ marginTop: 16 }}>
            <Link to="/analyses" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              ← Back to Analyses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <Link to="/analyses" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 8 }}>
            <HiOutlineArrowLeft /> Back to Analyses
          </Link>
          <h1 className="page-header__title">Resume Analysis</h1>
          <p className="page-header__subtitle">
            Analyzed on {new Date(analysis.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button className="btn btn--secondary" onClick={handleReanalyze} disabled={reanalyzing}>
          <HiOutlineRefresh className={reanalyzing ? 'spinning' : ''} />
          {reanalyzing ? 'Re-analyzing...' : 'Re-analyze'}
        </button>
      </div>

      {/* Score + Skills */}
      <div className="grid-2col" style={{ marginBottom: 24 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 32 }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>
            ATS Compatibility Score
          </h3>
          <ScoreGauge score={analysis.atsScore} size={180} />
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <span className={`badge ${analysis.atsScore >= 70 ? 'badge--success' : analysis.atsScore >= 50 ? 'badge--warning' : 'badge--danger'}`}>
              {analysis.atsScore >= 80 ? 'Excellent' : analysis.atsScore >= 60 ? 'Good' : analysis.atsScore >= 40 ? 'Average' : 'Needs Work'}
            </span>
          </div>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
            Skills Detected ({analysis.skills?.length || 0})
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {analysis.skills?.map((skill, i) => (
              <span key={i} className="skill-tag">{skill}</span>
            ))}
            {(!analysis.skills || analysis.skills.length === 0) && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No skills detected</p>
            )}
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid-2col" style={{ marginBottom: 24 }}>
        <div className="card" style={{ padding: 28 }}>
          <div className="analysis-section">
            <h3 className="analysis-section__title">
              <HiOutlineCheckCircle className="analysis-section__title-icon" style={{ color: 'var(--success-400)' }} />
              Strengths
            </h3>
            <div className="analysis-list">
              {analysis.strengths?.map((item, i) => (
                <div key={i} className="analysis-list__item">
                  <HiOutlineCheckCircle className="analysis-list__item-icon analysis-list__item-icon--success" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <div className="analysis-section">
            <h3 className="analysis-section__title">
              <HiOutlineExclamationCircle className="analysis-section__title-icon" style={{ color: 'var(--warning-400)' }} />
              Weaknesses
            </h3>
            <div className="analysis-list">
              {analysis.weaknesses?.map((item, i) => (
                <div key={i} className="analysis-list__item">
                  <HiOutlineExclamationCircle className="analysis-list__item-icon analysis-list__item-icon--warning" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="card" style={{ padding: 28, marginBottom: 24 }}>
        <div className="analysis-section">
          <h3 className="analysis-section__title">
            <HiOutlineLightBulb className="analysis-section__title-icon" style={{ color: 'var(--accent-400)' }} />
            Improvement Suggestions
          </h3>
          <div className="analysis-list">
            {analysis.suggestions?.map((item, i) => (
              <div key={i} className="analysis-list__item">
                <HiOutlineLightBulb className="analysis-list__item-icon analysis-list__item-icon--info" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matched Jobs */}
      {matchedJobs.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <HiOutlineBriefcase style={{ color: 'var(--accent-400)' }} />
            Matched Jobs ({matchedJobs.length})
          </h2>
          <div className="grid-cards">
            {matchedJobs.slice(0, 6).map((job, i) => (
              <div key={i} className="card job-card">
                <div className="job-card__header">
                  <div>
                    <div className="job-card__title">{job.title}</div>
                    <div className="job-card__company">{job.company}</div>
                  </div>
                  <div className="job-card__score">
                    <span className="job-card__score-value" style={{ color: job.relevanceScore >= 50 ? 'var(--success-400)' : 'var(--warning-400)' }}>
                      {job.relevanceScore}%
                    </span>
                    <span className="job-card__score-label">Match</span>
                  </div>
                </div>
                <div className="job-card__meta">
                  <span className="job-card__meta-item">📍 {job.location}</span>
                  <span className="job-card__meta-item">💼 {job.type}</span>
                </div>
                {job.matchingSkills?.length > 0 && (
                  <div className="job-card__skills">
                    {job.matchingSkills.slice(0, 5).map((s, j) => (
                      <span key={j} className="skill-tag" style={{ fontSize: '0.7rem', padding: '3px 10px' }}>{s}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
