'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Save, Sparkles, X, Plus } from 'lucide-react';
import Link from 'next/link';

export default function NewJobPage() {
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [threshold, setThreshold] = useState(50);
  
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState([]);
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle keyword tag operations
  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim().toLowerCase();
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed]);
      setKeywordInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleRemoveKeyword = (index) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (keywords.length === 0) {
      setError('Please add at least one required keyword for CV parsing.');
      return;
    }
    
    setError('');
    setSubmitting(true);

    try {
      await api.post('/api/admin/jobs', {
        title,
        description,
        requirements: requirements || null,
        keywords,
        score_threshold: parseFloat(threshold),
      });
      router.push('/admin');
    } catch (err) {
      setError(err.message || 'Failed to create job posting');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Back Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link href="/admin" className="button-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>New Job Posting</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem' }}>Configure role profile, mandatory CV keywords, and passing standards</p>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '12px 16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '8px',
          color: 'hsl(var(--color-danger))',
          fontSize: '0.9rem',
        }}>
          {error}
        </div>
      )}

      {/* Configuration Form */}
      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Job Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Senior Frontend Engineer"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Role Description</label>
          <textarea
            required
            rows={5}
            placeholder="Outline daily duties, team context, and tech stack stack details..."
            className="input-field"
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Minimum Requirements (Optional)</label>
          <textarea
            rows={3}
            placeholder="Degrees, certifications, or specific years of experience..."
            className="input-field"
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
        </div>

        {/* Dynamic Tag Input for Keywords */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>CV Screening Keywords</label>
            <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Used by AI to score incoming CVs</span>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Type keyword (e.g. react) and press Enter or comma"
              className="input-field"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              className="button-secondary"
              style={{ padding: '12px 16px' }}
            >
              <Plus size={18} />
            </button>
          </div>
          {keywords.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '12px',
              background: 'hsla(0, 0%, 100%, 0.03)',
              borderRadius: '8px',
              border: '1px dashed var(--border-light)',
              marginTop: '8px',
            }}>
              {keywords.map((kw, idx) => (
                <span
                  key={idx}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(59, 130, 246, 0.15)',
                    color: 'hsl(var(--accent-blue))',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                  }}
                >
                  {kw}
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Passing Score Threshold Slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Minimum CV Passing Threshold</label>
            <span style={{
              fontSize: '1rem',
              fontWeight: 800,
              color: 'hsl(var(--accent-blue))',
              background: 'rgba(59, 130, 246, 0.1)',
              padding: '2px 10px',
              borderRadius: '12px',
            }}>
              {threshold}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            style={{
              width: '100%',
              height: '6px',
              background: 'hsl(var(--bg-tertiary))',
              borderRadius: '3px',
              cursor: 'pointer',
              accentColor: 'hsl(var(--accent-blue))',
            }}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value))}
          />
          <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
            Candidates must match at least this percentage of keywords to unlock the AI technical interview stage.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="button-primary"
          style={{
            marginTop: '12px',
            justifyContent: 'center',
            opacity: submitting ? 0.7 : 1,
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          <Save size={18} />
          {submitting ? 'Creating Position...' : 'Publish Job Posting'}
        </button>
      </form>
    </div>
  );
}

