import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from '@/lib/auth-store';
import { IMAGES } from '@/data/kicklab';

const STORAGE_KEY = 'kicklab_user_session';
const ADDRESSES_STORAGE_KEY = 'kicklab_user_addresses';

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    title: 'منزل',
    recipient: 'آرمان کریمی',
    phone: '09124802210',
    city: 'تهران',
    addressLine: 'تهران، خیابان فرشته، مجتمع نماد، واحد ۱۲',
    postalCode: '1965813411',
    isDefault: true,
  },
  {
    id: 'addr-2',
    title: 'محل کار',
    recipient: 'آرمان کریمی',
    phone: '09124802210',
    city: 'تهران',
    addressLine: 'تهران، بلوار نلسون ماندلا (جردن)، نبش کوچه آرش، پلاک ۴۴',
    postalCode: '1917745112',
    isDefault: false,
  },
];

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

function readStoredAddresses() {
  try {
    const raw = window.localStorage.getItem(ADDRESSES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_ADDRESSES;
  } catch {
    return DEFAULT_ADDRESSES;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [addresses, setAddresses] = useState(readStoredAddresses);

  const persistAddresses = useCallback((next) => {
    setAddresses(next);
    try {
      window.localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const login = useCallback((payload) => {
    const nextUser = {
      name: (payload?.name || '').trim() || 'آرمان کریمی',
      phone: (payload?.phone || '').trim() || '09124802210',
      email: (payload?.email || '').trim() || 'arman@kicklab.ir',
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

  const addAddress = useCallback(
    (addr) => {
      const id = `addr-${Date.now()}`;
      const shouldBeDefault = addr.isDefault || addresses.length === 0;
      const base = shouldBeDefault
        ? addresses.map((a) => ({ ...a, isDefault: false }))
        : addresses;
      persistAddresses([...base, { ...addr, id, isDefault: shouldBeDefault }]);
    },
    [addresses, persistAddresses],
  );

  const updateAddress = useCallback(
    (id, patch) => {
      const next = addresses.map((a) => {
        if (a.id === id) return { ...a, ...patch };
        return patch.isDefault ? { ...a, isDefault: false } : a;
      });
      persistAddresses(next);
    },
    [addresses, persistAddresses],
  );

  const deleteAddress = useCallback(
    (id) => {
      const remaining = addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      persistAddresses(remaining);
    },
    [addresses, persistAddresses],
  );

  const setDefaultAddress = useCallback(
    (id) => {
      persistAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    },
    [addresses, persistAddresses],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      orders: DEFAULT_ORDERS,
      addresses,
      login,
      logout,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
    }),
    [
      user,
      addresses,
      login,
      logout,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
