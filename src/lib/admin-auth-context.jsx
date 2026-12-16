import { useCallback, useMemo, useState } from 'react';
import { ADMIN_DEMO_CREDENTIALS, AdminAuthContext } from '@/lib/admin-auth-store';

const ADMIN_STORAGE_KEY = 'kicklab_admin_session';

function readStoredAdmin() {
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(readStoredAdmin);

  const loginAdmin = useCallback((identifier, password) => {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    const validIds = [ADMIN_DEMO_CREDENTIALS.email, 'admin'];
    if (!validIds.includes(cleanId) || cleanPass !== ADMIN_DEMO_CREDENTIALS.password) {
      return {
        ok: false,
        error: 'نام کاربری یا رمز عبور مدیریت اشتباه است.',
      };
    }

    const session = {
      name: ADMIN_DEMO_CREDENTIALS.name,
      email: ADMIN_DEMO_CREDENTIALS.email,
      role: ADMIN_DEMO_CREDENTIALS.role,
      loggedInAt: new Date().toISOString(),
    };
    setAdmin(session);
    try {
      window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore storage errors
    }
    return { ok: true, admin: session };
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdmin(null);
    try {
      window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAdminAuthenticated: Boolean(admin),
      loginAdmin,
      logoutAdmin,
    }),
    [admin, loginAdmin, logoutAdmin],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
