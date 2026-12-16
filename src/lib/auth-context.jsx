import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '@/lib/auth-store';
// import { IMAGES } from '@/data/kicklab';
import {
  extractJoorchinError,
  getRecordId,
  isObjectIdLike,
  joorchinClient,
  unwrapRecord,
  unwrapRows,
} from '@/lib/joorchin';

const STORAGE_KEY = 'kicklab_user_session';
const ADDRESSES_STORAGE_KEY = 'kicklab_user_addresses';
const ORDERS_STORAGE_KEY = 'kicklab_user_orders';

/* MOCK DATA COMMENTED OUT FOR BACKEND TESTING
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
];
*/
const DEFAULT_ADDRESSES = [];

const DEFAULT_ORDERS = [];

const ORDER_STATUS_LABELS = {
  pending: { label: 'ثبت اولیه', tone: 'primary' },
  inspecting: { label: 'در حال کارشناسی و ارسال', tone: 'primary' },
  shipped: { label: 'ارسال‌شده', tone: 'primary' },
  delivered: { label: 'تحویل‌شده', tone: 'success' },
  cancelled: { label: 'لغوشده', tone: 'error' },
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore storage errors
  }
}

function mapOrderRecord(rec, extra = {}) {
  const statusInfo = ORDER_STATUS_LABELS[rec.status] || { label: rec.status || 'ثبت اولیه', tone: 'primary' };
  const recId = getRecordId(rec);
  return {
    _id: recId,
    id: rec.orderNumber || recId || `KL-${Date.now().toString().slice(-4)}`,
    orderNumber: rec.orderNumber || recId || '',
    customerId: typeof rec.customerId === 'object' ? getRecordId(rec.customerId) : rec.customerId,
    addressId: typeof rec.addressId === 'object' ? getRecordId(rec.addressId) : rec.addressId,
    date: rec.dateLabel || 'امروز',
    status: statusInfo.label,
    statusCode: rec.status || 'pending',
    statusTone: statusInfo.tone,
    total: rec.total || `${new Intl.NumberFormat('fa-IR').format(rec.totalNumeric || 0)} تومان`,
    totalNumeric: Number(rec.totalNumeric || 0),
    items: Array.isArray(rec.items) ? rec.items : [],
    notes: rec.notes || '',
    createdAt: rec.created_at || rec.createdAt || new Date().toISOString(),
    ...extra,
  };
}

