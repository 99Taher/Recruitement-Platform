'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Send, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function CandidateInterviewPage() {
  const params = useParams();
  const router = useRouter();
  const applicationId = params?.id;

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!applicationId) return;

    async function fetchQuestions() {
      try {
        setLoading(true);
        setError('');
        const data = await api.get(`/api/interview/${applicationId}/questions`);
        setQuestions(data.questions || []);
      } catch (err) {
        setError(err.message || 'Unable to load interview questions.');
      } finally {
        setLoading(false);
      }
    }

    fetchQuestions();
  }, [applicationId]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const unanswered = questions.filter((q) => !String(answers[q.id] || '').trim());
    if (unanswered.length) {
      setError(`Please answer all questions before submitting. Missing ${unanswered.length}.`);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        answers: questions.map((q) => ({
          question_id: q.id,
          answer: answers[q.id] || '',
        })),
      };

      await api.post(`/api/interview/${applicationId}/submit`, payload);
      setSuccess('Your interview answers were submitted successfully.');
      setTimeout(() => router.push('/candidate'), 1200);
    } catch (err) {
      setError(err.message || 'Unable to submit interview answers.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
        <p>Loading technical interview questions...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px 20px 60px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <Link href="/candidate" className="button-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Technical Interview</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.95rem' }}>
            Answer each question carefully. Your responses will be evaluated by the AI agent.
          </p>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: '16px', padding: '14px 16px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', color: 'hsl(var(--color-danger))', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={{ marginBottom: '16px', padding: '14px 16px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: 'hsl(var(--color-success))', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {questions.length === 0 ? (
          <p style={{ color: 'hsl(var(--text-muted))' }}>No interview questions are available for this application yet.</p>
        ) : (
          questions.map((q, index) => (
            <div key={q.id} style={{ border: '1px solid var(--border-light)', borderRadius: '12px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{index + 1}. {q.question}</h3>
                <span style={{ fontSize: '0.77rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'hsl(var(--accent-blue))' }}>
                  {q.type}
                </span>
              </div>
              {q.options && q.options.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {q.options.map((option, optIndex) => (
                    <label key={optIndex} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.95rem' }}>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={option}
                        checked={answers[q.id] === option}
                        onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  rows={5}
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  placeholder="Type your answer here..."
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border-medium)', background: 'rgba(255,255,255,0.03)', color: 'inherit' }}
                />
              )}
            </div>
          ))
        )}

        <button type="submit" disabled={submitting || questions.length === 0} className="button-primary" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: submitting || questions.length === 0 ? 0.7 : 1 }}>
          <Send size={16} />
          {submitting ? 'Submitting answers...' : 'Submit Interview'}
        </button>
      </form>
    </div>
  );
}
