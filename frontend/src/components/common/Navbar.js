'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User as UserIcon, Briefcase } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="glass-panel" style={{
      margin: '16px auto',
      maxWidth: '1200px',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: '16px',
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Briefcase size={28} className="gradient-text" style={{ strokeWidth: 2.5 }} />
        <Link href="/" style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-family-title)' }}>
          Aura<span className="gradient-text">Hire</span>
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {user ? (
          <>
            <Link 
              href={user.role === 'admin' ? '/admin' : '/candidate'} 
              style={{ 
                fontSize: '0.95rem', 
                fontWeight: 500, 
                color: 'hsl(var(--text-secondary))' 
              }}
            >
              Dashboard
            </Link>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'hsla(0, 0%, 100%, 0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-light)' }}>
              <UserIcon size={16} style={{ color: 'hsl(var(--accent-blue))' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.full_name}</span>
              <span style={{ 
                fontSize: '0.75rem', 
                textTransform: 'uppercase', 
                background: user.role === 'admin' ? 'rgba(156, 64, 255, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                color: user.role === 'admin' ? 'hsl(var(--accent-purple))' : 'hsl(var(--accent-blue))',
                padding: '2px 8px',
                borderRadius: '12px',
                fontWeight: 700
              }}>
                {user.role}
              </span>
            </div>

            <button 
              onClick={logout} 
              className="button-secondary" 
              style={{ padding: '8px 16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <LogOut size={16} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="button-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Login
            </Link>
            <Link href="/auth/register" className="button-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
