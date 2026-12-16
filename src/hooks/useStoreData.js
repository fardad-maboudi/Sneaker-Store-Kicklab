import { useContext } from 'react';
import { StoreContext } from '@/lib/store-context-ref';

export function useStoreData() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStoreData must be used inside StoreProvider');
  }
  return ctx;
}