function mapAddressRecord(rec) {
  const recId = getRecordId(rec);
  return {
    ...rec,
    _id: recId,
    id: recId,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson(STORAGE_KEY, null));
  const [addresses, setAddresses] = useState(() => readJson(ADDRESSES_STORAGE_KEY, DEFAULT_ADDRESSES));
  const [orders, setOrders] = useState(() => readJson(ORDERS_STORAGE_KEY, DEFAULT_ORDERS));

  const persistAddresses = useCallback((next) => {
    setAddresses(next);
    writeJson(ADDRESSES_STORAGE_KEY, next);
  }, []);

  const persistOrders = useCallback((next) => {
    setOrders(next);
    writeJson(ORDERS_STORAGE_KEY, next);
  }, []);

  const syncCustomerRelations = useCallback(async (authUser, fallbackInfo = {}) => {
    const phone = authUser?.phoneNumber || authUser?.phone || fallbackInfo.phone || '';
    const fullName =
      authUser?.fullName || authUser?.name || fallbackInfo.name || 'کاربر کیک‌لب';
    const email = authUser?.email || fallbackInfo.email || '';

    let customerId = authUser?.customerId || null;

    try {
      const existingList = phone
        ? unwrapRows(await joorchinClient.entities.customer.filter({ phone }))
        : [];
      let customerRecord = existingList[0];
      if (!customerRecord) {
        customerRecord = unwrapRecord(
          await joorchinClient.entities.customer.create({
            fullName,
            phone: phone || '09120000000',
            email,
            memberSince: 'آذر ۱۴۰۵',
          }),
        );
      }
      customerId = getRecordId(customerRecord) || customerId;
    } catch {
      // customer entity optional if server permissions restrict direct writes
    }

    const sessionUser = {
      id: getRecordId(authUser) || customerId || 'user',
      customerId,
      name: fullName,
      phone,
      email,
      memberSince: 'آذر ۱۴۰۵',
      isServerSession: true,
    };
    setUser(sessionUser);
    writeJson(STORAGE_KEY, sessionUser);

    if (customerId && isObjectIdLike(customerId)) {
      try {
        const addrRows = unwrapRows(
          await joorchinClient.entities.customer_address.filter({ customerId }),
        );
        if (addrRows.length > 0) {
          persistAddresses(addrRows.map(mapAddressRecord));
        }
      } catch {
        // ignore if empty or offline
      }

      try {
        const orderRows = unwrapRows(
          await joorchinClient.entities.order.filter({ customerId }, '-created_at'),
        );
        if (orderRows.length > 0) {
          persistOrders(orderRows.map(mapOrderRecord));
        }
      } catch {
        // ignore if empty or offline
      }
    }

    return sessionUser;
  }, [persistAddresses, persistOrders]);

  useEffect(() => {
    const tokens = joorchinClient.auth.getSession();
    if (!tokens?.access_token) return;

    let cancelled = false;
    joorchinClient.auth
      .me()
      .then((me) => {
        if (!cancelled && me) {
          syncCustomerRelations(me, user || {});
        }
      })
      .catch(() => {
        if (!cancelled && user?.isServerSession) {
          setUser(null);
          writeJson(STORAGE_KEY, null);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestCustomerOtp = useCallback(async (phone) => {
    try {
      await joorchinClient.auth.requestOtp(phone);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: extractJoorchinError(err, 'ارسال کد تایید به شماره موبایل ناموفق بود.'),
      };
    }
  }, []);

  const loginWithOtp = useCallback(
    async ({ phone, otpCode, fullName }) => {
      try {
        const res = await joorchinClient.auth.verifyOtp({
          phone,
          otpCode,
          ...(fullName ? { fullName } : {}),
        });
        let me = res?.user;
        if (!me) {
          try {
            me = await joorchinClient.auth.me();
          } catch {
            me = null;
          }
        }
        if (fullName && me && !me.fullName) {
          try {
            await joorchinClient.auth.updateMe({ fullName });
          } catch {
            // ignore profile update error
          }
        }
        const sessionUser = await syncCustomerRelations(me || {}, {
          name: fullName,
          phone,
        });
        return { ok: true, user: sessionUser };
      } catch (err) {
        return {
          ok: false,
          error: extractJoorchinError(err, 'کد تایید واردشده صحیح نیست.'),
        };
      }
    },
    [syncCustomerRelations],
  );

  const loginWithPassword = useCallback(
    async ({ phone, password }) => {
      try {
        const res = await joorchinClient.auth.loginWithPassword(phone, password);
        let me = res?.user;
        if (!me) {
          try {
            me = await joorchinClient.auth.me();
          } catch {
            me = null;
          }
        }
        const sessionUser = await syncCustomerRelations(me || {}, { phone });
        return { ok: true, user: sessionUser };
      } catch (err) {
        return {
          ok: false,
          error: extractJoorchinError(err, 'شماره موبایل یا رمز عبور اشتباه است.'),
        };
      }
    },
    [syncCustomerRelations],
  );

  // Offline/demo login fallback
  const login = useCallback((payload) => {
    const nextUser = {
      name: (payload?.name || '').trim() || 'آرمان کریمی',
      phone: (payload?.phone || '').trim() || '09124802210',
      email: (payload?.email || '').trim() || 'arman@kicklab.ir',
      memberSince: 'آذر ۱۴۰۵',
      isServerSession: false,
    };
    setUser(nextUser);
    writeJson(STORAGE_KEY, nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    const wasServer = Boolean(user?.isServerSession);
    setUser(null);
    writeJson(STORAGE_KEY, null);
    if (wasServer) {
      try {
        await joorchinClient.auth.logout('/');
      } catch {
        // ignore logout network errors
      }
    }
  }, [user?.isServerSession]);

  const updateProfile = useCallback(
    async (patch) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...patch };
        writeJson(STORAGE_KEY, updated);
        return updated;
      });
      if (user?.isServerSession) {
        try {
          await joorchinClient.auth.updateMe({
            fullName: patch.name ?? user.name,
            email: patch.email ?? user.email,
          });
          if (user.customerId && isObjectIdLike(user.customerId)) {
            await joorchinClient.entities.customer.update(user.customerId, {
              fullName: patch.name ?? user.name,
              phone: patch.phone ?? user.phone,
              email: patch.email ?? user.email,
            });
          }
        } catch {
          // keep optimistic local update
        }
      }
    },
    [user],
  );

  const addAddress = useCallback(
    async (addr) => {
      const tempId = `addr-${Date.now()}`;
      const shouldBeDefault = addr.isDefault || addresses.length === 0;
      const base = shouldBeDefault
        ? addresses.map((a) => ({ ...a, isDefault: false }))
        : addresses;
      let created = { ...addr, id: tempId, isDefault: shouldBeDefault };

      if (user?.customerId && isObjectIdLike(user.customerId)) {
        try {
          const serverRec = unwrapRecord(
            await joorchinClient.entities.customer_address.create({
              ...addr,
              customerId: user.customerId,
              isDefault: shouldBeDefault,
            }),
          );
          created = mapAddressRecord(serverRec);
        } catch {
          // fallback to local id
        }
      }
      persistAddresses([...base, created]);
      return created;
    },
    [addresses, persistAddresses, user],
  );

  const updateAddress = useCallback(
    async (id, patch) => {
      const next = addresses.map((a) => {
        if (a.id === id) return { ...a, ...patch };
        return patch.isDefault ? { ...a, isDefault: false } : a;
      });
      persistAddresses(next);

      const target = addresses.find((a) => a.id === id);
      const remoteId = target?._id || id;
      if (isObjectIdLike(remoteId)) {
        try {
          await joorchinClient.entities.customer_address.update(remoteId, patch);
        } catch {
          // ignore offline error
        }
      }
    },
    [addresses, persistAddresses],
  );

  const deleteAddress = useCallback(
    async (id) => {
      const target = addresses.find((a) => a.id === id);
      const remaining = addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      persistAddresses(remaining);

      const remoteId = target?._id || id;
      if (isObjectIdLike(remoteId)) {
        try {
          await joorchinClient.entities.customer_address.delete(remoteId);
        } catch {
          // ignore
        }
      }
    },
    [addresses, persistAddresses],
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      persistAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
      const target = addresses.find((a) => a.id === id);
      const remoteId = target?._id || id;
      if (isObjectIdLike(remoteId)) {
        try {
          await joorchinClient.entities.customer_address.update(remoteId, { isDefault: true });
        } catch {
          // ignore
        }
      }
    },
    [addresses, persistAddresses],
  );

  const ensureCustomerId = useCallback(async () => {
    if (user?.customerId && isObjectIdLike(user.customerId)) {
      return user.customerId;
    }
    const phone = user?.phone || '';
    if (!phone) return null;
    try {
      const existingList = unwrapRows(await joorchinClient.entities.customer.filter({ phone }));
      let customerRecord = existingList[0];
      if (!customerRecord) {
        customerRecord = unwrapRecord(
          await joorchinClient.entities.customer.create({
            fullName: user?.name || 'کاربر کیک‌لب',
            phone,
            email: user?.email || '',
            memberSince: user?.memberSince || 'آذر ۱۴۰۵',
          }),
        );
      }
      const customerId = getRecordId(customerRecord);
      if (customerId) {
        setUser((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, customerId };
          writeJson(STORAGE_KEY, updated);
          return updated;
        });
      }
      return customerId || null;
    } catch {
      return null;
    }
  }, [user]);

  const refreshCustomerData = useCallback(async () => {
    if (!user?.isServerSession) return;
    try {
      const me = await joorchinClient.auth.me();
      if (me) {
        await syncCustomerRelations(me, user);
      }
    } catch {
      // ignore refresh error if offline
    }
  }, [syncCustomerRelations, user]);

  const placeOrder = useCallback(
    async ({
      items,
      totalNumeric,
      totalFormatted,
      addressId = null,
      addressSnapshot = null,
      shippingMethod = 'courier_tehran',
      paymentMethod = 'online',
      notes = '',
      status = 'pending',
    }) => {
      const orderNumber = `KL-1405-${Math.floor(1000 + Math.random() * 9000)}`;
      const chosenAddr =
        addresses.find((a) => a.id === addressId || a._id === addressId) ||
        addresses.find((a) => a.isDefault) ||
        addresses[0];
      const resolvedAddressId = chosenAddr?._id || chosenAddr?.id;
      const customerId = await ensureCustomerId();

      const payload = {
        orderNumber,
        ...(customerId && isObjectIdLike(customerId) ? { customerId } : {}),
        ...(resolvedAddressId && isObjectIdLike(resolvedAddressId)
          ? { addressId: resolvedAddressId }
          : {}),
        dateLabel: new Intl.DateTimeFormat('fa-IR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }).format(new Date()),
        status,
        totalNumeric: Number(totalNumeric) || 0,
        total: totalFormatted,
        items: items.map((item) => ({
          productId: item._id || item.productId || item.id,
          sku: item.sku || '',
          title: item.title,
          size: item.size || '42',
          qty: item.qty || 1,
          priceNumeric: item.priceNumeric || 0,
          img: item.img,
        })),
        notes,
      };

      let savedOrder = mapOrderRecord(payload, {
        syncedToServer: false,
        addressSnapshot: addressSnapshot || chosenAddr || null,
        shippingMethod,
        paymentMethod,
      });

      try {
        const res = unwrapRecord(await joorchinClient.entities.order.create(payload));
        if (res) {
          savedOrder = mapOrderRecord(res, {
            syncedToServer: true,
            addressSnapshot: addressSnapshot || chosenAddr || null,
            shippingMethod,
            paymentMethod,
          });
        }
      } catch (err) {
        savedOrder = {
          ...savedOrder,
          syncError: extractJoorchinError(err, 'سفارش به صورت موقت ذخیره شد.'),
        };
      }

      persistOrders([savedOrder, ...orders.filter((o) => o.id !== savedOrder.id)]);
      return savedOrder;
    },
    [addresses, ensureCustomerId, orders, persistOrders],
  );

  const updateOrderStatus = useCallback(
    async (orderIdOrNumber, patch) => {
      const target = orders.find(
        (o) =>
          o._id === orderIdOrNumber ||
          o.id === orderIdOrNumber ||
          o.orderNumber === orderIdOrNumber,
      );
      const remoteId = target?._id || (isObjectIdLike(orderIdOrNumber) ? orderIdOrNumber : null);
      let updatedFromServer = null;

      if (remoteId && isObjectIdLike(remoteId)) {
        try {
          const res = unwrapRecord(await joorchinClient.entities.order.update(remoteId, patch));
          if (res) updatedFromServer = mapOrderRecord(res);
        } catch {
          // keep local update if server update is restricted
        }
      }

      const nextOrders = orders.map((o) => {
        const isMatch =
          o._id === orderIdOrNumber ||
          o.id === orderIdOrNumber ||
          o.orderNumber === orderIdOrNumber;
        if (!isMatch) return o;
        if (updatedFromServer) {
          return {
            ...o,
            ...updatedFromServer,
            addressSnapshot: o.addressSnapshot,
            shippingMethod: o.shippingMethod,
            paymentMethod: patch.paymentMethod || o.paymentMethod,
            syncedToServer: true,
          };
        }
        const statusInfo = patch.status
          ? ORDER_STATUS_LABELS[patch.status] || { label: patch.status, tone: 'primary' }
          : null;
        return {
          ...o,
          ...patch,
          ...(statusInfo ? { status: statusInfo.label, statusCode: patch.status, statusTone: statusInfo.tone } : {}),
        };
      });
      persistOrders(nextOrders);

      return (
        nextOrders.find(
          (o) =>
            o._id === orderIdOrNumber ||
            o.id === orderIdOrNumber ||
            o.orderNumber === orderIdOrNumber,
        ) || updatedFromServer
      );
    },
    [orders, persistOrders],
  );

  const fetchOrderById = useCallback(
    async (orderIdOrNumber) => {
      if (!orderIdOrNumber) return null;
      const localMatch = orders.find(
        (o) =>
          o._id === orderIdOrNumber ||
          o.id === orderIdOrNumber ||
          o.orderNumber === orderIdOrNumber,
      );

      try {
        let serverRecord = null;
        if (isObjectIdLike(orderIdOrNumber)) {
          serverRecord = unwrapRecord(await joorchinClient.entities.order.get(orderIdOrNumber));
        } else {
          const rows = unwrapRows(
            await joorchinClient.entities.order.filter({ orderNumber: orderIdOrNumber }),
          );
          serverRecord = rows[0] || null;
        }
        if (serverRecord) {
          const mapped = mapOrderRecord(serverRecord, {
            syncedToServer: true,
            addressSnapshot: localMatch?.addressSnapshot || null,
            shippingMethod: localMatch?.shippingMethod,
            paymentMethod: localMatch?.paymentMethod,
          });
          persistOrders([
            mapped,
            ...orders.filter(
              (o) => o._id !== mapped._id && o.id !== mapped.id && o.orderNumber !== mapped.orderNumber,
            ),
          ]);
          return mapped;
        }
      } catch {
        // fallback to local cache
      }

      return localMatch || null;
    },
    [orders, persistOrders],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      orders,
      addresses,
      requestCustomerOtp,
      loginWithOtp,
      loginWithPassword,
      login,
      logout,
      updateProfile,
      refreshCustomerData,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      placeOrder,
      updateOrderStatus,
      fetchOrderById,
    }),
    [
      user,
      orders,
      addresses,
      requestCustomerOtp,
      loginWithOtp,
      loginWithPassword,
      login,
      logout,
      updateProfile,
      refreshCustomerData,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      placeOrder,
      updateOrderStatus,
      fetchOrderById,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
