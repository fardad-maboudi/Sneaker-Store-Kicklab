import { useContext } from 'react';
import { AdminAuthContext } from '@/lib/admin-auth-store';

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
