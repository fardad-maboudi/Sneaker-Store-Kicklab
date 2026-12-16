import { useCallback, useMemo, useState } from 'react';
import {
  BRANDS_ROSTER,
  CATALOG_PRODUCTS,
  CATEGORIES,
  EU_CM_MAP,
  EXTRA_PRODUCTS,
  FAQ_ITEMS,
  getProductDetail as buildProductDetail,
  HERO_MODELS,
  JOURNAL_ARCHIVE_ARTICLES,
  LOOKBOOK_ITEMS,
  PRODUCT_DETAILS_BY_ID,
  VAULT_ITEMS,
  VAULT_MATERIALS,
} from '@/data/kicklab';
import { formatTomanString, StoreContext } from '@/lib/store-context-ref';

const STORE_STORAGE_KEY = 'kicklab_admin_store_v1';

function defaultSizeStockFor(sizes = [], inStock = true) {
  const stock = {};
  sizes.forEach((sz, idx) => {
    if (!inStock) {
      stock[sz] = 0;
    } else {
      stock[sz] = idx % 3 === 1 ? 1 : 3;
    }
  });
  return stock;
}

function normalizeProduct(p, isExtra = false) {
  const detail = PRODUCT_DETAILS_BY_ID[p.id] || PRODUCT_DETAILS_BY_ID['aj1-reversed-bred'];
  const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['40', '41', '42', '43'];
  const inStock = p.inStock !== false;
  return {
    ...p,
    isExtra: typeof p.isExtra === 'boolean' ? p.isExtra : isExtra,
    sizes,
    inStock,
    colorways:
      Array.isArray(p.colorways) && p.colorways.length
        ? p.colorways
        : detail.colorways.map((c) => ({ ...c })),
    sizeStock: p.sizeStock || defaultSizeStockFor(sizes, inStock),
    highlights:
      Array.isArray(p.highlights) && p.highlights.length
        ? p.highlights
        : detail.highlights.map((h) => ({ ...h })),
    specs:
      Array.isArray(p.specs) && p.specs.length
        ? p.specs
        : [
            { label: 'برند و مدل', value: `${p.brand} — ${p.title}` },
            { label: 'کد محصول (SKU)', value: p.sku, isMono: true },
            ...detail.specs.slice(2).map((s) => ({ ...s })),
          ],
  };
}

function buildInitialState() {
  const initialProducts = [
    ...CATALOG_PRODUCTS.map((p) => normalizeProduct(p, false)),
    ...EXTRA_PRODUCTS.map((p) => normalizeProduct(p, true)),
  ];

  return {
    products: initialProducts,
    categories: CATEGORIES.map((c) => ({ ...c })),
    brands: [...BRANDS_ROSTER],
    vaultItems: VAULT_ITEMS.map((v) => ({ ...v })),
    vaultMaterials: VAULT_MATERIALS.map((m, idx) => ({ ...m, id: `vm-${idx + 1}` })),
    heroModels: HERO_MODELS.map((h) => ({ ...h })),
    lookbookItems: LOOKBOOK_ITEMS.map((l) => ({ ...l })),
    journalArticles: JOURNAL_ARCHIVE_ARTICLES.map((a) => ({ ...a })),
    faqItems: FAQ_ITEMS.map((f, idx) => ({ ...f, id: `faq-${idx + 1}` })),
    activityLog: [
      {
        id: 'log-init',
        message: 'سیستم مدیریت موجودی و کاتالوگ کیک‌لب آماده بهره‌برداری است.',
        time: 'امروز',
        tone: 'neutral',
      },
    ],
  };
}

function readPersistedState() {
  const fallback = buildInitialState();
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.products)) return fallback;
    return {
      ...fallback,
      ...parsed,
      products: parsed.products.map((p) => normalizeProduct(p, Boolean(p.isExtra))),
    };
  } catch {
    return fallback;
  }
}

