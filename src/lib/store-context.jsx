import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BRANDS_ROSTER,
  CATALOG_PRODUCTS,
  CATEGORIES,
  EU_CM_MAP,
  EXTRA_PRODUCTS,
  FAQ_ITEMS,
  getProductDetail as buildProductDetail,
  HERO_MODELS,
  IMAGES,
  JOURNAL_ARCHIVE_ARTICLES,
  LOOKBOOK_ITEMS,
  PRODUCT_DETAILS_BY_ID,
  VAULT_ITEMS,
  VAULT_MATERIALS,
} from '@/data/kicklab';
import {
  extractJoorchinError,
  getRecordId,
  isObjectIdLike,
  joorchinAdminClient,
  joorchinClient,
  unwrapRecord,
  unwrapRows,
} from '@/lib/joorchin';
import { formatTomanString, StoreContext } from '@/lib/store-context-ref';

const STORE_STORAGE_KEY = 'kicklab_admin_store_v1';

/* MOCK DATA COMMENTED OUT FOR BACKEND TESTING
const DEFAULT_ACTIVE_DROPS = [
  {
    id: 'aj1-low-bred-toe',
    brandKey: 'jordan',
    tier: 'feature',
    status: 'active',
    img: IMAGES.bentoJordanBredToe,
    alt: 'استایل خیابانی با کتونی Air Jordan 1 Low',
    badgePrimary: 'انتخاب سردبیر',
    stockDesktop: '۴ جفت باقی‌مانده',
    stockMobile: '۴ جفت موجود',
    brandLineDesktop: 'JORDAN BRAND • SKU: 553558-161',
    brandLineMobile: 'JORDAN BRAND',
    title: "Air Jordan 1 Low 'Bred Toe'",
    desc: 'چرم طبیعی دانه کامل با کپسول Air-Sole در پاشنه و دوخت دست‌دوز.',
    price: '۲۸,۹۹۰,۰۰۰ تومان',
    priceNumeric: 28990000,
    sizes: ['41', '42', '43', '44'],
    defaultSize: '42',
    productLink: '/product/aj1-bred-toe',
  },
  {
    id: 'nb-2002r-protection',
    brandKey: 'nb',
    tier: 'feature',
    status: 'active',
    img: IMAGES.nb1906r,
    alt: 'New Balance 2002R Protection Pack',
    badgePrimary: 'نسخه محدود',
    badgeSecondaryStyle: true,
    stockDesktop: '۳ جفت باقی‌مانده',
    stockMobile: '۳ جفت موجود',
    brandLineDesktop: 'NEW BALANCE • SKU: M2002RDA',
    brandLineMobile: 'NEW BALANCE',
    title: "NB 2002R 'Protection Pack'",
    desc: 'پنل‌های جیر خام برش‌خورده با زیره جذب ضربه N-ergy و مش تنفس‌پذیر.',
    price: '۲۱,۵۰۰,۰۰۰ تومان',
    priceNumeric: 21500000,
    sizes: ['40', '41', '42', '43'],
    defaultSize: '41',
    productLink: '/product/nb-9060',
  },
  {
    id: 'salomon-xt6-carbon',
    brandKey: 'nb',
    tier: 'studio',
    status: 'active',
    img: IMAGES.nikeMetcon9,
    alt: 'Salomon XT-6 Carbon Silver',
    tag: 'TRAIL TECH',
    tagStyle: 'dark',
    brandLineDesktop: 'SALOMON • L41086600',
    brandLineMobile: 'SALOMON',
    title: "Salomon XT-6 'Carbon Silver'",
    mobileTitle: 'XT-6 Carbon Silver',
    price: '۲۴,۸۰۰,۰۰۰ تومان',
    mobileShortPrice: '۲۴,۸۰۰,۰۰۰ ت',
    priceNumeric: 24800000,
    sizes: ['41', '42', '43'],
    defaultSize: '42',
  },
  {
    id: 'nb-9060-rain-cloud',
    brandKey: 'nb',
    tier: 'studio',
    status: 'active',
    img: IMAGES.nb9060,
    alt: 'New Balance 9060 Rain Cloud',
    tag: 'RESTOCKED',
    tagStyle: 'light',
    brandLineDesktop: 'NEW BALANCE • U9060GRY',
    brandLineMobile: 'NEW BALANCE',
    title: "New Balance 9060 'Rain Cloud'",
    mobileTitle: '9060 Rain Cloud',
    price: '۱۹,۴۰۰,۰۰۰ تومان',
    mobileShortPrice: '۱۹,۴۰۰,۰۰۰ ت',
    priceNumeric: 19400000,
    sizes: ['40', '41', '42'],
    defaultSize: '41',
  },
  {
    id: 'adidas-samba-cloud',
    brandKey: 'adidas',
    tier: 'studio-wide-mobile',
    status: 'active',
    img: IMAGES.sambaWhite,
    alt: 'Adidas Samba OG Cloud White',
    tag: 'CLASSIC DROP',
    tagStyle: 'primary',
    brandLineDesktop: 'ADIDAS ORIGINALS • B75806',
    brandLineMobile: 'ADIDAS ORIGINALS',
    title: "Adidas Samba OG 'Cloud White'",
    mobileTitle: "Samba OG 'Cloud White'",
    price: '۱۳,۹۰۰,۰۰۰ تومان',
    mobileShortPrice: '۱۳,۹۰۰,۰۰۰ ت',
    priceNumeric: 13900000,
    sizes: ['39', '40', '42'],
    defaultSize: '40',
  },
];

const DEFAULT_UPCOMING_DROPS = [
  {
    id: 'asics-kayano-14-upcoming',
    img: IMAGES.asicsGelNyc,
    alt: 'ASICS Gel-Kayano 14',
    status: 'upcoming',
    dropTime: 'جمعه • ۱۸:۰۰',
    dropDate: '۲۸ آذر ۱۴۰۵',
    title: "ASICS Gel-Kayano 14 'Cream Metallic'",
    titleMobile: 'ASICS Gel-Kayano 14',
    meta: 'SKU: 1201A019-108 • سایز EU 40 تا 44 • ۸ جفت',
    price: '۱۸,۷۰۰,۰۰۰ تومان',
    priceNumeric: 18700000,
  },
  {
    id: 'nike-killshot-2-navy-upcoming',
    img: IMAGES.killshot2,
    alt: 'Nike Killshot 2',
    status: 'upcoming',
    dropTime: 'سه‌شنبه • ۲۰:۰۰',
    dropDate: '۲ دی ۱۴۰۵',
    title: "Nike Killshot 2 'Sail Midnight Navy'",
    titleMobile: 'Nike Killshot 2 Navy',
    meta: 'SKU: 432997-107 • سایز EU 39 تا 45 • ۱۲ جفت',
    price: '۱۱,۸۰۰,۰۰۰ تومان',
    priceNumeric: 11800000,
  },
];
*/
const DEFAULT_ACTIVE_DROPS = [];

const DEFAULT_UPCOMING_DROPS = [];

