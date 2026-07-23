'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { ArrowLeft, Briefcase, FilePlus, Target, Tag } from 'lucide-react';

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJobs() {
      try {
        const data = await api.get('/api/candidate/jobs');
        setJobs(data);
      } catch (err) {
        console.error('Error fetching jobs', err);
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <p>Loading jobs...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link href="/candidate" className="button-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Available Positions</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem' }}>Browse active job postings, check mandatory keyword targets, and submit your application</p>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
          <Briefcase size={40} style={{ color: 'hsl(var(--text-muted))', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No positions available</h3>
          <p style={{ color: 'hsl(var(--text-muted))' }}>Check back later for new openings.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
          {jobs.map((job) => (
            <div key={job.id} className="glass-panel" style={{
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
              height: '100%',
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{job.title}</h3>
                
                <p style={{
                  fontSize: '0.9rem',
                  color: 'hsl(var(--text-secondary))',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {job.description}
                </p>

                {job.requirements && (
                  <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontStyle: 'italic' }}>
                    Requirements: {job.requirements}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                {/* Score threshold info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <Target size={16} style={{ color: 'hsl(var(--accent-blue))' }} />
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>CV Keywords Screen Standard:</span>
                  <span style={{ fontWeight: 700, color: 'hsl(var(--text-primary))' }}>{job.score_threshold}% Match</span>
                </div>

                {/* Keywords list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
                    <Tag size={14} style={{ color: 'hsl(var(--accent-purple))' }} />
                    <span>CV Screening Keywords:</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {job.keywords?.map((kw, i) => (
                      <span key={i} style={{ fontSize: '0.75rem', background: 'hsla(0, 0%, 100%, 0.05)', color: 'hsl(var(--text-secondary))', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <Link href={`/candidate/apply/${job.id}`} className="button-primary" style={{ marginTop: '8px', width: '100%', justifyContent: 'center' }}>
                  <FilePlus size={16} />
                  Apply &amp; Upload CV
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

