import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStoreData } from '@/hooks/useStoreData';
import { CartContext } from '@/lib/cart-store';
import { extractJoorchinError, getRecordId } from '@/lib/joorchin';
import {
  addServerCartItem,
  applyServerCartCoupon,
  fetchServerCart,
  formatToman,
  removeServerCartCoupon,
  removeServerCartItem,
  updateServerCartItemQty,
} from '@/lib/joorchin-payment';

const CART_STORAGE_KEY = 'kicklab_cart_items_v1';
const CHECKOUT_DRAFT_KEY = 'kicklab_checkout_draft_v1';

const DEFAULT_CHECKOUT_DRAFT = {
  selectedAddressId: null,
  shippingMethod: 'courier_tehran',
  notes: '',
  activeOrder: null,
  lastPaymentResult: null,
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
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

function findMatchingStoreProduct(entry, products) {
  if (!Array.isArray(products) || products.length === 0) return null;
  const rawId = String(entry?.productId || entry?.id || '');
  const ecomId = String(entry?.ecommerceId || '');
  return (
    products.find(
      (p) =>
        (ecomId && String(p.ecommerceId) === ecomId) ||
        String(p._id) === rawId ||
        String(p.id) === rawId ||
        (rawId && rawId.startsWith(`${p.id}-`)) ||
        (entry?.sku && p.sku === entry.sku) ||
        (entry?.title && p.title === entry.title),
    ) || null
  );
}

export function CartProvider({ children }) {
  const { products } = useStoreData();
  const [items, setItems] = useState(() => {
    const stored = readStorage(CART_STORAGE_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [checkoutDraft, setCheckoutDraft] = useState(() => ({
    ...DEFAULT_CHECKOUT_DRAFT,
    ...readStorage(CHECKOUT_DRAFT_KEY, {}),
  }));
  const [serverCart, setServerCart] = useState(null);
  const [cartSyncState, setCartSyncState] = useState({
    loading: false,
    synced: false,
    needsMigration: false,
    error: null,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const persistItems = useCallback((updater) => {
    setItems((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStorage(CART_STORAGE_KEY, next);
      itemsRef.current = next;
      return next;
    });
  }, []);

  const updateCheckoutDraft = useCallback((patch) => {
    setCheckoutDraft((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      writeStorage(CHECKOUT_DRAFT_KEY, next);
      return next;
    });
  }, []);

  const setActiveOrder = useCallback(
    (order) => {
      updateCheckoutDraft({ activeOrder: order });
    },
    [updateCheckoutDraft],
  );

  const setLastPaymentResult = useCallback(
    (result) => {
      updateCheckoutDraft({ lastPaymentResult: result });
    },
    [updateCheckoutDraft],
  );

  const clearCheckoutDraft = useCallback(() => {
    const reset = { ...DEFAULT_CHECKOUT_DRAFT };
    setCheckoutDraft(reset);
    writeStorage(CHECKOUT_DRAFT_KEY, reset);
  }, []);

  const mergeServerCartIntoLocal = useCallback(
    (cartData) => {
      if (!cartData || typeof cartData !== 'object') return;
      setServerCart(cartData);
      const serverItems = Array.isArray(cartData.items) ? cartData.items : [];
      if (serverItems.length === 0) return;

      persistItems((prev) => {
        const next = [...prev];
        serverItems.forEach((si) => {
          const sItemId = getRecordId(si);
          const sProdId = String(
            typeof si.productId === 'object' ? getRecordId(si.productId) : si.productId || '',
          );
          const sQty = Number(si.qty ?? si.quantity ?? 1);
          const existingIdx = next.findIndex(
            (li) =>
              (sItemId && li.serverItemId === sItemId) ||
              (sProdId && (li.ecommerceId === sProdId || li.productId === sProdId)),
          );
          if (existingIdx > -1) {
            next[existingIdx] = {
              ...next[existingIdx],
              serverItemId: sItemId || next[existingIdx].serverItemId,
              ecommerceId: sProdId || next[existingIdx].ecommerceId,
            };
          } else {
            const storeProd = products.find(
              (p) => String(p.ecommerceId) === sProdId || String(p._id) === sProdId,
            );
            const title = si.product?.title || si.title || storeProd?.title || 'محصول کیک‌لب';
            const priceNum = Number(
              si.price ?? si.unitPrice ?? si.product?.price ?? storeProd?.priceNumeric ?? 0,
            );
            const size = si.size || storeProd?.sizes?.[0] || '42';
            const key = `${storeProd?.id || sProdId || title}__${size}`;
            next.push({
              id: storeProd?.id || sProdId,
              _id: storeProd?._id || sProdId,
              ecommerceId: sProdId,
              serverItemId: sItemId,
              sku: storeProd?.sku || si.sku || '',
              title,
              price: storeProd?.price || formatToman(priceNum),
              priceNumeric: priceNum,
              img:
                si.product?.images?.main ||
                si.product?.image ||
                storeProd?.img ||
                '/images/hero_jordan_bred.jpg',
              size,
              qty: sQty,
              key,
            });
          }
        });
        return next;
      });
    },
    [persistItems, products],
  );

  const refreshCart = useCallback(async () => {
    setCartSyncState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const cartData = await fetchServerCart();
      mergeServerCartIntoLocal(cartData);
      setCartSyncState({
        loading: false,
        synced: true,
        needsMigration: false,
        error: null,
      });
      return { ok: true, cart: cartData };
    } catch (err) {
      const msg = extractJoorchinError(err, 'خطا در دریافت سبد خرید از سرور');
      setCartSyncState((prev) => ({
        ...prev,
        loading: false,
        synced: false,
        error: msg,
      }));
      return { ok: false, error: msg };
    }
  }, [mergeServerCartIntoLocal]);

  useEffect(() => {
    let cancelled = false;
    fetchServerCart()
      .then((cartData) => {
        if (cancelled) return;
        mergeServerCartIntoLocal(cartData);
        setCartSyncState({
          loading: false,
          synced: true,
          needsMigration: false,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setCartSyncState((prev) => ({
          ...prev,
          loading: false,
          synced: false,
          error: extractJoorchinError(err, 'خطا در دریافت سبد خرید از سرور'),
        }));
      });
    return () => {
      cancelled = true;
    };
  }, [mergeServerCartIntoLocal]);

  const addToCart = useCallback(
    async (product) => {
      const entry =
        typeof product === 'string'
          ? {
              id: product,
              title: product,
              price: '۲۹,۹۹۰,۰۰۰ تومان',
              priceNumeric: 29990000,
              size: '42',
              img: '/images/hero_jordan_bred.jpg',
            }
          : product;

      const storeProd = findMatchingStoreProduct(entry, products);
      const ecommerceId = entry.ecommerceId || storeProd?.ecommerceId || null;
      const key = `${entry.id || entry.title}__${entry.size || 'std'}`;

      persistItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? {
                  ...i,
                  qty: i.qty + 1,
                  ecommerceId: ecommerceId || i.ecommerceId,
                  sku: entry.sku || storeProd?.sku || i.sku,
                }
              : i,
          );
        }
        return [
          ...prev,
          {
            ...entry,
            ...(storeProd?._id ? { _id: storeProd._id } : {}),
            ...(ecommerceId ? { ecommerceId } : {}),
            sku: entry.sku || storeProd?.sku || '',
            key,
            qty: 1,
          },
        ];
      });

      setLastAdded(entry.title);
      setTimeout(() => {
        setLastAdded((cur) => (cur === entry.title ? null : cur));
      }, 2200);

      if (ecommerceId) {
        try {
          const cartRes = await addServerCartItem({ productId: ecommerceId, qty: 1 });
          mergeServerCartIntoLocal(cartRes);
          setCartSyncState({ loading: false, synced: true, needsMigration: false, error: null });
        } catch (err) {
          const isMissing = err?.status === 404;
          setCartSyncState({
            loading: false,
            synced: false,
            needsMigration: isMissing,
            error: extractJoorchinError(err),
          });
        }
      } else {
        setCartSyncState((prev) => ({
          ...prev,
          synced: false,
          needsMigration: true,
        }));
      }
    },
    [mergeServerCartIntoLocal, persistItems, products],
  );

  const updateQty = useCallback(
    async (key, delta) => {
      const target = itemsRef.current.find((item) => item.key === key);
      if (!target) return;
      const nextQty = target.qty + delta;

      persistItems((prev) =>
        prev
          .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
          .filter((item) => item.qty > 0),
      );

      if (target.serverItemId) {
        try {
          const cartRes =
            nextQty <= 0
              ? await removeServerCartItem(target.serverItemId)
              : await updateServerCartItemQty(target.serverItemId, nextQty);
          mergeServerCartIntoLocal(cartRes);
        } catch {
          // keep local state if offline
        }
      }
    },
    [mergeServerCartIntoLocal, persistItems],
  );

  const setItemQty = useCallback(
    async (key, qty) => {
      const cleanQty = Math.max(0, Math.floor(Number(qty) || 0));
      const target = itemsRef.current.find((item) => item.key === key);
      persistItems((prev) =>
        cleanQty === 0
          ? prev.filter((item) => item.key !== key)
          : prev.map((item) => (item.key === key ? { ...item, qty: cleanQty } : item)),
      );

      if (target?.serverItemId) {
        try {
          const cartRes =
            cleanQty === 0
              ? await removeServerCartItem(target.serverItemId)
              : await updateServerCartItemQty(target.serverItemId, cleanQty);
          mergeServerCartIntoLocal(cartRes);
        } catch {
          // keep local state if offline
        }
      }
    },
    [mergeServerCartIntoLocal, persistItems],
  );

  const updateItemSize = useCallback(
    (key, newSize) => {
      persistItems((prev) => {
        const target = prev.find((item) => item.key === key);
        if (!target || target.size === newSize) return prev;
        const nextKey = `${target.id || target.title}__${newSize || 'std'}`;
        const duplicate = prev.find((item) => item.key === nextKey && item.key !== key);
        if (duplicate) {
          return prev
            .map((item) =>
              item.key === nextKey ? { ...item, qty: item.qty + target.qty } : item,
            )
            .filter((item) => item.key !== key);
        }
        return prev.map((item) =>
          item.key === key ? { ...item, size: newSize, key: nextKey } : item,
        );
      });
    },
    [persistItems],
  );

  const removeFromCart = useCallback(
    async (key) => {
      const target = itemsRef.current.find((item) => item.key === key);
      persistItems((prev) => prev.filter((item) => item.key !== key));
      if (target?.serverItemId) {
        try {
          const cartRes = await removeServerCartItem(target.serverItemId);
          mergeServerCartIntoLocal(cartRes);
        } catch {
          // keep local state
        }
      }
    },
    [mergeServerCartIntoLocal, persistItems],
  );

  const clearCart = useCallback(async () => {
    const current = [...itemsRef.current];
    persistItems([]);
    for (const item of current) {
      if (item.serverItemId) {
        try {
          await removeServerCartItem(item.serverItemId);
        } catch {
          // ignore
        }
      }
    }
    setServerCart((prev) => (prev ? { ...prev, items: [], subtotal: 0, total: 0 } : prev));
  }, [persistItems]);

  const syncCartWithServer = useCallback(async () => {
    const current = itemsRef.current;
    if (current.length === 0) return { ok: true, syncedCount: 0 };

    let syncedCount = 0;
    let missingCount = 0;
    let lastErr = null;

    for (const item of current) {
      const storeProd = findMatchingStoreProduct(item, products);
      const ecomId = item.ecommerceId || storeProd?.ecommerceId;
      if (!ecomId) {
        missingCount += 1;
        continue;
      }
      try {
        const cartRes = item.serverItemId
          ? await updateServerCartItemQty(item.serverItemId, item.qty)
          : await addServerCartItem({ productId: ecomId, qty: item.qty });
        mergeServerCartIntoLocal(cartRes);
        syncedCount += 1;
      } catch (err) {
        lastErr = extractJoorchinError(err);
        if (err?.status === 404) missingCount += 1;
      }
    }

    const ok = missingCount === 0 && !lastErr;
    setCartSyncState({
      loading: false,
      synced: ok && syncedCount > 0,
      needsMigration: missingCount > 0,
      error: lastErr,
    });
    return { ok, syncedCount, missingCount, error: lastErr };
  }, [mergeServerCartIntoLocal, products]);

  const applyCoupon = useCallback(
    async (code) => {
      try {
        const cartRes = await applyServerCartCoupon(code);
        mergeServerCartIntoLocal(cartRes);
        return { ok: true, cart: cartRes };
      } catch (err) {
        return {
          ok: false,
          error: extractJoorchinError(err, 'کد تخفیف واردشده معتبر نیست.'),
        };
      }
    },
    [mergeServerCartIntoLocal],
  );

  const removeCoupon = useCallback(async () => {
    try {
      const cartRes = await removeServerCartCoupon();
      mergeServerCartIntoLocal(cartRes);
      return { ok: true, cart: cartRes };
    } catch (err) {
      return {
        ok: false,
        error: extractJoorchinError(err, 'حذف کد تخفیف ناموفق بود.'),
      };
    }
  }, [mergeServerCartIntoLocal]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + (item.priceNumeric || 0) * item.qty, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      totalPrice,
      serverCart,
      cartSyncState,
      drawerOpen,
      setDrawerOpen,
      searchOpen,
      setSearchOpen,
      lastAdded,
      checkoutDraft,
      updateCheckoutDraft,
      setActiveOrder,
      setLastPaymentResult,
      clearCheckoutDraft,
      refreshCart,
      syncCartWithServer,
      applyCoupon,
      removeCoupon,
      addToCart,
      updateQty,
      setItemQty,
      updateItemSize,
      removeFromCart,
      clearCart,
    }),
    [
      items,
      totalCount,
      totalPrice,
      serverCart,
      cartSyncState,
      drawerOpen,
      searchOpen,
      lastAdded,
      checkoutDraft,
      updateCheckoutDraft,
      setActiveOrder,
      setLastPaymentResult,
      clearCheckoutDraft,
      refreshCart,
      syncCartWithServer,
      applyCoupon,
      removeCoupon,
      addToCart,
      updateQty,
      setItemQty,
      updateItemSize,
      removeFromCart,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
