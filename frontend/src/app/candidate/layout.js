'use client';

import React from 'react';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Navbar from '../../components/common/Navbar';

export default function CandidateLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Navbar />
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '24px',
      }}>
        {children}
      </div>
    </ProtectedRoute>
  );
}
export { CandidateLayout };
