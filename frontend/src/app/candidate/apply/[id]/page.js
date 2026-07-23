'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Upload, FileText, CheckCircle, AlertTriangle, ShieldCheck, X } from 'lucide-react';

export default function ApplyPage() {
  const router = useRouter();
  const { id } = useParams(); // job_id
  
  const [job, setJob] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // application result

  useEffect(() => {
    if (!id) return;
    async function fetchJob() {
      try {
        // Retrieve job posts (can reuse candidate browse jobs and filter, or make endpoint)
        const jobs = await api.get('/api/candidate/jobs');
        const found = jobs.find(j => j.id === id);
        if (found) {
          setJob(found);
        }
      } catch (err) {
        console.error('Error fetching job details', err);
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setError('');
    
    if (!selectedFile) return;
    
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      setError('Invalid file type. Only PDF and DOCX CVs are accepted.');
      setFile(null);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum size allowed is 10MB.');
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a CV file to upload.');
      return;
    }

    setError('');
    setSubmitting(true);
    setStatusMessage('Uploading CV to application server...');

    const formData = new FormData();
    formData.append('cv_file', file);

    try {
      setStatusMessage('Ollama AI agent extracting text and matching keywords...');
      const response = await api.post(`/api/candidate/apply/${id}`, formData);
      setResult(response);
      setSubmitting(false);
    } catch (err) {
      setError(err.message || 'CV Analysis failed. Please check file format.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <p>Loading application dashboard...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <p>Position details not found.</p>
        <Link href="/candidate/jobs" className="button-secondary" style={{ marginTop: '16px' }}>
          Browse Positions
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '680px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link href="/candidate/jobs" className="button-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Submit Application</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem' }}>Apply for {job.title}</p>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '8px',
          color: 'hsl(var(--color-danger))',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
        }}>
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Flow card */}
      {!result ? (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Instructions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>AI Screen Information</h3>
            <p style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))' }}>
              Your CV will be analyzed by our recruitment agent to match the following requested keywords:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              {job.keywords?.map((kw, i) => (
                <span key={i} style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.15)', color: 'hsl(var(--accent-blue))', padding: '2px 8px', borderRadius: '12px' }}>
                  {kw}
                </span>
              ))}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginTop: '8px' }}>
              Requires at least a <strong>{job.score_threshold}% keyword match</strong> to advance to the next stage.
            </p>
          </div>

          {/* Upload Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Upload CV Resume</label>
            <div style={{
              border: '2px dashed var(--border-medium)',
              borderRadius: '12px',
              padding: '40px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              background: file ? 'rgba(59, 130, 246, 0.02)' : 'transparent',
              borderColor: file ? 'hsl(var(--accent-blue))' : 'var(--border-light)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              position: 'relative',
            }}>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer',
                }}
              />
              <Upload size={36} style={{ color: file ? 'hsl(var(--accent-blue))' : 'hsl(var(--text-muted))' }} />
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {file ? file.name : 'Click to upload your CV'}
                </p>
                <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                  {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'PDF or DOCX files up to 10MB'}
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting || !file}
            className="button-primary"
            style={{
              justifyContent: 'center',
              opacity: submitting || !file ? 0.7 : 1,
              cursor: submitting || !file ? 'not-allowed' : 'pointer',
              padding: '14px',
            }}
          >
            {submitting ? 'Screening CV...' : 'Submit CV &amp; Begin Scan'}
          </button>

          {submitting && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                border: '3px solid var(--border-light)',
                borderTopColor: 'hsl(var(--accent-blue))',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }} />
              <style dangerouslySetInnerHTML={{__html: `@keyframes spin { to { transform: rotate(360deg); } }`}} />
              <p style={{ fontSize: '0.9rem', color: 'hsl(var(--accent-blue))', fontWeight: 600 }}>{statusMessage}</p>
            </div>
          )}
        </form>
      ) : (
        /* Screening Result display */
        <div className="glass-panel" style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '24px' }}>
          {result.status === 'interview_ready' ? (
            <>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', color: 'hsl(var(--color-success))', justifyContent: 'center' }}>
                <ShieldCheck size={36} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>CV screening passed successfully!</h2>
                <p style={{ color: 'hsl(var(--text-secondary))', maxWidth: '500px', margin: '0 auto' }}>
                  Congratulations! Your CV keyword matching score is <strong>{result.cv_score}%</strong> (requires {job.score_threshold}%).
                  A custom automated technical Q&amp;A interview has been unlocked.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <Link href={`/candidate/interview/${result.id}`} className="button-primary pulsing-glow" style={{ padding: '12px 24px' }}>
                  Start Technical Interview
                </Link>
                <Link href="/candidate" className="button-secondary" style={{ padding: '12px 24px' }}>
                  Go to Dashboard
                </Link>
              </div>
            </>
          ) : (
            <>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyCenter: 'center', color: 'hsl(var(--color-danger))', justifyContent: 'center' }}>
                <X size={36} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>CV screening did not pass</h2>
                <p style={{ color: 'hsl(var(--text-secondary))', maxWidth: '500px', margin: '0 auto' }}>
                  Your CV matched <strong>{result.cv_score}%</strong> of the required keywords, which is below the position's minimum requirement of <strong>{job.score_threshold}%</strong>.
                </p>
                <div style={{
                  background: 'hsla(0, 0%, 100%, 0.02)',
                  border: '1px solid var(--border-light)',
                  padding: '16px',
                  borderRadius: '8px',
                  textAlign: 'left',
                  marginTop: '20px',
                  fontSize: '0.85rem',
                }}>
                  <p style={{ fontWeight: 600, color: 'hsl(var(--color-danger))', marginBottom: '8px' }}>Feedback Details:</p>
                  <p style={{ color: 'hsl(var(--text-secondary))' }}>{result.feedback}</p>
                </div>
              </div>
              <Link href="/candidate" className="button-secondary" style={{ marginTop: '12px', padding: '12px 24px' }}>
                Back to Dashboard
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
