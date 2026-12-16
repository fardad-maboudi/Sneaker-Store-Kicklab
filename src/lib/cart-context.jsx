import { useCallback, useMemo, useState } from 'react';
import { CartContext } from '@/lib/cart-store';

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

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const stored = readStorage(CART_STORAGE_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [checkoutDraft, setCheckoutDraft] = useState(() => ({
    ...DEFAULT_CHECKOUT_DRAFT,
    ...readStorage(CHECKOUT_DRAFT_KEY, {}),
  }));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  const persistItems = useCallback((updater) => {
    setItems((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStorage(CART_STORAGE_KEY, next);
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

  const addToCart = useCallback(
    (product) => {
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

      const key = `${entry.id || entry.title}__${entry.size || 'std'}`;
      persistItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
        }
        return [...prev, { ...entry, key, qty: 1 }];
      });
      setLastAdded(entry.title);
      setTimeout(() => {
        setLastAdded((cur) => (cur === entry.title ? null : cur));
      }, 2200);
    },
    [persistItems],
  );

  const updateQty = useCallback(
    (key, delta) => {
      persistItems((prev) =>
        prev
          .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
          .filter((item) => item.qty > 0),
      );
    },
    [persistItems],
  );

  const setItemQty = useCallback(
    (key, qty) => {
      const cleanQty = Math.max(0, Math.floor(Number(qty) || 0));
      persistItems((prev) =>
        cleanQty === 0
          ? prev.filter((item) => item.key !== key)
          : prev.map((item) => (item.key === key ? { ...item, qty: cleanQty } : item)),
      );
    },
    [persistItems],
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
    (key) => {
      persistItems((prev) => prev.filter((item) => item.key !== key));
    },
    [persistItems],
  );

  const clearCart = useCallback(() => {
    persistItems([]);
  }, [persistItems]);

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
      drawerOpen,
      searchOpen,
      lastAdded,
      checkoutDraft,
      updateCheckoutDraft,
      setActiveOrder,
      setLastPaymentResult,
      clearCheckoutDraft,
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
