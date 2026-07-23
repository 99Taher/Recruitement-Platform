'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Briefcase, ArrowRight, Clipboard, HelpCircle, Star, ShieldAlert, Award } from 'lucide-react';

export default function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchApplications() {
      try {
        const data = await api.get('/api/candidate/applications');
        setApplications(data);
      } catch (err) {
        console.error('Error fetching applications', err);
      } finally {
        setLoading(false);
      }
    }
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <p>Loading your applications...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Banner */}
      <div className="glass-panel" style={{
        padding: '40px',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(156, 64, 255, 0.05) 100%)',
        border: '1px solid rgba(59, 130, 246, 0.15)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '24px',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '600px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Your Recruitment Portal</h1>
          <p style={{ color: 'hsl(var(--text-secondary))' }}>
            Track application pipeline stages, review AI feedback, and participate in technical screening questionnaires.
          </p>
        </div>
        <Link href="/candidate/jobs" className="button-primary" style={{ padding: '14px 28px' }}>
          Browse Positions
          <ArrowRight size={18} />
        </Link>
      </div>

      {/* Applications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>Your Applications</h2>

        {applications.length === 0 ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
            <Briefcase size={40} style={{ color: 'hsl(var(--text-muted))', marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No applications yet</h3>
            <p style={{ color: 'hsl(var(--text-muted))', marginBottom: '20px' }}>You haven't applied to any job postings.</p>
            <Link href="/candidate/jobs" className="button-primary">
              Find a Job
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {applications.map((app) => (
              <div key={app.id} className="glass-panel" style={{
                padding: '24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '20px',
              }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '10px',
                    background: 'hsla(0, 0%, 100%, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'hsl(var(--accent-blue))',
                    border: '1px solid var(--border-light)',
                  }}>
                    <Briefcase size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '4px' }}>{app.job_title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
                      Applied on: {new Date(app.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  {/* Status Badge */}
                  <span style={{
                    fontSize: '0.8rem',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    background: app.status === 'completed' ? 'rgba(16, 185, 129, 0.15)' :
                                app.status === 'rejected' ? 'rgba(239, 68, 68, 0.15)' :
                                app.status === 'interview_ready' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    color: app.status === 'completed' ? 'hsl(var(--color-success))' :
                           app.status === 'rejected' ? 'hsl(var(--color-danger))' :
                           app.status === 'interview_ready' ? 'hsl(var(--accent-blue))' : 'hsl(var(--color-warning))',
                  }}>
                    {app.status.replace('_', ' ')}
                  </span>

                  {/* Actions */}
                  {app.status === 'interview_ready' && (
                    <Link href={`/candidate/interview/${app.id}`} className="button-primary pulsing-glow" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                      <HelpCircle size={16} />
                      Start Technical Interview
                    </Link>
                  )}

                  {app.status === 'interview_submitted' && (
                    <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-muted))', fontStyle: 'italic' }}>
                      Evaluating answers...
                    </span>
                  )}

                  {app.status === 'completed' && (
                    <Link href={`/admin/candidates/${app.id}`} className="button-secondary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                      <Award size={16} />
                      View Final Score
                    </Link>
                  )}

                  {app.status === 'rejected' && (
                    <span style={{ fontSize: '0.9rem', color: 'hsl(var(--color-danger))', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldAlert size={16} />
                      Not Selected
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

