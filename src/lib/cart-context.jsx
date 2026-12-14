import { useCallback, useMemo, useState } from 'react';
import { CartContext } from '@/lib/cart-store';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  const addToCart = useCallback((product) => {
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
    setItems((prev) => {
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
  }, []);

  const updateQty = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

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
      addToCart,
      updateQty,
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
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
