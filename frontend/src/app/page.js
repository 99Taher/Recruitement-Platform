'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '../components/common/Navbar';
import { ArrowRight, Brain, CheckCircle, FileText, Send, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <>
      <Navbar />
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '60px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '80px',
      }}>
        {/* Hero Section */}
        <section style={{
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          padding: '40px 0',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(59, 130, 246, 0.1)',
            padding: '8px 16px',
            borderRadius: '99px',
            color: 'hsl(var(--accent-blue))',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}>
            <Sparkles size={16} />
            <span>AI-Driven Talent Acquisition</span>
          </div>

          <h1 style={{
            fontSize: '4rem',
            lineHeight: 1.1,
            fontWeight: 800,
            maxWidth: '800px',
            fontFamily: 'var(--font-family-title)',
          }}>
            Screen Candidates & Conduct Interviews <span className="gradient-text">Automatically</span>
          </h1>

          <p style={{
            fontSize: '1.25rem',
            color: 'hsl(var(--text-secondary))',
            maxWidth: '640px',
          }}>
             AuraHire uses LangGraph and Ollama AI agents to parse CVs, score key matches, and conduct form-based structured interviews.
          </p>

          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <Link href="/auth/register" className="button-primary" style={{ fontSize: '1.1rem', padding: '14px 32px' }}>
              Get Started Free
              <ArrowRight size={20} />
            </Link>
            <Link href="/auth/login" className="button-secondary" style={{ fontSize: '1.1rem', padding: '14px 32px' }}>
              Sign In
            </Link>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}>
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'rgba(59, 130, 246, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--accent-blue))',
            }}>
              <FileText size={24} />
            </div>
            <h3 style={{ fontSize: '1.5rem' }}>CV Keyword Matching</h3>
            <p>
              Recruiters set mandatory keyword targets. The AI parsing node scans candidate CVs (PDF/DOCX) using fuzzy matching to calculate a preliminary match percentage.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'rgba(156, 64, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--accent-purple))',
            }}>
              <Brain size={24} />
            </div>
            <h3 style={{ fontSize: '1.5rem' }}>Automated Q&A Interview</h3>
            <p>
              Candidates clearing the 50% CV match receive custom-generated technical, soft skill, and QCM questions tailored to the job post and their background.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--color-success))',
            }}>
              <CheckCircle size={24} />
            </div>
            <h3 style={{ fontSize: '1.5rem' }}>Automated Agent Scoring</h3>
            <p>
              The LangGraph AI agent evaluates candidate responses on a scale from 0 to 10 with itemized feedbacks, calculating a weighted final score for recruiter review.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer style={{
          borderTop: '1px solid var(--border-light)',
          paddingTop: '32px',
          textAlign: 'center',
          color: 'hsl(var(--text-muted))',
          fontSize: '0.9rem',
        }}>
          &copy; {new Date().getFullYear()} AuraHire. Powered by LangGraph &amp; Ollama.
        </footer>
      </main>
    </>
  );
}
