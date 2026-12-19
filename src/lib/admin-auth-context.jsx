import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_DEMO_CREDENTIALS, AdminAuthContext } from '@/lib/admin-auth-store';
import { extractJoorchinError, joorchinAdminClient } from '@/lib/joorchin';

const ADMIN_STORAGE_KEY = 'kicklab_admin_session';

function readStoredAdmin() {
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStoredAdmin(session) {
  try {
    if (session) {
      window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function normalizeStaffSession(user, fallbackPhone = '') {
  return {
    id: user?._id || user?.id || 'staff',
    name: user?.fullName || user?.name || 'مدیر فروشگاه',
    phone: user?.phoneNumber || user?.phone || fallbackPhone,
    email: user?.email || '',
    role: user?.role || 'مدیر فروشگاه',
    isServerSession: true,
    loggedInAt: new Date().toISOString(),
  };
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(readStoredAdmin);
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(joorchinAdminClient.auth.getSession()?.access_token),
  );

  useEffect(() => {
    const tokens = joorchinAdminClient.auth.getSession();
    if (!tokens?.access_token) {
      return undefined;
    }

    let cancelled = false;
    joorchinAdminClient.auth
      .me()
      .then((me) => {
        if (cancelled) return;
        const session = normalizeStaffSession(me, admin?.phone);
        setAdmin(session);
        saveStoredAdmin(session);
      })
      .catch(() => {
        if (cancelled) return;
        // If token is invalid/expired and refresh failed, clear server session unless local demo
        if (admin?.isServerSession) {
          setAdmin(null);
          saveStoredAdmin(null);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestStaffOtp = useCallback(async (phone) => {
    try {
      await joorchinAdminClient.auth.requestStaffOtp(phone);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: extractJoorchinError(err, 'ارسال کد تایید به شماره مدیر ناموفق بود.'),
      };
    }
  }, []);

  const loginAdminWithOtp = useCallback(async (phone, otpCode) => {
    try {
      const res = await joorchinAdminClient.auth.loginStaffViaPhoneOtp(phone, otpCode);
      let me = res?.user;
      if (!me) {
        try {
          me = await joorchinAdminClient.auth.me();
        } catch {
          me = null;
        }
      }
      const session = normalizeStaffSession(me, phone);
      setAdmin(session);
      saveStoredAdmin(session);
      return { ok: true, admin: session };
    } catch (err) {
      return {
        ok: false,
        error: extractJoorchinError(err, 'کد تایید نامعتبر است یا دسترسی مدیر وجود ندارد.'),
      };
    }
  }, []);

  const loginAdminWithPassword = useCallback(async (phone, password) => {
    try {
      let res = null;
      try {
        res = await joorchinAdminClient.auth.loginStaffWithPassword(phone, password);
      } catch (staffErr) {
        // Fallback to Joorchin Studio owner account login (same as migrate.mjs)
        const platRes = await joorchinAdminClient.platform.auth.loginWithPassword(phone, password);
        if (!platRes?.token) {
          throw staffErr;
        }
        joorchinAdminClient.setToken(platRes.token);
        res = platRes;
      }

      let me = res?.user;
      if (!me) {
        try {
          me = await joorchinAdminClient.auth.me();
        } catch {
          try {
            me = await joorchinAdminClient.platform.auth.getProfile();
          } catch {
            me = null;
          }
        }
      }
      const session = normalizeStaffSession(me, phone);
      setAdmin(session);
      saveStoredAdmin(session);
      return { ok: true, admin: session };
    } catch (err) {
      return {
        ok: false,
        error: extractJoorchinError(err, 'شماره موبایل یا رمز عبور مدیریت اشتباه است.'),
      };
    }
  }, []);

  const loginDemoAdmin = useCallback(() => {
    const session = {
      id: 'demo-admin',
      name: ADMIN_DEMO_CREDENTIALS.name,
      email: ADMIN_DEMO_CREDENTIALS.email,
      role: `${ADMIN_DEMO_CREDENTIALS.role} (دمو محلی)`,
      isServerSession: false,
      loggedInAt: new Date().toISOString(),
    };
    setAdmin(session);
    saveStoredAdmin(session);
    return { ok: true, admin: session };
  }, []);

  const logoutAdmin = useCallback(async () => {
    const wasServer = Boolean(admin?.isServerSession);
    setAdmin(null);
    saveStoredAdmin(null);
    if (wasServer) {
      try {
        await joorchinAdminClient.auth.logout('/admin/login');
      } catch {
        // ignore network errors during logout
      }
    }
  }, [admin?.isServerSession]);

  const value = useMemo(
    () => ({
      admin,
      checkingSession,
      isAdminAuthenticated: Boolean(admin),
      isServerAuthenticated: Boolean(admin?.isServerSession),
      requestStaffOtp,
      loginAdminWithOtp,
      loginAdminWithPassword,
      loginDemoAdmin,
      logoutAdmin,
    }),
    [
      admin,
      checkingSession,
      requestStaffOtp,
      loginAdminWithOtp,
      loginAdminWithPassword,
      loginDemoAdmin,
      logoutAdmin,
    ],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
