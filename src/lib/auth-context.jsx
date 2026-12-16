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
import {
  checkoutEcommerceOrder,
  fetchEcommerceOrder,
  fetchEcommerceOrders,
  formatToman,
  payEcommerceOrder,
} from '@/lib/joorchin-payment';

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
  pending: { label: 'در انتظار پرداخت', tone: 'primary' },
  awaiting_manual_approval: { label: 'در انتظار تایید فیش', tone: 'primary' },
  paid: { label: 'پرداخت‌شده', tone: 'success' },
  processing: { label: 'در حال پردازش و ارسال', tone: 'primary' },
  inspecting: { label: 'در حال کارشناسی و ارسال', tone: 'primary' },
  shipped: { label: 'ارسال‌شده', tone: 'primary' },
  delivered: { label: 'تحویل‌شده', tone: 'success' },
  cancelled: { label: 'لغوشده', tone: 'error' },
  canceled: { label: 'لغوشده', tone: 'error' },
  failed: { label: 'ناموفق', tone: 'error' },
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
  const rawStatus = String(rec.status || rec.paymentStatus || rec.fulfillmentStatus || 'pending').toLowerCase();
  const statusInfo = ORDER_STATUS_LABELS[rawStatus] || { label: rec.status || 'ثبت اولیه', tone: 'primary' };
  const recId = getRecordId(rec);
  const numericAmount = Number(rec.total ?? rec.totalNumeric ?? rec.amount ?? 0);
  const formattedTotal =
    typeof rec.total === 'string' && rec.total.includes('تومان')
      ? rec.total
      : formatToman(numericAmount);
  const rawItems = Array.isArray(rec.items)
    ? rec.items
    : Array.isArray(rec.orderProducts)
      ? rec.orderProducts
      : [];
  const mappedItems = rawItems.map((it) => ({
    ...it,
    title: it.title || it.product?.title || it.name || 'محصول کیک‌لب',
    size: it.size || it.variant?.size || '42',
    qty: Number(it.qty ?? it.quantity ?? 1),
    priceNumeric: Number(it.priceNumeric ?? it.price ?? it.unitPrice ?? 0),
    img:
      it.img ||
      it.image ||
      it.product?.images?.main ||
      it.product?.image ||
      '/images/hero_jordan_bred.jpg',
  }));
  const createdRaw = rec.created_at || rec.createdAt;
  const dateLabel =
    rec.dateLabel ||
    (createdRaw
      ? new Intl.DateTimeFormat('fa-IR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }).format(new Date(createdRaw))
      : 'امروز');

  return {
    _id: recId,
    id: rec.orderNumber || rec.orderCode || recId || `KL-${Date.now().toString().slice(-4)}`,
    orderNumber: rec.orderNumber || rec.orderCode || recId || '',
    customerId: typeof rec.customerId === 'object' ? getRecordId(rec.customerId) : rec.customerId,
    addressId: typeof rec.addressId === 'object' ? getRecordId(rec.addressId) : rec.addressId,
    date: dateLabel,
    status: statusInfo.label,
    statusCode: rawStatus,
    statusTone: statusInfo.tone,
    paymentStatus: String(rec.paymentStatus || '').toLowerCase(),
    total: formattedTotal,
    totalNumeric: numericAmount,
    items: mappedItems,
    notes: rec.notes || '',
    addressSnapshot: extra.addressSnapshot || rec.shippingAddress || rec.address || null,
    createdAt: createdRaw || new Date().toISOString(),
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
        const orderRows = await fetchEcommerceOrders();
        if (orderRows.length > 0) {
          persistOrders(orderRows.map((o) => mapOrderRecord(o, { syncedToServer: true })));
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

  const refreshCustomerOrders = useCallback(async () => {
    try {
      const orderRows = await fetchEcommerceOrders();
      const mapped = orderRows.map((o) => mapOrderRecord(o, { syncedToServer: true }));
      persistOrders(mapped);
      return mapped;
    } catch {
      return orders;
    }
  }, [orders, persistOrders]);

  const placeOrder = useCallback(
    async ({
      shippingMethodId,
      pickupLocationId,
      addressSnapshot = null,
      shippingMethod = 'courier_tehran',
      paymentMethod = 'cardtocard',
      gateway = 'cardtocard',
      callbackUrl = '',
      notes = '',
      trackingCode = '',
      cardLast4 = '',
    }) => {
      const customerId = await ensureCustomerId();
      const chosenAddr =
        addressSnapshot ||
        addresses.find((a) => a.isDefault) ||
        addresses[0] ||
        null;

      const payload = {
        ...(shippingMethodId ? { shippingMethodId } : {}),
        ...(pickupLocationId ? { pickupLocationId } : {}),
        paymentMethod,
        gateway,
        ...(callbackUrl ? { callbackUrl } : {}),
        ...(notes ? { notes } : {}),
        ...(trackingCode ? { trackingCode, referenceCode: trackingCode } : {}),
        ...(cardLast4 ? { cardLast4 } : {}),
        ...(chosenAddr
          ? {
              shippingAddress: {
                title: chosenAddr.title || 'آدرس ارسال',
                recipient: chosenAddr.recipient || user?.name || '',
                phone: chosenAddr.phone || user?.phone || '',
                city: chosenAddr.city || 'تهران',
                addressLine: chosenAddr.addressLine || '',
                postalCode: chosenAddr.postalCode || '',
              },
            }
          : {}),
        customer: {
          ...(customerId ? { customerId } : {}),
          fullName: user?.name || chosenAddr?.recipient || '',
          phone: user?.phone || chosenAddr?.phone || '',
          email: user?.email || '',
        },
      };

      const res = await checkoutEcommerceOrder(payload);
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          error: res.error,
          data: res.data,
        };
      }

      const rawOrder = res.data?.order || res.data;
      const mapped = mapOrderRecord(rawOrder || {}, {
        syncedToServer: true,
        addressSnapshot: chosenAddr,
        shippingMethod,
        paymentMethod,
      });

      persistOrders([mapped, ...orders.filter((o) => o._id !== mapped._id && o.id !== mapped.id)]);
      return {
        ok: true,
        order: mapped,
        payment: res.data?.payment || null,
        checkoutUrl: res.data?.checkoutUrl || res.data?.paymentUrl || null,
        redirect: res.data?.redirect || res.data?.payment?.redirect || null,
        raw: res.data,
      };
    },
    [addresses, ensureCustomerId, orders, persistOrders, user],
  );

  const payExistingOrder = useCallback(
    async (orderId, payload = {}) => {
      const res = await payEcommerceOrder(orderId, payload);
      if (!res.ok) {
        return res;
      }
      const rawOrder = res.data?.order;
      if (rawOrder) {
        const mapped = mapOrderRecord(rawOrder, { syncedToServer: true });
        persistOrders([mapped, ...orders.filter((o) => o._id !== mapped._id && o.id !== mapped.id)]);
      }
      return {
        ok: true,
        order: rawOrder ? mapOrderRecord(rawOrder, { syncedToServer: true }) : null,
        payment: res.data?.payment || null,
        checkoutUrl: res.data?.checkoutUrl || res.data?.paymentUrl || null,
        redirect: res.data?.redirect || res.data?.payment?.redirect || null,
        raw: res.data,
      };
    },
    [orders, persistOrders],
  );

  const updateOrderStatus = useCallback(
    async (orderIdOrNumber, patch) => {
      const nextOrders = orders.map((o) => {
        const isMatch =
          o._id === orderIdOrNumber ||
          o.id === orderIdOrNumber ||
          o.orderNumber === orderIdOrNumber;
        if (!isMatch) return o;
        const statusKey = String(patch.status || o.statusCode || 'pending').toLowerCase();
        const statusInfo = ORDER_STATUS_LABELS[statusKey] || { label: patch.status, tone: 'primary' };
        return {
          ...o,
          ...patch,
          status: statusInfo.label,
          statusCode: statusKey,
          statusTone: statusInfo.tone,
        };
      });
      persistOrders(nextOrders);

      return (
        nextOrders.find(
          (o) =>
            o._id === orderIdOrNumber ||
            o.id === orderIdOrNumber ||
            o.orderNumber === orderIdOrNumber,
        ) || null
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
          serverRecord = await fetchEcommerceOrder(orderIdOrNumber);
        } else {
          const allOrders = await fetchEcommerceOrders();
          serverRecord =
            allOrders.find(
              (o) =>
                getRecordId(o) === orderIdOrNumber ||
                o.orderNumber === orderIdOrNumber ||
                o.orderCode === orderIdOrNumber,
            ) || null;
        }
        if (serverRecord) {
          const mapped = mapOrderRecord(serverRecord, {
            syncedToServer: true,
            addressSnapshot: localMatch?.addressSnapshot || serverRecord.shippingAddress || null,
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
        // fallback to local cache if offline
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
      refreshCustomerOrders,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      placeOrder,
      payExistingOrder,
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
      refreshCustomerOrders,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      placeOrder,
      payExistingOrder,
      updateOrderStatus,
      fetchOrderById,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
