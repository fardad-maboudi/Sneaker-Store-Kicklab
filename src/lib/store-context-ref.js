import { createContext } from 'react';

export const StoreContext = createContext(null);

export function formatTomanString(num) {
  const clean = Number.isFinite(Number(num)) ? Math.max(0, Math.round(Number(num))) : 0;
  return `${new Intl.NumberFormat('fa-IR').format(clean)} تومان`;
}