function makeLogEntry(message, tone = 'primary') {
  const now = new Date();
  const time = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    message,
    time,
    tone,
  };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(readPersistedState);

  const commit = useCallback((updater, logMessage, logTone = 'primary') => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const nextLog = logMessage
        ? [makeLogEntry(logMessage, logTone), ...(next.activityLog || prev.activityLog || [])].slice(
            0,
            25,
          )
        : next.activityLog || prev.activityLog || [];
      const finalState = { ...next, activityLog: nextLog };
      try {
        window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(finalState));
      } catch {
        // ignore storage quota errors
      }
      return finalState;
    });
  }, []);

  // --- PRODUCTS CRUD & STOCK/VARIANTS ---
  const createProduct = useCallback(
    (payload) => {
      const id =
        (payload.id || '').trim() ||
        `${(payload.brand || 'kl').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      const sizes = payload.sizes?.length ? payload.sizes : ['40', '41', '42', '43'];
      const minSize = sizes[0];
      const maxSize = sizes[sizes.length - 1];
      const priceNumeric = Number(payload.priceNumeric) || 25000000;
      const newProd = normalizeProduct(
        {
          ...payload,
          id,
          priceNumeric,
          price: payload.price || formatTomanString(priceNumeric),
          brandRange:
            payload.brandRange ||
            `${payload.brand || 'KICKLAB'} • EU ${minSize}${maxSize !== minSize ? `–${maxSize}` : ''}`,
          newest: (state.products[0]?.newest || 14) + 1,
          popular: payload.popular ?? 90,
          alt: payload.alt || payload.title,
        },
        Boolean(payload.isExtra),
      );
      commit(
        (prev) => ({ ...prev, products: [newProd, ...prev.products] }),
        `محصول جدید «${newProd.title}» اضافه شد`,
        'success',
      );
      return newProd;
    },
    [commit, state.products],
  );

  const updateProduct = useCallback(
    (id, patch) => {
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== id) return p;
            const priceNumeric =
              patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : p.priceNumeric;
            const sizes = patch.sizes || p.sizes;
            const minSize = sizes[0] || '40';
            const maxSize = sizes[sizes.length - 1] || minSize;
            const brand = patch.brand ?? p.brand;
            return {
              ...p,
              ...patch,
              brand,
              sizes,
              priceNumeric,
              price:
                patch.priceNumeric !== undefined
                  ? formatTomanString(priceNumeric)
                  : patch.price || p.price,
              brandRange:
                patch.brandRange ||
                `${brand} • EU ${minSize}${maxSize !== minSize ? `–${maxSize}` : ''}`,
            };
          }),
        }),
        `محصول «${patch.title || id}» ویرایش شد`,
      );
    },
    [commit],
  );

  const deleteProduct = useCallback(
    (id) => {
      const target = state.products.find((p) => p.id === id);
      commit(
        (prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }),
        `محصول «${target?.title || id}» حذف شد`,
        'error',
      );
    },
    [commit, state.products],
  );

  const duplicateProduct = useCallback(
    (id) => {
      const target = state.products.find((p) => p.id === id);
      if (!target) return;
      const copyId = `${target.id}-copy-${Date.now().toString(36).slice(-4)}`;
      const copy = {
        ...target,
        id: copyId,
        title: `${target.title} (نسخه کپی)`,
        sku: `${target.sku}-CP`,
        newest: (state.products[0]?.newest || 14) + 1,
      };
      commit(
        (prev) => ({ ...prev, products: [copy, ...prev.products] }),
        `از محصول «${target.title}» کپی ساخته شد`,
      );
    },
    [commit, state.products],
  );

  const updateProductSizeStock = useCallback(
    (productId, size, qty) => {
      const cleanQty = Math.max(0, Math.round(Number(qty) || 0));
      commit((prev) => {
        const target = prev.products.find((p) => p.id === productId);
        if (!target) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            const nextSizeStock = { ...(p.sizeStock || {}), [size]: cleanQty };
            const totalUnits = Object.values(nextSizeStock).reduce((sum, n) => sum + Number(n || 0), 0);
            return {
              ...p,
              sizes: p.sizes.includes(size) ? p.sizes : [...p.sizes, size].sort(),
              sizeStock: nextSizeStock,
              inStock: totalUnits > 0,
            };
          }),
        };
      }, `موجودی سایز EU ${size} برای «${productId}» به ${cleanQty} جفت تغییر یافت`);
    },
    [commit],
  );

  const toggleProductStock = useCallback(
    (productId) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return;
      const nextStatus = !target.inStock;
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            const nextStock = { ...(p.sizeStock || {}) };
            if (nextStatus && Object.values(nextStock).every((v) => !v)) {
              p.sizes.forEach((sz) => {
                nextStock[sz] = 2;
              });
            }
            return { ...p, inStock: nextStatus, sizeStock: nextStock };
          }),
        }),
        `وضعیت موجودی «${target.title}» به ${nextStatus ? 'موجود' : 'ناموجود'} تغییر کرد`,
      );
    },
    [commit, state.products],
  );

  // --- CATEGORIES CRUD ---
  const createCategory = useCallback(
    (cat) => {
      const slug = (cat.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') || `cat-${Date.now()}`;
      const item = {
        num: cat.num || String(state.categories.length + 1).padStart(2, '0'),
        slug,
        titleDesktop: cat.titleDesktop || cat.titleMobile || 'دسته‌بندی جدید',
        titleMobile: cat.titleMobile || cat.titleDesktop || 'دسته جدید',
        monoDesktop: cat.monoDesktop || `${slug.toUpperCase()} • ۰ مدل`,
        countMobile: cat.countMobile || '۰ مدل',
        description: cat.description || '',
      };
      commit(
        (prev) => ({ ...prev, categories: [...prev.categories, item] }),
        `دسته‌بندی «${item.titleDesktop}» ایجاد شد`,
        'success',
      );
    },
    [commit, state.categories.length],
  );

  const updateCategory = useCallback(
    (slug, patch) => {
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
        }),
        `دسته‌بندی «${patch.titleDesktop || slug}» ویرایش شد`,
      );
    },
    [commit],
  );

  const deleteCategory = useCallback(
    (slug) => {
      commit(
        (prev) => ({ ...prev, categories: prev.categories.filter((c) => c.slug !== slug) }),
        `دسته‌بندی «${slug}» حذف شد`,
        'error',
      );
    },
    [commit],
  );

  // --- RARE COLLECTIONS / VAULT CRUD ---
  const createVaultItem = useCallback(
    (item) => {
      const priceNumeric = Number(item.priceNumeric) || 45000000;
      const next = {
        ...item,
        id: item.id || `vault-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
        mobileVisible: item.mobileVisible !== false,
      };
      commit(
        (prev) => ({ ...prev, vaultItems: [next, ...prev.vaultItems] }),
        `آیتم والْت «${next.title}» اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const updateVaultItem = useCallback(
    (id, patch) => {
      commit(
        (prev) => ({
          ...prev,
          vaultItems: prev.vaultItems.map((v) => {
            if (v.id !== id) return v;
            const priceNumeric =
              patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : v.priceNumeric;
            return {
              ...v,
              ...patch,
              priceNumeric,
              price:
                patch.priceNumeric !== undefined
                  ? formatTomanString(priceNumeric)
                  : patch.price || v.price,
            };
          }),
        }),
        `آیتم والْت «${patch.title || id}» به‌روزرسانی شد`,
      );
    },
    [commit],
  );

  const deleteVaultItem = useCallback(
    (id) => {
      commit(
        (prev) => ({ ...prev, vaultItems: prev.vaultItems.filter((v) => v.id !== id) }),
        `آیتم والْت «${id}» حذف شد`,
        'error',
      );
    },
    [commit],
  );

  const updateVaultMaterial = useCallback(
    (id, patch) => {
      commit(
        (prev) => ({
          ...prev,
          vaultMaterials: prev.vaultMaterials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }),
        `مشخصه متریال والْت «${patch.title || id}» ویرایش شد`,
      );
    },
    [commit],
  );

  // --- SHOWCASE (HERO MODELS, LOOKBOOK, BRANDS) ---
  const updateHeroModel = useCallback(
    (id, patch) => {
      commit(
        (prev) => ({
          ...prev,
          heroModels: prev.heroModels.map((h) => {
            if (h.id !== id) return h;
            const priceNumeric =
              patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : h.priceNumeric;
            return {
              ...h,
              ...patch,
              priceNumeric,
              price:
                patch.priceNumeric !== undefined
                  ? formatTomanString(priceNumeric)
                  : patch.price || h.price,
            };
          }),
        }),
        `مدل ویترین اصلی «${patch.title || id}» ویرایش شد`,
      );
    },
    [commit],
  );

  const createHeroModel = useCallback(
    (model) => {
      const priceNumeric = Number(model.priceNumeric) || 29990000;
      const next = {
        ...model,
        id: model.id || `hero-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
        sizes: model.sizes?.length ? model.sizes : ['40', '41', '42', '43', '44'],
      };
      commit(
        (prev) => ({ ...prev, heroModels: [...prev.heroModels, next] }),
        `مدل «${next.title}» به ویترین اصلی اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const deleteHeroModel = useCallback(
    (id) => {
      commit(
        (prev) => ({
          ...prev,
          heroModels: prev.heroModels.length > 1 ? prev.heroModels.filter((h) => h.id !== id) : prev.heroModels,
        }),
        `مدل از ویترین اصلی حذف شد`,
        'error',
      );
    },
    [commit],
  );

  const createLookbookItem = useCallback(
    (item) => {
      const priceNumeric = Number(item.priceNumeric) || 24900000;
      const next = {
        ...item,
        id: item.id || `lookbook-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
      };
      commit(
        (prev) => ({ ...prev, lookbookItems: [...prev.lookbookItems, next] }),
        `کارت لوک‌بوک «${next.title}» اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const updateLookbookItem = useCallback(
    (id, patch) => {
      commit(
        (prev) => ({
          ...prev,
          lookbookItems: prev.lookbookItems.map((l) => {
            if (l.id !== id) return l;
            const priceNumeric =
              patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : l.priceNumeric;
            return {
              ...l,
              ...patch,
              priceNumeric,
              price:
                patch.priceNumeric !== undefined
                  ? formatTomanString(priceNumeric)
                  : patch.price || l.price,
            };
          }),
        }),
        `کارت لوک‌بوک «${patch.title || id}» ویرایش شد`,
      );
    },
    [commit],
  );

  const deleteLookbookItem = useCallback(
    (id) => {
      commit(
        (prev) => ({ ...prev, lookbookItems: prev.lookbookItems.filter((l) => l.id !== id) }),
        `کارت لوک‌بوک حذف شد`,
        'error',
      );
    },
    [commit],
  );

  const addBrand = useCallback(
    (name) => {
      const clean = (name || '').trim().toUpperCase();
      if (!clean) return;
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.includes(clean) ? prev.brands : [...prev.brands, clean],
        }),
        `برند «${clean}» به لیست برندهای مجاز اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const removeBrand = useCallback(
    (name) => {
      commit(
        (prev) => ({ ...prev, brands: prev.brands.filter((b) => b !== name) }),
        `برند «${name}» حذف شد`,
        'error',
      );
    },
    [commit],
  );

  // --- JOURNAL & FAQ ---
  const createJournalArticle = useCallback(
    (article) => {
      const slug =
        (article.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
        `article-${Date.now().toString(36)}`;
      const num = article.num || String(state.journalArticles.length + 1).padStart(2, '0');
      const next = {
        ...JOURNAL_ARCHIVE_ARTICLES[0],
        ...article,
        num,
        slug,
        metaDesktop: `${article.categoryCode || 'JOURNAL'} • ${article.readTime || '۴ دقیقه مطالعه'}`,
        metaMobile: `${article.categoryCode || 'JOURNAL'} • ${article.readTime || '۴ دقیقه'}`,
        summaryMobile: article.summaryMobile || article.summaryDesktop || '',
      };
      commit(
        (prev) => ({ ...prev, journalArticles: [...prev.journalArticles, next] }),
        `مقاله «${next.title}» منتشر شد`,
        'success',
      );
    },
    [commit, state.journalArticles.length],
  );

  const updateJournalArticle = useCallback(
    (slug, patch) => {
      commit(
        (prev) => ({
          ...prev,
          journalArticles: prev.journalArticles.map((a) => (a.slug === slug ? { ...a, ...patch } : a)),
        }),
        `مقاله «${patch.title || slug}» ویرایش شد`,
      );
    },
    [commit],
  );

  const deleteJournalArticle = useCallback(
    (slug) => {
      commit(
        (prev) => ({
          ...prev,
          journalArticles: prev.journalArticles.filter((a) => a.slug !== slug),
        }),
        `مقاله «${slug}» حذف شد`,
        'error',
      );
    },
    [commit],
  );

  const createFaqItem = useCallback(
    (faq) => {
      const item = {
        id: `faq-${Date.now().toString(36)}`,
        questionDesktop: faq.questionDesktop,
        questionMobile: faq.questionMobile || faq.questionDesktop,
        answerDesktop: faq.answerDesktop,
        answerMobile: faq.answerMobile || faq.answerDesktop,
        defaultOpen: Boolean(faq.defaultOpen),
      };
      commit(
        (prev) => ({ ...prev, faqItems: [...prev.faqItems, item] }),
        `پرسش متداول جدید اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const deleteFaqItem = useCallback(
    (id) => {
      commit(
        (prev) => ({ ...prev, faqItems: prev.faqItems.filter((f) => f.id !== id) }),
        `پرسش متداول حذف شد`,
        'error',
      );
    },
    [commit],
  );

  const resetAllStoreData = useCallback(() => {
    const fresh = buildInitialState();
    fresh.activityLog = [makeLogEntry('تمامی داده‌های فروشگاه به حالت کارخانه بازنشانی شد', 'warning')];
    setState(fresh);
    try {
      window.localStorage.removeItem(STORE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const catalogProducts = useMemo(
    () => state.products.filter((p) => !p.isExtra),
    [state.products],
  );

  const getProductDetail = useCallback(
    (id) => buildProductDetail(id, state.products),
    [state.products],
  );

  const value = useMemo(
    () => ({
      ...state,
      catalogProducts,
      euCmMap: EU_CM_MAP,
      getProductDetail,
      createProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      updateProductSizeStock,
      toggleProductStock,
      createCategory,
      updateCategory,
      deleteCategory,
      createVaultItem,
      updateVaultItem,
      deleteVaultItem,
      updateVaultMaterial,
      createHeroModel,
      updateHeroModel,
      deleteHeroModel,
      createLookbookItem,
      updateLookbookItem,
      deleteLookbookItem,
      addBrand,
      removeBrand,
      createJournalArticle,
      updateJournalArticle,
      deleteJournalArticle,
      createFaqItem,
      deleteFaqItem,
      resetAllStoreData,
    }),
    [
      state,
      catalogProducts,
      getProductDetail,
      createProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      updateProductSizeStock,
      toggleProductStock,
      createCategory,
      updateCategory,
      deleteCategory,
      createVaultItem,
      updateVaultItem,
      deleteVaultItem,
      updateVaultMaterial,
      createHeroModel,
      updateHeroModel,
      deleteHeroModel,
      createLookbookItem,
      updateLookbookItem,
      deleteLookbookItem,
      addBrand,
      removeBrand,
      createJournalArticle,
      updateJournalArticle,
      deleteJournalArticle,
      createFaqItem,
      deleteFaqItem,
      resetAllStoreData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
