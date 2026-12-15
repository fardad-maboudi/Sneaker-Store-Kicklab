import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from '@/lib/auth-store';
import { IMAGES } from '@/data/kicklab';

const STORAGE_KEY = 'kicklab_user_session';

const DEFAULT_ORDERS = [
  {
    id: 'KL-1405-8841',
    date: '۲۲ آذر ۱۴۰۵',
    status: 'تحویل‌شده',
    statusTone: 'success',
    total: '۲۹,۹۹۰,۰۰۰ تومان',
    items: [
      {
        title: "Air Jordan 1 Low 'Reversed Bred'",
        size: '42',
        qty: 1,
        img: IMAGES.heroJordanBred,
      },
    ],
  },
  {
    id: 'KL-1405-8904',
    date: '۲۵ آذر ۱۴۰۵',
    status: 'در حال کارشناسی و ارسال',
    statusTone: 'primary',
    total: '۲۸,۹۹۰,۰۰۰ تومان',
    items: [
      {
        title: 'New Balance 9060 — Grey Matter',
        size: '43',
        qty: 1,
        img: IMAGES.nb9060,
      },
    ],
  },
];

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback((payload) => {
    const nextUser = {
      name: (payload?.name || '').trim() || 'آرمان کریمی',
      phone: (payload?.phone || '').trim() || '09124802210',
      email: (payload?.email || '').trim() || 'arman@kicklab.ir',
      city: payload?.city || 'تهران',
      address: payload?.address || 'تهران، خیابان فرشته، مجتمع نماد، واحد ۱۲',
      shoeSize: payload?.shoeSize || '42',
      memberSince: 'آذر ۱۴۰۵',
    };
    setUser(nextUser);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore storage errors
    }
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateProfile = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      orders: DEFAULT_ORDERS,
      login,
      logout,
      updateProfile,
    }),
    [user, login, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
