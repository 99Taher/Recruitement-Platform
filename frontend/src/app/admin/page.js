'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Plus, Briefcase, Users, CheckCircle, Percent, Eye, FileText, ChevronRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const statsData = await api.get('/api/admin/dashboard/stats');
        setStats(statsData);

        const jobsData = await api.get('/api/admin/jobs');
        setJobs(jobsData);
        if (jobsData.length > 0) {
          setSelectedJobId(jobsData[0].id);
        }
      } catch (err) {
        console.error('Error fetching admin data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;

    async function fetchCandidates() {
      setLoadingCandidates(true);
      try {
        const data = await api.get(`/api/admin/jobs/${selectedJobId}/candidates`);
        setCandidates(data);
      } catch (err) {
        console.error('Error fetching candidates', err);
      } finally {
        setLoadingCandidates(false);
      }
    }
    fetchCandidates();
  }, [selectedJobId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>Admin Dashboard</h1>
          <p style={{ color: 'hsl(var(--text-secondary))' }}>Overview of active recruitment drives &amp; screening pipelines</p>
        </div>
        <Link href="/admin/jobs/new" className="button-primary">
          <Plus size={18} />
          Create Job Post
        </Link>
      </div>

      {/* Aggregate Stats Cards */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
        }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--accent-blue))' }}>
              <Briefcase size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Active Jobs</p>
              <h3 style={{ fontSize: '1.6rem' }}>{stats.active_jobs} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'hsl(var(--text-muted))' }}>/ {stats.total_jobs}</span></h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(156, 64, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--accent-purple))' }}>
              <Users size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Total Applicants</p>
              <h3 style={{ fontSize: '1.6rem' }}>{stats.total_candidates}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--color-success))' }}>
              <CheckCircle size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Passed Screening</p>
              <h3 style={{ fontSize: '1.6rem' }}>{stats.passed_cv_screening}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(236, 72, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--accent-pink))' }}>
              <Percent size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Pass Rate</p>
              <h3 style={{ fontSize: '1.6rem' }}>{stats.pass_rate}%</h3>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Jobs List on left, Selected Job Candidates on right */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '24px',
        alignItems: 'start',
      }}>
        {/* Left Column: Job Posts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Positions</h2>
          {jobs.length === 0 ? (
            <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
              <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem' }}>No job posts created yet.</p>
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job.id}
                onClick={() => setSelectedJobId(job.id)}
                className="glass-card"
                style={{
                  padding: '16px',
                  cursor: 'pointer',
                  borderLeft: selectedJobId === job.id ? '4px solid hsl(var(--accent-blue))' : '1px solid var(--border-light)',
                  background: selectedJobId === job.id ? 'hsla(var(--bg-secondary), 0.9)' : 'hsla(var(--bg-secondary), 0.4)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{job.title}</h3>
                  <span style={{
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: job.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: job.status === 'active' ? 'hsl(var(--color-success))' : 'hsl(var(--color-danger))',
                    fontWeight: 700
                  }}>
                    {job.status}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginBottom: '12px' }}>
                  Threshold: {job.score_threshold}% | Keywords: {job.keywords.length}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
                    {job.candidate_count || 0} applications
                  </span>
                  <ChevronRight size={16} style={{ color: 'hsl(var(--text-muted))' }} />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: Candidate List for selected job */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Candidates</h2>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-muted))' }}>
              {jobs.find(j => j.id === selectedJobId)?.title || ''}
            </span>
          </div>

          {loadingCandidates ? (
            <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
              <p>Loading candidates...</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'hsl(var(--text-muted))' }}>No candidates have applied to this position yet.</p>
            </div>
          ) : (
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', background: 'hsla(var(--bg-tertiary), 0.5)' }}>
                    <th style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Candidate</th>
                    <th style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>CV Score</th>
                    <th style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Interview Score</th>
                    <th style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Final Score</th>
                    <th style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '16px 20px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((app) => (
                    <tr key={app.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{app.candidate_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{app.candidate_email}</div>
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: 600 }}>
                        {app.cv_score !== null ? `${app.cv_score}%` : 'N/A'}
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: 600 }}>
                        {app.interview_score !== null ? `${app.interview_score}%` : 'N/A'}
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: 700, color: 'hsl(var(--accent-blue))' }}>
                        {app.final_score !== null ? `${app.final_score}%` : 'N/A'}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontWeight: 700,
                          textTransform: 'capitalize',
                          background: app.status === 'completed' ? 'rgba(16, 185, 129, 0.15)' :
                                      app.status === 'rejected' ? 'rgba(239, 68, 68, 0.15)' :
                                      app.status === 'interview_ready' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: app.status === 'completed' ? 'hsl(var(--color-success))' :
                                 app.status === 'rejected' ? 'hsl(var(--color-danger))' :
                                 app.status === 'interview_ready' ? 'hsl(var(--accent-blue))' : 'hsl(var(--color-warning))'
                        }}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        {app.status !== 'pending' && app.status !== 'cv_analyzed' && (
                          <Link href={`/admin/candidates/${app.id}`} className="button-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Eye size={14} />
                            Review
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