function defaultSizeStockFor(sizes = [], inStock = true) {
  const stock = {};
  sizes.forEach((sz, idx) => {
    stock[sz] = inStock ? (idx % 3 === 1 ? 1 : 3) : 0;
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
        : (detail?.colorways || []).map((c) => ({ ...c })),
    sizeStock: p.sizeStock || defaultSizeStockFor(sizes, inStock),
    highlights:
      Array.isArray(p.highlights) && p.highlights.length
        ? p.highlights
        : (detail?.highlights || []).map((h) => ({ ...h })),
    specs:
      Array.isArray(p.specs) && p.specs.length
        ? p.specs
        : [
            { label: 'برند و مدل', value: `${p.brand} — ${p.title}` },
            { label: 'کد محصول (SKU)', value: p.sku, isMono: true },
            ...((detail?.specs || []).slice(2).map((s) => ({ ...s }))),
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
    brandRecords: BRANDS_ROSTER.map((name) => ({ name, slug: name.toLowerCase().replace(/\s+/g, '-'), isAuthorized: true })),
    vaultItems: VAULT_ITEMS.map((v) => ({ ...v })),
    vaultMaterials: VAULT_MATERIALS.map((m, idx) => ({ ...m, id: `vm-${idx + 1}` })),
    heroModels: HERO_MODELS.map((h) => ({ ...h })),
    lookbookItems: LOOKBOOK_ITEMS.map((l) => ({ ...l })),
    drops: [...DEFAULT_ACTIVE_DROPS, ...DEFAULT_UPCOMING_DROPS],
    journalArticles: JOURNAL_ARCHIVE_ARTICLES.map((a) => ({ ...a })),
    faqItems: FAQ_ITEMS.map((f, idx) => ({ ...f, id: `faq-${idx + 1}` })),
    activityLog: [
      {
        id: 'log-init',
        message: 'اتصال به بک‌اند جورچین برقرار شد.',
        time: 'امروز',
        tone: 'neutral',
      },
    ],
  };
}

function readPersistedState() {
  return buildInitialState();
  /* LOCAL STORAGE CACHE COMMENTED OUT FOR BACKEND TESTING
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
  */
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

function parseGalleryList(rawGallery, fallbackTitle = 'محصول') {
  if (!Array.isArray(rawGallery)) return undefined;
  return rawGallery
    .map((item, idx) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed?.img) return parsed;
          } catch {
            // treat as URL
          }
        }
        return {
          img: trimmed,
          alt: `${fallbackTitle} — نمای ${idx + 1}`,
          altMobile: `نمای ${idx + 1}`,
        };
      }
      if (item && typeof item === 'object' && item.img) {
        return item;
      }
      return null;
    })
    .filter(Boolean);
}

function parseLabelValueList(rawList, { detectMono = false } = {}) {
  if (!Array.isArray(rawList)) return undefined;
  return rawList
    .map((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed?.label) return parsed;
          } catch {
            // fallback to colon split
          }
        }
        const colonIdx = trimmed.indexOf(':');
        const label = colonIdx > -1 ? trimmed.slice(0, colonIdx).trim() : trimmed;
        const value = colonIdx > -1 ? trimmed.slice(colonIdx + 1).trim() : '';
        return {
          label,
          value,
          ...(detectMono && /sku|کد محصول/i.test(label) ? { isMono: true } : {}),
        };
      }
      if (item && typeof item === 'object') {
        return item;
      }
      return null;
    })
    .filter(Boolean);
}

function parseJournalSections(rawSections) {
  if (!Array.isArray(rawSections)) return [];
  return rawSections
    .map((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed?.heading || parsed?.body) return parsed;
          } catch {
            // fallback to newline split
          }
        }
        const nlIdx = trimmed.indexOf('\n');
        if (nlIdx > -1) {
          return {
            heading: trimmed.slice(0, nlIdx).trim(),
            body: trimmed.slice(nlIdx + 1).trim(),
          };
        }
        return { heading: trimmed, body: '' };
      }
      if (item && typeof item === 'object') return item;
      return null;
    })
    .filter(Boolean);
}

// Map backend product records + product_variant / review / qa rows back into UI structure
const SKU_TO_LOCAL_ID = {
  '553558-606': 'aj1-reversed-bred',
  U9060ZGD: 'nb-9060',
  B75806: 'adidas-samba',
  '1201A789': 'asics-gel-nyc',
  'IB4525-100': 'nike-killshot-2',
  'FV5029-006': 'aj4-bred-reimagined',
  'DZ2617-001': 'nike-metcon-9',
  '379235-01': 'puma-mb03',
  HQ6351: 'adidas-ultraboost-light',
  M1906RA: 'nb-1906r-silver',
  '1201A019': 'asics-kayano-14',
  '396463-02': 'puma-palermo-og',
  'HJ1875-301': 'vault-basketball-pro',
  '553558-161': 'aj1-bred-toe',
};

function hydrateProductsFromBackend(rawProducts, rawVariants, rawReviews = [], rawQas = []) {
  const defaultBySku = new Map(
    [...CATALOG_PRODUCTS, ...EXTRA_PRODUCTS].map((p) => [p.sku, p]),
  );

  const variantsByProductId = new Map();
  rawVariants.forEach((v) => {
    const pid = typeof v.productId === 'object' ? getRecordId(v.productId) : v.productId;
    if (!pid) return;
    if (!variantsByProductId.has(pid)) variantsByProductId.set(pid, []);
    variantsByProductId.get(pid).push(v);
  });

  const reviewsByProductId = new Map();
  rawReviews.forEach((r) => {
    const pid = typeof r.productId === 'object' ? getRecordId(r.productId) : r.productId;
    if (!pid) return;
    if (!reviewsByProductId.has(pid)) reviewsByProductId.set(pid, []);
    reviewsByProductId.get(pid).push({
      ...r,
      metaMobile: r.metaMobile || r.meta || '',
      bodyMobile: r.bodyMobile || r.body || '',
    });
  });

  const qaByProductId = new Map();
  rawQas.forEach((q) => {
    const pid = typeof q.productId === 'object' ? getRecordId(q.productId) : q.productId;
    if (!pid) return;
    if (!qaByProductId.has(pid)) qaByProductId.set(pid, []);
    qaByProductId.get(pid).push(q);
  });

  return rawProducts.map((rec) => {
    const recId = getRecordId(rec);
    const seedMatch = defaultBySku.get(rec.sku);
    const variants = variantsByProductId.get(recId) || [];
    const reviews = reviewsByProductId.get(recId) || [];
    const qa = qaByProductId.get(recId) || [];

    const sizeSet = new Set();
    const sizeStock = {};
    const colorMap = new Map();
    const variantRecords = {};

    variants.forEach((v) => {
      const sz = String(v.sizeEu || '').trim();
      if (sz) {
        sizeSet.add(sz);
        sizeStock[sz] = Math.max(Number(sizeStock[sz] || 0), Number(v.stock || 0));
        variantRecords[`${v.colorId || v.colorShortLabel}_${sz}`] = getRecordId(v);
      }
      const colorKey = v.colorId || v.colorShortLabel;
      if (colorKey && !colorMap.has(colorKey)) {
        colorMap.set(colorKey, {
          id: colorKey,
          label: v.colorLabel || v.colorShortLabel,
          shortLabel: v.colorShortLabel,
          swatchClass: v.swatchClass || 'bg-light-primary border border-light-outline-variant',
        });
      }
    });

    const sizes = sizeSet.size
      ? [...sizeSet].sort((a, b) => Number(a) - Number(b))
      : seedMatch?.sizes || ['40', '41', '42', '43'];

    const priceNumeric = Number(rec.priceNumeric) || seedMatch?.priceNumeric || 25000000;

    return normalizeProduct(
      {
        ...seedMatch,
        ...rec,
        _id: recId,
        id: seedMatch?.id || SKU_TO_LOCAL_ID[rec.sku] || recId,
        priceNumeric,
        price: rec.price || formatTomanString(priceNumeric),
        gallery: parseGalleryList(rec.gallery, rec.title) || seedMatch?.gallery,
        highlights: parseLabelValueList(rec.highlights) || seedMatch?.highlights,
        specs: parseLabelValueList(rec.specs, { detectMono: true }) || seedMatch?.specs,
        reviews,
        qa,
        sizes,
        sizeStock: Object.keys(sizeStock).length ? sizeStock : defaultSizeStockFor(sizes, rec.inStock !== false),
        colorways: colorMap.size ? [...colorMap.values()] : seedMatch?.colorways,
        variantRecords,
      },
      Boolean(rec.isExtra),
    );
  });
}

