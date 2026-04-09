import { useState, useEffect } from 'react';
import { jobsAPI } from '../api/axios';
import { HiOutlineBriefcase, HiOutlineLocationMarker, HiOutlineClock, HiOutlineSearch, HiOutlineCurrencyDollar } from 'react-icons/hi';

const categories = [
  'All', 'Software Engineering', 'Data Science', 'Product Management',
  'Design', 'DevOps', 'Marketing', 'Sales', 'Finance', 'Human Resources',
];

const types = ['All', 'full-time', 'part-time', 'contract', 'remote', 'internship'];

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (category !== 'All') params.category = category;
      if (type !== 'All') params.type = type;
      if (search.trim()) params.search = search.trim();

      const res = await jobsAPI.getAll(params);
      setJobs(res.data.data.jobs || []);
      setTotalPages(res.data.data.totalPages || 1);
      setTotal(res.data.data.total || 0);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, category, type]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-header__title">Job Board</h1>
        <p className="page-header__subtitle">{total} active job listing{total !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '1 1 240px' }}>
            <label className="form-label">Search</label>
            <div style={{ position: 'relative' }}>
              <HiOutlineSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 36 }}
              />
            </div>
          </div>

          <div className="form-group" style={{ flex: '0 1 200px' }}>
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ flex: '0 1 160px' }}>
            <label className="form-label">Type</label>
            <select
              className="form-input"
              value={type}
              onChange={(e) => { setType(e.target.value); setPage(1); }}
            >
              {types.map((t) => (
                <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn--primary" style={{ marginBottom: 6 }}>
            <HiOutlineSearch /> Search
          </button>
        </form>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="loading-screen" style={{ minHeight: '30vh' }}>
          <div className="spinner"></div>
          <p className="loading-screen__text">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon"><HiOutlineBriefcase /></div>
          <h3 className="empty-state__title">No jobs found</h3>
          <p className="empty-state__text">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <>
          <div className="grid-cards">
            {jobs.map((job) => (
              <div key={job._id} className="card job-card">
                <div className="job-card__header">
                  <div>
                    <div className="job-card__title">{job.title}</div>
                    <div className="job-card__company">{job.company}</div>
                  </div>
                  <span className="badge badge--primary" style={{ textTransform: 'capitalize' }}>
                    {job.type}
                  </span>
                </div>

                <div className="job-card__meta">
                  <span className="job-card__meta-item">
                    <HiOutlineLocationMarker /> {job.location}
                  </span>
                  <span className="job-card__meta-item">
                    <HiOutlineClock /> {job.experience}
                  </span>
                  {job.salary?.max > 0 && (
                    <span className="job-card__meta-item">
                      <HiOutlineCurrencyDollar /> {job.salary.min?.toLocaleString()} - {job.salary.max?.toLocaleString()} {job.salary.currency}
                    </span>
                  )}
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {job.description}
                </p>

                {job.skills?.length > 0 && (
                  <div className="job-card__skills">
                    {job.skills.slice(0, 5).map((s, i) => (
                      <span key={i} className="skill-tag" style={{ fontSize: '0.72rem', padding: '3px 10px' }}>{s}</span>
                    ))}
                    {job.skills.length > 5 && (
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', padding: '3px 6px' }}>
                        +{job.skills.length - 5} more
                      </span>
                    )}
                  </div>
                )}

                <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {job.category}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
              <button
                className="btn btn--secondary btn--sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '0 12px' }}>
                Page {page} of {totalPages}
              </span>
              <button
                className="btn btn--secondary btn--sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
