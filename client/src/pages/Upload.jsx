import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../api/axios';
import { HiOutlineUpload, HiOutlineDocumentText, HiOutlineX, HiOutlineSparkles } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [progress, setProgress] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSetFile(dropped);
  };

  const handleChange = (e) => {
    if (e.target.files[0]) validateAndSetFile(e.target.files[0]);
  };

  const validateAndSetFile = (f) => {
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      return toast.error('Only PDF and DOCX files are supported.');
    }
    if (f.size > 10 * 1024 * 1024) {
      return toast.error('File size must be under 10MB.');
    }
    setFile(f);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Select a file first.');
    setUploading(true);
    setProgress('Uploading resume...');

    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await resumeAPI.upload(formData);
      const resume = res.data.data.resume;
      setUploadedResume(resume);
      setProgress('Resume uploaded! Ready for analysis.');
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
      setProgress('');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedResume) return;
    setAnalyzing(true);
    setProgress('AI is analyzing your resume...');

    try {
      await analysisAPI.analyze(uploadedResume._id);
      toast.success('Analysis complete! 🎉');
      navigate(`/analysis/${uploadedResume._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed.');
      setProgress('');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-header__title">Upload Resume</h1>
        <p className="page-header__subtitle">Upload your resume to get AI-powered ATS analysis</p>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Upload Zone */}
        {!uploadedResume && (
          <div
            className={`upload-zone ${dragActive ? 'upload-zone--active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleChange}
              style={{ display: 'none' }}
            />
            <div className="upload-zone__icon">
              <HiOutlineUpload />
            </div>
            <h3 className="upload-zone__title">
              {dragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
            </h3>
            <p className="upload-zone__text">
              or click to browse · PDF, DOCX · Max 10MB
            </p>
          </div>
        )}

        {/* Selected File */}
        {file && !uploadedResume && (
          <div className="card" style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="resume-card__icon">
              <HiOutlineDocumentText />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{file.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formatSize(file.size)}</div>
            </div>
            <button className="btn btn--ghost btn--sm" onClick={() => setFile(null)}>
              <HiOutlineX />
            </button>
          </div>
        )}

        {/* Upload Button */}
        {file && !uploadedResume && (
          <button
            className="btn btn--primary btn--full btn--lg"
            style={{ marginTop: 20 }}
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div>
                Uploading...
              </>
            ) : (
              <>
                <HiOutlineUpload /> Upload Resume
              </>
            )}
          </button>
        )}

        {/* Uploaded — Analyze */}
        {uploadedResume && (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
              Resume Uploaded Successfully!
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
              {uploadedResume.originalName}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>
              Your resume has been parsed. Click below to run AI analysis.
            </p>
            <button
              className="btn btn--primary btn--lg"
              onClick={handleAnalyze}
              disabled={analyzing}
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
          </div>
        )}

        {/* Progress */}
        {progress && (
          <div style={{ marginTop: 16, textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {progress}
          </div>
        )}
      </div>
    </div>
  );
}
