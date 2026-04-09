import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analysisAPI, resumeAPI } from '../api/axios';
import { HiOutlineChartBar, HiOutlineTrash, HiOutlineDocumentText, HiOutlineUpload } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Analyses() {
  const [analyses, setAnalyses] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analysisRes, resumeRes] = await Promise.all([
          analysisAPI.getAll(),
          resumeAPI.getAll(),
        ]);
        setAnalyses(analysisRes.data.data.analyses || []);
        setResumes(resumeRes.data.data.resumes || []);
      } catch {
        toast.error('Failed to load data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteResume = async (id) => {
    if (!confirm('Delete this resume and its analysis?')) return;
    setDeleting(id);
    try {
      await resumeAPI.delete(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
      setAnalyses((prev) => prev.filter((a) => (a.resume?._id || a.resume) !== id));
      toast.success('Resume deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p className="loading-screen__text">Loading analyses...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-header__title">My Analyses</h1>
        <p className="page-header__subtitle">
          {analyses.length} analysis{analyses.length !== 1 ? 'es' : ''} · {resumes.length} resume{resumes.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Resumes with Analysis Status */}
      {resumes.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon"><HiOutlineDocumentText /></div>
          <h3 className="empty-state__title">No resumes uploaded yet</h3>
          <p className="empty-state__text">Upload your first resume to get started with AI analysis.</p>
          <Link to="/upload" className="btn btn--primary">
            <HiOutlineUpload /> Upload Resume
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {resumes.map((resume) => {
            const analysis = analyses.find(
              (a) => (a.resume?._id || a.resume) === resume._id
            );
            return (
              <div key={resume._id} className="card resume-card">
                <div className="resume-card__icon">
                  <HiOutlineDocumentText />
                </div>
                <div className="resume-card__info">
                  <div className="resume-card__name">{resume.originalName}</div>
                  <div className="resume-card__meta">
                    {resume.fileType?.toUpperCase()} · {(resume.fileSize / 1024).toFixed(0)} KB ·{' '}
                    {new Date(resume.createdAt).toLocaleDateString()}
                    {analysis && ` · Score: ${analysis.atsScore}/100`}
                  </div>
                </div>
                <div className="resume-card__actions">
                  {analysis ? (
                    <Link to={`/analysis/${resume._id}`} className="btn btn--primary btn--sm">
                      <HiOutlineChartBar /> View Analysis
                    </Link>
                  ) : (
                    <Link to={`/analysis/${resume._id}`} className="btn btn--secondary btn--sm">
                      <HiOutlineChartBar /> Run Analysis
                    </Link>
                  )}
                  {analysis && (
                    <span className={`badge ${analysis.atsScore >= 70 ? 'badge--success' : analysis.atsScore >= 50 ? 'badge--warning' : 'badge--danger'}`}>
                      {analysis.atsScore}%
                    </span>
                  )}
                  <button
                    className="btn btn--danger btn--sm"
                    onClick={() => handleDeleteResume(resume._id)}
                    disabled={deleting === resume._id}
                  >
                    <HiOutlineTrash />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
