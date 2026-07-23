'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login');
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect to their respective dashboards
        if (user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/candidate');
        }
      }
    }
  }, [user, loading, router, allowedRoles]);

  if (loading || !user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '16px',
        backgroundColor: 'hsl(var(--bg-primary))',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--border-light)',
          borderTopColor: 'hsl(var(--accent-blue))',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}} />
        <p style={{ color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>Authenticating...</p>
      </div>
    );
  }

  return children;
}
export { ProtectedRoute };