function sanitizeForJoorchin(obj) {
  const clean = {};
  Object.entries(obj).forEach(([key, val]) => {
    if (key.startsWith('_') || key === 'variantRecords') return;
    if (val === undefined) return;
    if (key === 'gallery' && Array.isArray(val)) {
      clean[key] = val.map((item) => (typeof item === 'string' ? item : item?.img || '')).filter(Boolean);
      return;
    }
    if ((key === 'highlights' || key === 'specs') && Array.isArray(val)) {
      clean[key] = val.map((item) =>
        typeof item === 'string' ? item : `${item?.label || ''}: ${item?.value || ''}`,
      );
      return;
    }
    if (key === 'sections' && Array.isArray(val)) {
      clean[key] = val.map((item) =>
        typeof item === 'string' ? item : `${item?.heading || ''}\n${item?.body || ''}`,
      );
      return;
    }
    clean[key] = val;
  });
  return clean;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(readPersistedState);
  const [storefrontConfig, setStorefrontConfig] = useState({
    settings: { currency: 'IRT', taxRate: 0, taxIncluded: false },
    shippingMethods: [],
    pickupLocations: [],
  });
  const [backendStatus, setBackendStatus] = useState({
    loading: true,
    syncing: false,
    connected: false,
    hasBackendData: false,
    lastSyncedAt: null,
    error: null,
    counts: {},
  });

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

  const syncFromBackend = useCallback(async () => {
    setBackendStatus((prev) => ({ ...prev, syncing: true, error: null }));
    try {
      const results = await Promise.allSettled([
        joorchinClient.entities.brand.list(undefined, 100),
        joorchinClient.entities.category.list('created_at', 100),
        joorchinClient.entities.product.list('-created_at', 200),
        joorchinClient.entities.product_variant.list(undefined, 500),
        joorchinClient.entities.rare_collection_item.list(undefined, 100),
        joorchinClient.entities.vault_material.list('created_at', 50),
        joorchinClient.entities.drop.list(undefined, 100),
        joorchinClient.entities.hero_spotlight.list('created_at', 50),
        joorchinClient.entities.lookbook_item.list(undefined, 50),
        joorchinClient.entities.journal_article.list('created_at', 100),
        joorchinClient.entities.faq_item.list(undefined, 100),
        joorchinClient.entities.product_review.list(undefined, 200),
        joorchinClient.entities.product_qa.list(undefined, 200),
        joorchinClient.site.plugin('ecommerce').records('product').list({ limit: 200 }),
        joorchinClient.site.plugin('ecommerce').action('storefront', { method: 'GET' }),
      ]);

      const readList = (res) =>
        res.status === 'fulfilled' ? unwrapRows(res.value) : null;

      const [
        brandRows,
        categoryRows,
        productRows,
        variantRows,
        vaultRows,
        vaultMatRows,
        dropRows,
        heroRows,
        lookbookRows,
        journalRows,
        faqRows,
        reviewRows,
        qaRows,
        ecomProductRows,
      ] = results.slice(0, 14).map(readList);

      const storefrontRes = results[14];
      if (storefrontRes?.status === 'fulfilled' && storefrontRes.value) {
        setStorefrontConfig({
          settings: storefrontRes.value.settings || { currency: 'IRT', taxRate: 0, taxIncluded: false },
          shippingMethods: Array.isArray(storefrontRes.value.shippingMethods)
            ? storefrontRes.value.shippingMethods
            : [],
          pickupLocations: Array.isArray(storefrontRes.value.pickupLocations)
            ? storefrontRes.value.pickupLocations
            : [],
        });
      }

      const anySucceeded = results.some((r) => r.status === 'fulfilled');
      const counts = {
        brand: brandRows?.length ?? 0,
        category: categoryRows?.length ?? 0,
        product: productRows?.length ?? 0,
        ecommerce_product: ecomProductRows?.length ?? 0,
        product_variant: variantRows?.length ?? 0,
        rare_collection_item: vaultRows?.length ?? 0,
        drop: dropRows?.length ?? 0,
        hero_spotlight: heroRows?.length ?? 0,
        lookbook_item: lookbookRows?.length ?? 0,
        journal_article: journalRows?.length ?? 0,
        faq_item: faqRows?.length ?? 0,
      };
      const hasBackendData =
        (productRows?.length || 0) > 0 ||
        (ecomProductRows?.length || 0) > 0 ||
        (categoryRows?.length || 0) > 0;

      if (anySucceeded) {
        const productIdMap = new Map();
        const ecomBySku = new Map();
        const ecomByTitle = new Map();
        (ecomProductRows || []).forEach((ep) => {
          const eid = getRecordId(ep);
          if (!eid) return;
          if (ep.sku) ecomBySku.set(String(ep.sku).toLowerCase(), { ...ep, _id: eid });
          if (ep.slug) ecomBySku.set(String(ep.slug).toLowerCase(), { ...ep, _id: eid });
          if (ep.title) ecomByTitle.set(String(ep.title).toLowerCase(), { ...ep, _id: eid });
        });

        let hydratedProducts =
          productRows && productRows.length > 0
            ? hydrateProductsFromBackend(
                productRows,
                variantRows || [],
                reviewRows || [],
                qaRows || [],
              )
            : null;

        if ((!hydratedProducts || hydratedProducts.length === 0) && ecomProductRows?.length > 0) {
          hydratedProducts = ecomProductRows.map((ep) => {
            const eid = getRecordId(ep);
            const priceNum = Number(ep.price ?? ep.priceNumeric ?? 0);
            const sizes = Array.isArray(ep.variants) && ep.variants.length
              ? [...new Set(ep.variants.map((v) => String(v.size || '')).filter(Boolean))]
              : ['40', '41', '42', '43'];
            const img = ep.images?.main || ep.image || ep.img || '/images/hero_jordan_bred.jpg';
            return normalizeProduct(
              {
                _id: eid,
                ecommerceId: eid,
                id: ep.slug || eid,
                title: ep.title,
                sku: ep.sku || ep.slug || eid,
                brand: ep.brand || 'KICKLAB',
                priceNumeric: priceNum,
                price: formatTomanString(priceNum),
                img,
                gallery: (ep.images?.gallery || [img]).map((g, idx) => ({
                  img: g,
                  alt: `${ep.title} — ${idx + 1}`,
                })),
                inStock: ep.status !== 'UNMARKETABLE' && Number(ep.stock ?? 1) > 0,
                sizes,
                ecommerceVariants: ep.variants || [],
              },
              false,
            );
          });
        }

        if (hydratedProducts) {
          hydratedProducts = hydratedProducts.map((p) => {
            const matchedEcom =
              (p.sku && ecomBySku.get(String(p.sku).toLowerCase())) ||
              (p.id && ecomBySku.get(String(p.id).toLowerCase())) ||
              (p.title && ecomByTitle.get(String(p.title).toLowerCase()));
            if (p._id) productIdMap.set(p._id, p.id);
            return matchedEcom
              ? {
                  ...p,
                  ecommerceId: matchedEcom._id,
                  ecommerceVariants: Array.isArray(matchedEcom.variants)
                    ? matchedEcom.variants
                    : [],
                }
              : p;
          });
        }

        const resolveProductRef = (val) => {
          const rawId = typeof val === 'object' ? getRecordId(val) : val;
          return productIdMap.get(rawId) || rawId;
        };

        setState((prev) => {
          const next = {
            ...prev,
            ...(brandRows && brandRows.length > 0
              ? {
                  brandRecords: brandRows.map((b) => ({ ...b, _id: getRecordId(b) })),
                  brands: brandRows.map((b) => b.name).filter(Boolean),
                }
              : {}),
            ...(categoryRows && categoryRows.length > 0
              ? {
                  categories: categoryRows
                    .map((c) => ({ ...c, _id: getRecordId(c) }))
                    .sort((a, b) => String(a.num || '').localeCompare(String(b.num || ''))),
                }
              : {}),
            ...(hydratedProducts
              ? {
                  products: [...hydratedProducts].sort(
                    (a, b) => Number(b.newest || 0) - Number(a.newest || 0),
                  ),
                }
              : {}),
            ...(vaultRows && vaultRows.length > 0
              ? {
                  vaultItems: vaultRows.map((v) => ({
                    ...v,
                    _id: getRecordId(v),
                    id: v.id || getRecordId(v),
                    price: v.price || formatTomanString(v.priceNumeric),
                    productId: resolveProductRef(v.productId),
                  })),
                }
              : {}),
            ...(vaultMatRows && vaultMatRows.length > 0
              ? {
                  vaultMaterials: vaultMatRows
                    .map((m) => ({
                      ...m,
                      _id: getRecordId(m),
                      id: getRecordId(m),
                    }))
                    .sort((a, b) => String(a.code || '').localeCompare(String(b.code || ''))),
                }
              : {}),
            ...(dropRows && dropRows.length > 0
              ? {
                  drops: dropRows.map((d) => ({
                    ...d,
                    _id: getRecordId(d),
                    id: d.id || getRecordId(d),
                    price: d.price || formatTomanString(d.priceNumeric),
                    productId: resolveProductRef(d.productId),
                  })),
                }
              : {}),
            ...(heroRows && heroRows.length > 0
              ? {
                  heroModels: heroRows
                    .map((h) => ({
                      ...h,
                      _id: getRecordId(h),
                      id: h.id || getRecordId(h),
                      price: h.price || formatTomanString(h.priceNumeric),
                      productId: resolveProductRef(h.productId),
                    }))
                    .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
                }
              : {}),
            ...(lookbookRows && lookbookRows.length > 0
              ? {
                  lookbookItems: lookbookRows.map((l) => ({
                    ...l,
                    _id: getRecordId(l),
                    id: l.id || getRecordId(l),
                    price: l.price || formatTomanString(l.priceNumeric),
                    productId: resolveProductRef(l.productId),
                  })),
                }
              : {}),
            ...(journalRows && journalRows.length > 0
              ? {
                  journalArticles: journalRows
                    .map((a) => ({
                      ...a,
                      _id: getRecordId(a),
                      sections: parseJournalSections(a.sections),
                      metaDesktop: a.metaDesktop || `${a.categoryCode || 'JOURNAL'} • ${a.readTime || '۴ دقیقه مطالعه'}`,
                      metaMobile: a.metaMobile || `${a.categoryCode || 'JOURNAL'} • ${a.readTime || '۴ دقیقه'}`,
                      summaryMobile: a.summaryMobile || a.summaryDesktop || '',
                    }))
                    .sort((a, b) => String(a.num || '').localeCompare(String(b.num || ''))),
                }
              : {}),
            ...(faqRows && faqRows.length > 0
              ? {
                  faqItems: faqRows.map((f) => ({
                    ...f,
                    _id: getRecordId(f),
                    id: getRecordId(f),
                  })),
                }
              : {}),
          };
          try {
            window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }

      setBackendStatus({
        loading: false,
        syncing: false,
        connected: anySucceeded,
        hasBackendData,
        lastSyncedAt: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        error: anySucceeded ? null : 'امکان دریافت اطلاعات از سرور جورچین وجود نداشت.',
        counts,
      });
    } catch (err) {
      setBackendStatus((prev) => ({
        ...prev,
        loading: false,
        syncing: false,
        connected: false,
        error: extractJoorchinError(err, 'خطا در همگام‌سازی با سرور جورچین'),
      }));
    }
  }, []);

  useEffect(() => {
    syncFromBackend();
  }, [syncFromBackend]);

  const buildEcommerceProductPayload = useCallback((prod) => {
    const totalUnits = (prod.sizes || []).reduce(
      (sum, sz) => sum + Number(prod.sizeStock?.[sz] ?? 0),
      0,
    );
    const slugBase = String(prod.sku || prod.id || prod.title || Date.now())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const variants = [];
    (prod.colorways || [{ id: 'default', shortLabel: 'اصلی', label: 'اصلی' }]).forEach((cw) => {
      (prod.sizes || ['42']).forEach((sz) => {
        variants.push({
          sku: `${prod.sku || slugBase}-${cw.id}-${sz}`,
          title: `${cw.shortLabel || cw.label || 'اصلی'} — EU ${sz}`,
          size: sz,
          color: cw.shortLabel || cw.label || 'اصلی',
          price: Number(prod.priceNumeric || 0),
          stock: Number(prod.sizeStock?.[sz] ?? 0),
        });
      });
    });

    return {
      title: prod.title,
      titleEn: prod.title,
      slug: slugBase,
      sku: prod.sku || slugBase.toUpperCase(),
      description: prod.overviewLead || prod.description || prod.title,
      price: Number(prod.priceNumeric || 0),
      stock: prod.inStock === false ? 0 : Math.max(1, totalUnits),
      status: prod.inStock === false ? 'UNMARKETABLE' : 'MARKETABLE',
      productType: 'PRODUCT',
      image: prod.img,
      img: prod.img,
      images: {
        main: prod.img,
        gallery: (prod.gallery || []).map((g) => (typeof g === 'string' ? g : g?.img)).filter(Boolean),
      },
      brand: prod.brand,
      variants,
    };
  }, []);

  const syncProductsToEcommercePlugin = useCallback(async () => {
    if (!joorchinAdminClient.auth.getSession()?.access_token) {
      return { ok: false, error: 'برای انتقال به پلاگین فروشگاهی باید با حساب مدیر وارد شوید.' };
    }
    setBackendStatus((prev) => ({ ...prev, syncing: true, error: null }));
    try {
      const existingEcom = unwrapRows(
        await joorchinAdminClient.backoffice.ecommerce.listCatalogProducts({ limit: 200 }),
      );
      let created = 0;
      let updated = 0;

      for (const prod of state.products) {
        const payload = buildEcommerceProductPayload(prod);
        const found = existingEcom.find(
          (row) =>
            (prod.ecommerceId && getRecordId(row) === prod.ecommerceId) ||
            (payload.sku && row.sku === payload.sku) ||
            (payload.slug && row.slug === payload.slug) ||
            row.title === prod.title ||
            row.name === prod.title,
        );
        const idPatch = found ? { _id: getRecordId(found) } : {};
        const candidates = [
          { ...idPatch, ...payload },
          {
            ...idPatch,
            title: payload.title,
            slug: payload.slug,
            description: payload.description,
            price: payload.price,
            stock: payload.stock,
            status: payload.status,
            images: payload.images,
          },
          {
            ...idPatch,
            title: payload.title,
            slug: payload.slug,
            description: payload.description,
            price: payload.price,
            stock: payload.stock,
            ...(payload.image ? { image: payload.image } : {}),
          },
          {
            ...idPatch,
            name: payload.title,
            slug: payload.slug,
            description: payload.description,
            price: payload.price,
            stock: payload.stock,
            ...(payload.image ? { image: payload.image } : {}),
          },
          {
            ...idPatch,
            title: payload.title,
            price: payload.price,
            stock: payload.stock,
          },
        ];

        let saved = false;
        let lastErr = null;
        for (const candidate of candidates) {
          try {
            await joorchinAdminClient.backoffice.ecommerce.saveProduct(candidate);
            saved = true;
            break;
          } catch (err) {
            lastErr = err;
          }
        }
        if (!saved && lastErr) {
          throw lastErr;
        }
        if (found) updated += 1;
        else created += 1;
      }

      commit(
        (prev) => prev,
        `همگام‌سازی پلاگین فروشگاهی انجام شد (${created} جدید، ${updated} بروزرسانی)`,
        'success',
      );
      await syncFromBackend();
      return { ok: true, created, updated };
    } catch (err) {
      const msg = extractJoorchinError(err, 'خطا در همگام‌سازی محصولات با پلاگین فروشگاهی');
      setBackendStatus((prev) => ({ ...prev, syncing: false, error: msg }));
      commit((prev) => prev, msg, 'error');
      return { ok: false, error: msg };
    }
  }, [buildEcommerceProductPayload, commit, state.products, syncFromBackend]);

  // Seed all default models into Joorchin Studio database in relational order
  const seedBackendDefaults = useCallback(async () => {
    setBackendStatus((prev) => ({ ...prev, syncing: true, error: null }));
    try {
      const defaults = buildInitialState();

      // 1. Brands
      const brandMap = new Map();
      const existingBrands = unwrapRows(await joorchinAdminClient.entities.brand.list(undefined, 100));
      existingBrands.forEach((b) => brandMap.set(b.name, getRecordId(b)));
      for (const name of defaults.brands) {
        if (!brandMap.has(name)) {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.brand.create({
              name,
              slug: name.toLowerCase().replace(/\s+/g, '-'),
              isAuthorized: true,
            }),
          );
          brandMap.set(name, getRecordId(created));
        }
      }

      // 2. Categories
      const catMap = new Map();
      const existingCats = unwrapRows(await joorchinAdminClient.entities.category.list(undefined, 100));
      existingCats.forEach((c) => catMap.set(c.slug, getRecordId(c)));
      for (const cat of defaults.categories) {
        if (!catMap.has(cat.slug)) {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.category.create(sanitizeForJoorchin(cat)),
          );
          catMap.set(cat.slug, getRecordId(created));
        }
      }

      // 3. Products + Variants
      const prodMap = new Map();
      const existingProds = unwrapRows(await joorchinAdminClient.entities.product.list(undefined, 200));
      existingProds.forEach((p) => prodMap.set(p.sku, getRecordId(p)));

      for (const prod of defaults.products) {
        let remoteProdId = prodMap.get(prod.sku);
        if (!remoteProdId) {
          const {
            id: _localId,
            sizes: _sizes,
            sizeStock: _sizeStock,
            colorways: _colorways,
            ...rest
          } = prod;
          const payload = sanitizeForJoorchin({
            ...rest,
            brandId: brandMap.get(prod.brand),
            primaryCategoryId: catMap.get(prod.categories?.[0]),
          });
          const created = unwrapRecord(await joorchinAdminClient.entities.product.create(payload));
          remoteProdId = getRecordId(created);
          prodMap.set(prod.sku, remoteProdId);

          if (remoteProdId) {
            const primaryColor = prod.colorways?.[0] || {
              id: 'default',
              label: 'اصلی',
              shortLabel: 'اصلی',
              swatchClass: 'bg-light-primary',
            };
            const variantPayloads = (prod.sizes || []).map((sz) => ({
              productId: remoteProdId,
              colorId: primaryColor.id,
              colorLabel: primaryColor.label,
              colorShortLabel: primaryColor.shortLabel,
              swatchClass: primaryColor.swatchClass,
              sizeEu: sz,
              sizeCm: EU_CM_MAP[sz]?.cm || '26.5',
              stock: Number(prod.sizeStock?.[sz] ?? 2),
              isAvailable: prod.inStock !== false,
            }));
            if (variantPayloads.length > 0) {
              await joorchinAdminClient.entities.product_variant.bulkCreate(variantPayloads);
            }
          }
        }
      }

      // Helper to resolve product objectId by local id
      const localProdToRemote = (localId) => {
        const found = defaults.products.find((p) => p.id === localId);
        return found ? prodMap.get(found.sku) : undefined;
      };

      // 4. Rare Collections
      const existingVault = unwrapRows(
        await joorchinAdminClient.entities.rare_collection_item.list(undefined, 100),
      );
      if (existingVault.length === 0) {
        await joorchinAdminClient.entities.rare_collection_item.bulkCreate(
          defaults.vaultItems.map((v) =>
            sanitizeForJoorchin({
              ...v,
              productId: localProdToRemote(v.id),
            }),
          ),
        );
      }

      // 5. Vault Materials
      const existingVaultMats = unwrapRows(
        await joorchinAdminClient.entities.vault_material.list(undefined, 50),
      );
      if (existingVaultMats.length === 0) {
        await joorchinAdminClient.entities.vault_material.bulkCreate(
          defaults.vaultMaterials.map((m) => sanitizeForJoorchin(m)),
        );
      }

      // 6. Drops
      const existingDrops = unwrapRows(await joorchinAdminClient.entities.drop.list(undefined, 100));
      if (existingDrops.length === 0) {
        await joorchinAdminClient.entities.drop.bulkCreate(
          defaults.drops.map((d) =>
            sanitizeForJoorchin({
              title: d.title,
              productId: localProdToRemote(d.id),
              brandKey: d.brandKey || 'jordan',
              status: d.status || 'active',
              tier: d.tier || 'studio',
              badgePrimary: d.badgePrimary || d.tag || '',
              stockLabel: d.stockDesktop || d.meta || '',
              desc: d.desc || '',
              priceNumeric: d.priceNumeric || 0,
              price: d.price || '',
              sizes: d.sizes || [],
              defaultSize: d.defaultSize || '',
              dropDate: d.dropDate || '',
              dropTime: d.dropTime || '',
              img: d.img || '',
            }),
          ),
        );
      }

      // 7. Hero Spotlight
      const existingHero = unwrapRows(
        await joorchinAdminClient.entities.hero_spotlight.list(undefined, 50),
      );
      if (existingHero.length === 0) {
        await joorchinAdminClient.entities.hero_spotlight.bulkCreate(
          defaults.heroModels.map((h, idx) =>
            sanitizeForJoorchin({
              ...h,
              productId: localProdToRemote(h.productId || h.id),
              sortOrder: idx + 1,
            }),
          ),
        );
      }

      // 8. Lookbook
      const existingLookbook = unwrapRows(
        await joorchinAdminClient.entities.lookbook_item.list(undefined, 50),
      );
      if (existingLookbook.length === 0) {
        await joorchinAdminClient.entities.lookbook_item.bulkCreate(
          defaults.lookbookItems.map((l) =>
            sanitizeForJoorchin({
              ...l,
              productId: localProdToRemote(l.productId),
            }),
          ),
        );
      }

      // 9. Journal Articles
      const existingJournal = unwrapRows(
        await joorchinAdminClient.entities.journal_article.list(undefined, 100),
      );
      if (existingJournal.length === 0) {
        await joorchinAdminClient.entities.journal_article.bulkCreate(
          defaults.journalArticles.map((a) => sanitizeForJoorchin(a)),
        );
      }

      // 10. FAQ
      const existingFaq = unwrapRows(
        await joorchinAdminClient.entities.faq_item.list(undefined, 100),
      );
      if (existingFaq.length === 0) {
        await joorchinAdminClient.entities.faq_item.bulkCreate(
          defaults.faqItems.map((f) => sanitizeForJoorchin(f)),
        );
      }

      commit(
        (prev) => prev,
        'تمامی داده‌های اولیه با موفقیت به سرور جورچین ارسال و ذخیره شد',
        'success',
      );
      await syncFromBackend();
      await syncProductsToEcommercePlugin();
      return { ok: true };
    } catch (err) {
      const msg = extractJoorchinError(err, 'ارسال داده‌ها به سرور جورچین با خطا مواجه شد.');
      setBackendStatus((prev) => ({ ...prev, syncing: false, error: msg }));
      commit((prev) => prev, msg, 'error');
      return { ok: false, error: msg };
    }
  }, [commit, syncFromBackend, syncProductsToEcommercePlugin]);

  // --- PRODUCTS CRUD & STOCK/VARIANTS ---
  const createProduct = useCallback(
    async (payload) => {
      const localId =
        (payload.id || '').trim() ||
        `${(payload.brand || 'kl').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      const sizes = payload.sizes?.length ? payload.sizes : ['40', '41', '42', '43'];
      const minSize = sizes[0];
      const maxSize = sizes[sizes.length - 1];
      const priceNumeric = Number(payload.priceNumeric) || 25000000;
      const newProd = normalizeProduct(
        {
          ...payload,
          id: localId,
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

      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const brandRec = state.brandRecords.find((b) => b.name === newProd.brand);
          const catRec = state.categories.find((c) => c.slug === newProd.categories?.[0]);
          const {
            id: _idField,
            sizes: _s,
            sizeStock: _ss,
            colorways: _cw,
            ...rest
          } = newProd;
          const created = unwrapRecord(
            await joorchinAdminClient.entities.product.create(
              sanitizeForJoorchin({
                ...rest,
                ...(isObjectIdLike(brandRec?._id) ? { brandId: brandRec._id } : {}),
                ...(isObjectIdLike(catRec?._id) ? { primaryCategoryId: catRec._id } : {}),
              }),
            ),
          );
          const remoteId = getRecordId(created);
          if (remoteId) {
            newProd._id = remoteId;
            newProd.id = remoteId;
            const cw = newProd.colorways?.[0] || {
              id: 'default',
              label: 'اصلی',
              shortLabel: 'اصلی',
              swatchClass: 'bg-light-primary',
            };
            const variants = newProd.sizes.map((sz) => ({
              productId: remoteId,
              colorId: cw.id,
              colorLabel: cw.label,
              colorShortLabel: cw.shortLabel,
              swatchClass: cw.swatchClass,
              sizeEu: sz,
              sizeCm: EU_CM_MAP[sz]?.cm || '26.5',
              stock: Number(newProd.sizeStock?.[sz] || 0),
              isAvailable: newProd.inStock,
            }));
            if (variants.length) {
              await joorchinAdminClient.entities.product_variant.bulkCreate(variants);
            }
          }
          try {
            const ecomCreated = unwrapRecord(
              await joorchinAdminClient.backoffice.ecommerce.saveProduct(
                buildEcommerceProductPayload(newProd),
              ),
            );
            const eid = getRecordId(ecomCreated);
            if (eid) newProd.ecommerceId = eid;
          } catch {
            // ignore if ecommerce save schema rejects optional fields
          }
        } catch (err) {
          commit((prev) => prev, extractJoorchinError(err, 'خطا در ذخیره محصول در سرور'), 'error');
        }
      }

      commit(
        (prev) => ({ ...prev, products: [newProd, ...prev.products] }),
        `محصول جدید «${newProd.title}» اضافه شد`,
        'success',
      );
      return newProd;
    },
    [buildEcommerceProductPayload, commit, state.brandRecords, state.categories, state.products],
  );

  const updateProduct = useCallback(
    async (id, patch) => {
      const existing = state.products.find((p) => p.id === id || p._id === id);
      const priceNumeric =
        patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : existing?.priceNumeric || 0;
      const sizes = patch.sizes || existing?.sizes || ['42'];
      const minSize = sizes[0] || '40';
      const maxSize = sizes[sizes.length - 1] || minSize;
      const brand = patch.brand ?? existing?.brand ?? 'KICKLAB';
      const updatedFields = {
        ...patch,
        brand,
        sizes,
        priceNumeric,
        price:
          patch.priceNumeric !== undefined
            ? formatTomanString(priceNumeric)
            : patch.price || existing?.price,
        brandRange:
          patch.brandRange ||
          `${brand} • EU ${minSize}${maxSize !== minSize ? `–${maxSize}` : ''}`,
      };

      commit(
        (prev) => ({
          ...prev,
          products: prev.products.map((p) =>
            p.id === id || p._id === id ? { ...p, ...updatedFields } : p,
          ),
        }),
        `محصول «${patch.title || existing?.title || id}» ویرایش شد`,
      );

      const remoteId = existing?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const {
            id: _idField,
            sizes: _s,
            sizeStock: _ss,
            colorways: _cw,
            ...rest
          } = updatedFields;
          await joorchinAdminClient.entities.product.update(remoteId, sanitizeForJoorchin(rest));
          if (existing?.ecommerceId) {
            try {
              await joorchinAdminClient.backoffice.ecommerce.saveProduct({
                _id: existing.ecommerceId,
                ...buildEcommerceProductPayload({ ...existing, ...updatedFields }),
              });
            } catch {
              // ignore ecommerce mirror error
            }
          }
        } catch (err) {
          commit((prev) => prev, extractJoorchinError(err, 'خطا در به‌روزرسانی محصول در سرور'), 'error');
        }
      }
    },
    [buildEcommerceProductPayload, commit, state.products],
  );

  const deleteProduct = useCallback(
    async (id) => {
      const target = state.products.find((p) => p.id === id || p._id === id);
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.filter((p) => p.id !== id && p._id !== id),
        }),
        `محصول «${target?.title || id}» حذف شد`,
        'error',
      );
      const remoteId = target?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.product.delete(remoteId);
          if (target?.ecommerceId) {
            try {
              await joorchinAdminClient.backoffice.ecommerce.deleteProduct(target.ecommerceId);
            } catch {
              // ignore ecommerce delete error
            }
          }
        } catch (err) {
          commit((prev) => prev, extractJoorchinError(err, 'خطا در حذف محصول از سرور'), 'error');
        }
      }
    },
    [commit, state.products],
  );

  const duplicateProduct = useCallback(
    async (id) => {
      const target = state.products.find((p) => p.id === id || p._id === id);
      if (!target) return;
      const { _id: _omit, id: _omitId, ...rest } = target;
      await createProduct({
        ...rest,
        title: `${target.title} (نسخه کپی)`,
        sku: `${target.sku}-CP`,
      });
    },
    [createProduct, state.products],
  );

  const updateProductSizeStock = useCallback(
    async (productId, size, qty) => {
      const cleanQty = Math.max(0, Math.round(Number(qty) || 0));
      const target = state.products.find((p) => p.id === productId || p._id === productId);
      commit((prev) => {
        const found = prev.products.find((p) => p.id === productId || p._id === productId);
        if (!found) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId && p._id !== productId) return p;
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
      }, `موجودی سایز ${size} برای «${target?.title || productId}» به ${cleanQty} جفت تغییر یافت`);

      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const variants = unwrapRows(
            await joorchinAdminClient.entities.product_variant.filter({
              productId: target._id,
              sizeEu: size,
            }),
          );
          if (variants[0]) {
            await joorchinAdminClient.entities.product_variant.update(getRecordId(variants[0]), {
              stock: cleanQty,
              isAvailable: cleanQty > 0,
            });
          } else {
            const cw = target.colorways?.[0] || {
              id: 'default',
              label: 'اصلی',
              shortLabel: 'اصلی',
              swatchClass: 'bg-light-primary',
            };
            await joorchinAdminClient.entities.product_variant.create({
              productId: target._id,
              colorId: cw.id,
              colorLabel: cw.label,
              colorShortLabel: cw.shortLabel,
              swatchClass: cw.swatchClass,
              sizeEu: size,
              sizeCm: EU_CM_MAP[size]?.cm || '26.5',
              stock: cleanQty,
              isAvailable: cleanQty > 0,
            });
          }
        } catch {
          // keep optimistic update
        }
      }
    },
    [commit, state.products],
  );

  const toggleProductStock = useCallback(
    async (productId) => {
      const target = state.products.find((p) => p.id === productId || p._id === productId);
      if (!target) return;
      const nextStatus = !target.inStock;
      await updateProduct(productId, { inStock: nextStatus });
    },
    [state.products, updateProduct],
  );

  // --- CATEGORIES CRUD ---
  const createCategory = useCallback(
    async (cat) => {
      const slug =
        (cat.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') || `cat-${Date.now()}`;
      let item = {
        num: cat.num || String(state.categories.length + 1).padStart(2, '0'),
        slug,
        titleDesktop: cat.titleDesktop || cat.titleMobile || 'دسته‌بندی جدید',
        titleMobile: cat.titleMobile || cat.titleDesktop || 'دسته جدید',
        monoDesktop: cat.monoDesktop || `${slug.toUpperCase()} • جدید`,
        countMobile: cat.countMobile || 'جدید',
        description: cat.description || '',
      };

      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.category.create(sanitizeForJoorchin(item)),
          );
          item = { ...item, ...created, _id: getRecordId(created) };
        } catch (err) {
          commit((prev) => prev, extractJoorchinError(err, 'خطا در ایجاد دسته‌بندی'), 'error');
        }
      }

      commit(
        (prev) => ({ ...prev, categories: [...prev.categories, item] }),
        `دسته‌بندی «${item.titleDesktop}» ایجاد شد`,
        'success',
      );
    },
    [commit, state.categories.length],
  );

  const updateCategory = useCallback(
    async (slug, patch) => {
      const target = state.categories.find((c) => c.slug === slug);
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
        }),
        `دسته‌بندی «${patch.titleDesktop || slug}» ویرایش شد`,
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.category.update(target._id, sanitizeForJoorchin(patch));
        } catch {
          // ignore
        }
      }
    },
    [commit, state.categories],
  );

  const deleteCategory = useCallback(
    async (slug) => {
      const target = state.categories.find((c) => c.slug === slug);
      commit(
        (prev) => ({ ...prev, categories: prev.categories.filter((c) => c.slug !== slug) }),
        `دسته‌بندی «${target?.titleDesktop || slug}» حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.category.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.categories],
  );

  // --- RARE COLLECTIONS / VAULT CRUD ---
  const createVaultItem = useCallback(
    async (item) => {
      const priceNumeric = Number(item.priceNumeric) || 45000000;
      let next = {
        ...item,
        id: item.id || `vault-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
        mobileVisible: item.mobileVisible !== false,
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.rare_collection_item.create(sanitizeForJoorchin(next)),
          );
          next = { ...next, ...created, _id: getRecordId(created), id: getRecordId(created) || next.id };
        } catch (err) {
          commit((prev) => prev, extractJoorchinError(err, 'خطا در ثبت آیتم کمیاب'), 'error');
        }
      }
      commit(
        (prev) => ({ ...prev, vaultItems: [next, ...prev.vaultItems] }),
        `مدل کمیاب «${next.title}» اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const updateVaultItem = useCallback(
    async (id, patch) => {
      const target = state.vaultItems.find((v) => v.id === id || v._id === id);
      const priceNumeric =
        patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : target?.priceNumeric || 0;
      const merged = {
        ...patch,
        priceNumeric,
        price:
          patch.priceNumeric !== undefined ? formatTomanString(priceNumeric) : patch.price || target?.price,
      };
      commit(
        (prev) => ({
          ...prev,
          vaultItems: prev.vaultItems.map((v) =>
            v.id === id || v._id === id ? { ...v, ...merged } : v,
          ),
        }),
        `مدل کمیاب «${patch.title || target?.title || id}» به‌روزرسانی شد`,
      );
      const remoteId = target?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.rare_collection_item.update(
            remoteId,
            sanitizeForJoorchin(merged),
          );
        } catch {
          // ignore
        }
      }
    },
    [commit, state.vaultItems],
  );

  const deleteVaultItem = useCallback(
    async (id) => {
      const target = state.vaultItems.find((v) => v.id === id || v._id === id);
      commit(
        (prev) => ({
          ...prev,
          vaultItems: prev.vaultItems.filter((v) => v.id !== id && v._id !== id),
        }),
        `مدل کمیاب «${target?.title || id}» حذف شد`,
        'error',
      );
      const remoteId = target?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.rare_collection_item.delete(remoteId);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.vaultItems],
  );

  const updateVaultMaterial = useCallback(
    async (id, patch) => {
      const target = state.vaultMaterials.find((m) => m.id === id || m._id === id);
      commit(
        (prev) => ({
          ...prev,
          vaultMaterials: prev.vaultMaterials.map((m) =>
            m.id === id || m._id === id ? { ...m, ...patch } : m,
          ),
        }),
        `مشخصه متریال والْت ویرایش شد`,
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.vault_material.update(target._id, sanitizeForJoorchin(patch));
        } catch {
          // ignore
        }
      }
    },
    [commit, state.vaultMaterials],
  );

  // --- SHOWCASE (HERO MODELS, LOOKBOOK, BRANDS) ---
  const updateHeroModel = useCallback(
    async (id, patch) => {
      const target = state.heroModels.find((h) => h.id === id || h._id === id);
      const priceNumeric =
        patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : target?.priceNumeric || 0;
      const merged = {
        ...patch,
        priceNumeric,
        price:
          patch.priceNumeric !== undefined ? formatTomanString(priceNumeric) : patch.price || target?.price,
      };
      commit(
        (prev) => ({
          ...prev,
          heroModels: prev.heroModels.map((h) =>
            h.id === id || h._id === id ? { ...h, ...merged } : h,
          ),
        }),
        `مدل ویترین اصلی «${patch.title || target?.title || id}» ویرایش شد`,
      );
      const remoteId = target?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.hero_spotlight.update(
            remoteId,
            sanitizeForJoorchin(merged),
          );
        } catch {
          // ignore
        }
      }
    },
    [commit, state.heroModels],
  );

  const createHeroModel = useCallback(
    async (model) => {
      const priceNumeric = Number(model.priceNumeric) || 29990000;
      let next = {
        ...model,
        id: model.id || `hero-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
        sizes: model.sizes?.length ? model.sizes : ['40', '41', '42', '43', '44'],
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.hero_spotlight.create(sanitizeForJoorchin(next)),
          );
          next = { ...next, ...created, _id: getRecordId(created), id: getRecordId(created) || next.id };
        } catch {
          // ignore
        }
      }
      commit(
        (prev) => ({ ...prev, heroModels: [...prev.heroModels, next] }),
        `مدل «${next.title}» به ویترین اصلی اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const deleteHeroModel = useCallback(
    async (id) => {
      const target = state.heroModels.find((h) => h.id === id || h._id === id);
      commit(
        (prev) => ({
          ...prev,
          heroModels:
            prev.heroModels.length > 1
              ? prev.heroModels.filter((h) => h.id !== id && h._id !== id)
              : prev.heroModels,
        }),
        `مدل از ویترین اصلی حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.hero_spotlight.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.heroModels],
  );

  const createLookbookItem = useCallback(
    async (item) => {
      const priceNumeric = Number(item.priceNumeric) || 24900000;
      let next = {
        ...item,
        id: item.id || `lookbook-${Date.now().toString(36)}`,
        priceNumeric,
        price: formatTomanString(priceNumeric),
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.lookbook_item.create(sanitizeForJoorchin(next)),
          );
          next = { ...next, ...created, _id: getRecordId(created), id: getRecordId(created) || next.id };
        } catch {
          // ignore
        }
      }
      commit(
        (prev) => ({ ...prev, lookbookItems: [...prev.lookbookItems, next] }),
        `کارت لوک‌بوک «${next.title}» اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const updateLookbookItem = useCallback(
    async (id, patch) => {
      const target = state.lookbookItems.find((l) => l.id === id || l._id === id);
      const priceNumeric =
        patch.priceNumeric !== undefined ? Number(patch.priceNumeric) : target?.priceNumeric || 0;
      const merged = {
        ...patch,
        priceNumeric,
        price:
          patch.priceNumeric !== undefined ? formatTomanString(priceNumeric) : patch.price || target?.price,
      };
      commit(
        (prev) => ({
          ...prev,
          lookbookItems: prev.lookbookItems.map((l) =>
            l.id === id || l._id === id ? { ...l, ...merged } : l,
          ),
        }),
        `کارت لوک‌بوک «${patch.title || target?.title || id}» ویرایش شد`,
      );
      const remoteId = target?._id || (isObjectIdLike(id) ? id : null);
      if (remoteId && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const matchedProd = state.products.find((p) => p.id === merged.productId);
          await joorchinAdminClient.entities.lookbook_item.update(
            remoteId,
            sanitizeForJoorchin({
              ...merged,
              ...(matchedProd?._id ? { productId: matchedProd._id } : {}),
            }),
          );
        } catch {
          // ignore
        }
      }
    },
    [commit, state.lookbookItems, state.products],
  );

  const deleteLookbookItem = useCallback(
    async (id) => {
      const target = state.lookbookItems.find((l) => l.id === id || l._id === id);
      commit(
        (prev) => ({
          ...prev,
          lookbookItems: prev.lookbookItems.filter((l) => l.id !== id && l._id !== id),
        }),
        `کارت لوک‌بوک حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.lookbook_item.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.lookbookItems],
  );

  const addBrand = useCallback(
    async (name) => {
      const clean = (name || '').trim().toUpperCase();
      if (!clean) return;
      let brandRecord = {
        name: clean,
        slug: clean.toLowerCase().replace(/\s+/g, '-'),
        isAuthorized: true,
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.brand.create(brandRecord),
          );
          brandRecord = { ...brandRecord, ...created, _id: getRecordId(created) };
        } catch {
          // ignore
        }
      }
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.includes(clean) ? prev.brands : [...prev.brands, clean],
          brandRecords: prev.brandRecords.some((b) => b.name === clean)
            ? prev.brandRecords
            : [...prev.brandRecords, brandRecord],
        }),
        `برند «${clean}» اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const removeBrand = useCallback(
    async (name) => {
      const target = state.brandRecords.find((b) => b.name === name);
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.filter((b) => b !== name),
          brandRecords: prev.brandRecords.filter((b) => b.name !== name),
        }),
        `برند «${name}» حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.brand.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.brandRecords],
  );

  // --- JOURNAL & FAQ ---
  const createJournalArticle = useCallback(
    async (article) => {
      const slug =
        (article.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
        `article-${Date.now().toString(36)}`;
      const num = article.num || String(state.journalArticles.length + 1).padStart(2, '0');
      let next = {
        ...JOURNAL_ARCHIVE_ARTICLES[0],
        ...article,
        num,
        slug,
        metaDesktop: `${article.categoryCode || 'JOURNAL'} • ${article.readTime || '۴ دقیقه مطالعه'}`,
        metaMobile: `${article.categoryCode || 'JOURNAL'} • ${article.readTime || '۴ دقیقه'}`,
        summaryMobile: article.summaryMobile || article.summaryDesktop || '',
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.journal_article.create(sanitizeForJoorchin(next)),
          );
          next = { ...next, ...created, _id: getRecordId(created) };
        } catch {
          // ignore
        }
      }
      commit(
        (prev) => ({ ...prev, journalArticles: [...prev.journalArticles, next] }),
        `مقاله «${next.title}» منتشر شد`,
        'success',
      );
    },
    [commit, state.journalArticles.length],
  );

  const updateJournalArticle = useCallback(
    async (slug, patch) => {
      const target = state.journalArticles.find((a) => a.slug === slug);
      commit(
        (prev) => ({
          ...prev,
          journalArticles: prev.journalArticles.map((a) => (a.slug === slug ? { ...a, ...patch } : a)),
        }),
        `مقاله «${patch.title || target?.title || slug}» ویرایش شد`,
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.journal_article.update(
            target._id,
            sanitizeForJoorchin(patch),
          );
        } catch {
          // ignore
        }
      }
    },
    [commit, state.journalArticles],
  );

  const deleteJournalArticle = useCallback(
    async (slug) => {
      const target = state.journalArticles.find((a) => a.slug === slug);
      commit(
        (prev) => ({
          ...prev,
          journalArticles: prev.journalArticles.filter((a) => a.slug !== slug),
        }),
        `مقاله «${target?.title || slug}» حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.journal_article.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.journalArticles],
  );

  const createFaqItem = useCallback(
    async (faq) => {
      let item = {
        id: `faq-${Date.now().toString(36)}`,
        questionDesktop: faq.questionDesktop,
        questionMobile: faq.questionMobile || faq.questionDesktop,
        answerDesktop: faq.answerDesktop,
        answerMobile: faq.answerMobile || faq.answerDesktop,
        category: faq.category || 'general',
        defaultOpen: Boolean(faq.defaultOpen),
      };
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const created = unwrapRecord(
            await joorchinAdminClient.entities.faq_item.create(sanitizeForJoorchin(item)),
          );
          item = { ...item, ...created, _id: getRecordId(created), id: getRecordId(created) || item.id };
        } catch {
          // ignore
        }
      }
      commit(
        (prev) => ({ ...prev, faqItems: [...prev.faqItems, item] }),
        `پرسش متداول جدید اضافه شد`,
        'success',
      );
    },
    [commit],
  );

  const deleteFaqItem = useCallback(
    async (id) => {
      const target = state.faqItems.find((f) => f.id === id || f._id === id);
      commit(
        (prev) => ({
          ...prev,
          faqItems: prev.faqItems.filter((f) => f.id !== id && f._id !== id),
        }),
        `پرسش متداول حذف شد`,
        'error',
      );
      if (target?._id && joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          await joorchinAdminClient.entities.faq_item.delete(target._id);
        } catch {
          // ignore
        }
      }
    },
    [commit, state.faqItems],
  );

  // --- VISITOR SUBMISSIONS (JOORCHIN PUBLIC/CUSTOMER ENTITIES) ---
  const submitDropAlert = useCallback(async ({ contact, subscriptionType = 'drop_club', productId, requestedModel }) => {
    try {
      await joorchinClient.entities.drop_alert_subscription.create({
        contact,
        subscriptionType,
        ...(isObjectIdLike(productId) ? { productId } : {}),
        ...(requestedModel ? { requestedModel } : {}),
        status: 'active',
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: extractJoorchinError(err) };
    }
  }, []);

  const submitContactInquiry = useCallback(async ({ fullName, phone, topic, message }) => {
    try {
      await joorchinClient.entities.contact_inquiry.create({
        fullName,
        phone,
        topic,
        message,
        status: 'new',
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: extractJoorchinError(err) };
    }
  }, []);

  const resetAllStoreData = useCallback(() => {
    const fresh = buildInitialState();
    fresh.activityLog = [makeLogEntry('داده‌های محلی به حالت پیش‌فرض بازنشانی شد', 'warning')];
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
      storefrontConfig,
      euCmMap: EU_CM_MAP,
      backendStatus,
      syncFromBackend,
      syncProductsToEcommercePlugin,
      seedBackendDefaults,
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
      submitDropAlert,
      submitContactInquiry,
      resetAllStoreData,
    }),
    [
      state,
      catalogProducts,
      storefrontConfig,
      backendStatus,
      syncFromBackend,
      syncProductsToEcommercePlugin,
      seedBackendDefaults,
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
      submitDropAlert,
      submitContactInquiry,
      resetAllStoreData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
