'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, User as UserIcon, Mail, Star, FileText, Check, X, Clipboard, Brain, FileCheck } from 'lucide-react';

export default function CandidateReviewPage() {
  const router = useRouter();
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      try {
        const appData = await api.get(`/api/admin/candidates/${id}`);
        setApplication(appData);

        // Fetch interview results
        const interviewData = await api.get(`/api/interview/${id}/results`);
        setInterview(interviewData);
      } catch (err) {
        console.error('Error fetching review data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <p>Loading candidate analysis...</p>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <p>Candidate application not found.</p>
        <Link href="/admin" className="button-secondary" style={{ marginTop: '16px' }}>
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link href="/admin" className="button-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Candidate Evaluation</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem' }}>Detailed breakdown of CV keyword scores and interactive interview transcripts</p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '24px',
        alignItems: 'start',
      }}>
        {/* Left Column: Profile Card & Score Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Candidate Meta Info */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, hsl(var(--accent-blue)), hsl(var(--accent-purple)))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1.4rem',
              }}>
                {application.candidate_name ? application.candidate_name.charAt(0).toUpperCase() : 'C'}
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{application.candidate_name}</h3>
                <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>Applied to: {application.job_title}</p>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Mail size={16} style={{ color: 'hsl(var(--text-muted))' }} />
                <span style={{ color: 'hsl(var(--text-secondary))' }}>{application.candidate_email}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Clipboard size={16} style={{ color: 'hsl(var(--text-muted))' }} />
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Status: {application.status.replace('_', ' ')}</span>
              </div>
            </div>
          </div>

          {/* Core Scoring Breakdown */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Score Summary</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px', fontWeight: 600 }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>CV Keyword Match</span>
                  <span>{application.cv_score}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'hsl(var(--bg-tertiary))', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${application.cv_score}%`, height: '100%', background: 'hsl(var(--accent-blue))', borderRadius: '3px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px', fontWeight: 600 }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>AI Technical Interview</span>
                  <span>{application.interview_score || 0}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'hsl(var(--bg-tertiary))', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${application.interview_score || 0}%`, height: '100%', background: 'hsl(var(--accent-purple))', borderRadius: '3px' }} />
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginTop: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', marginBottom: '6px', fontWeight: 700 }}>
                  <span>Final Composite Score</span>
                  <span className="gradient-text" style={{ fontSize: '1.25rem' }}>{application.final_score || 0}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'hsl(var(--bg-tertiary))', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${application.final_score || 0}%`, height: '100%', background: 'linear-gradient(90deg, hsl(var(--accent-blue)), hsl(var(--accent-purple)))', borderRadius: '4px' }} />
                </div>
              </div>
            </div>

            <div style={{
              marginTop: '8px',
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              fontWeight: 700,
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              background: interview?.final_decision === 'accepted' ? 'rgba(16, 185, 129, 0.1)' :
                          interview?.final_decision === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              color: interview?.final_decision === 'accepted' ? 'hsl(var(--color-success))' :
                     interview?.final_decision === 'rejected' ? 'hsl(var(--color-danger))' : 'hsl(var(--color-warning))',
              border: '1px solid',
              borderColor: interview?.final_decision === 'accepted' ? 'rgba(16, 185, 129, 0.2)' :
                           interview?.final_decision === 'rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
            }}>
              AI Decision: {interview?.final_decision || 'under review'}
            </div>
          </div>

          {/* Keywords Match List */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Keywords Matching Analysis</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--color-success))' }}>Matched ({application.found_keywords?.length || 0})</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {application.found_keywords?.map((kw, i) => (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: 'hsl(var(--color-success))', padding: '2px 8px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <Check size={10} />
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--color-danger))' }}>Missing ({application.missing_keywords?.length || 0})</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {application.missing_keywords?.map((kw, i) => (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'hsl(var(--color-danger))', padding: '2px 8px', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <X size={10} />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Interview Transcripts & Answer Evaluations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Agent Feedback Summary */}
          {application.feedback && (
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Brain size={18} style={{ color: 'hsl(var(--accent-purple))' }} />
                AI Agent Feedback Summary
              </h3>
              <pre style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
                color: 'hsl(var(--text-secondary))',
                background: 'hsla(0, 0%, 100%, 0.02)',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid var(--border-light)',
                lineHeight: 1.5,
              }}>
                {application.feedback.split('Interview Performance:')[0]}
              </pre>
            </div>
          )}

          {/* Q&A Evaluations */}
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Interview Transcript &amp; Evaluation</h2>
          
          {interview?.questions?.map((q, idx) => {
            const answerObj = interview.answers?.find(a => a.question_id === q.id);
            const evalObj = interview.evaluations?.find(e => e.question_id === q.id);
            
            return (
              <div key={q.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Question Info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 800,
                      alignSelf: 'start',
                      background: q.type === 'technical' ? 'rgba(59, 130, 246, 0.15)' :
                                  q.type === 'qcm' ? 'rgba(236, 72, 153, 0.15)' : 'rgba(156, 64, 255, 0.15)',
                      color: q.type === 'technical' ? 'hsl(var(--accent-blue))' :
                             q.type === 'qcm' ? 'hsl(var(--accent-pink))' : 'hsl(var(--accent-purple))'
                    }}>
                      {q.type}
                    </span>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Q{idx + 1}: {q.question}</h4>
                  </div>
                  
                  {evalObj && (
                    <span style={{
                      fontSize: '1rem',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: '8px',
                      background: evalObj.score >= 7 ? 'rgba(16, 185, 129, 0.15)' :
                                  evalObj.score >= 4 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: evalObj.score >= 7 ? 'hsl(var(--color-success))' :
                             evalObj.score >= 4 ? 'hsl(var(--color-warning))' : 'hsl(var(--color-danger))',
                    }}>
                      {evalObj.score}/10
                    </span>
                  )}
                </div>

                {/* Candidate Answer */}
                <div style={{
                  padding: '14px',
                  borderRadius: '8px',
                  background: 'hsla(0, 0%, 100%, 0.03)',
                  borderLeft: '3px solid var(--border-medium)',
                  fontSize: '0.9rem',
                }}>
                  <p style={{ fontWeight: 600, fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginBottom: '4px' }}>CANDIDATE ANSWER:</p>
                  <p style={{ color: 'hsl(var(--text-primary))', whiteSpace: 'pre-wrap' }}>{answerObj?.answer || 'No answer provided'}</p>
                </div>

                {/* AI Evaluation */}
                {evalObj && (
                  <div style={{
                    padding: '14px',
                    borderRadius: '8px',
                    background: 'rgba(156, 64, 255, 0.04)',
                    border: '1px solid rgba(156, 64, 255, 0.1)',
                    fontSize: '0.9rem',
                  }}>
                    <p style={{ fontWeight: 600, fontSize: '0.8rem', color: 'hsl(var(--accent-purple))', marginBottom: '4px' }}>AI EVALUATION FEEDBACK:</p>
                    <p style={{ color: 'hsl(var(--text-secondary))' }}>{evalObj.feedback}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
