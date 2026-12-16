import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { SIZE_CHIPS } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY } from '@/lib/motion';

const GENDER_OPTIONS = [
  { id: 'all', label: 'همه' },
  { id: 'men', label: 'مردانه' },
  { id: 'women', label: 'زنانه' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'popular', label: 'پرفروش‌ترین' },
  { id: 'price-asc', label: 'ارزان‌ترین' },
  { id: 'price-desc', label: 'گران‌ترین' },
];

const CATEGORY_LABELS = {
  casual: 'روزمره',
  running: 'رانینگ',
  basketball: 'بسکتبال',
  training: 'ورزشی',
};

function badgeClass(variant) {
  if (variant === 'primary') {
    return 'bg-light-primary-container text-light-on-primary-container';
  }
  if (variant === 'inverse') {
    return 'bg-light-inverse-surface text-light-inverse-on-surface';
  }
  return 'bg-light-surface-container text-light-on-surface';
}

export default function Category() {
  const { catalogProducts, brands, categories } = useStoreData();
  const categoryOptions = useMemo(
    () => [
      { id: 'all', label: 'همه' },
      ...categories.map((c) => ({ id: c.slug, label: c.titleMobile || c.titleDesktop })),
    ],
    [categories],
  );
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'all';

  const [search, setSearch] = useState('');
  const [cat, setCat] = useState(
    categoryOptions.some((c) => c.id === initialCat) ? initialCat : 'all',
  );
  const [gender, setGender] = useState('all');
  const [size, setSize] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [stockOnly, setStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const searchInputRef = useRef(null);
  const pageRef = useRef(null);
  const resultsDesktopRef = useRef(null);
  const countDesktopBadgeRef = useRef(null);
  const countMobileBadgeRef = useRef(null);
  const hasInteractedFilterRef = useRef(false);

  const { addToCart } = useCart();

  function toggleBrand(brand) {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  }

  function resetAllFilters() {
    setSearch('');
    setCat('all');
    setGender('all');
    setSize('all');
    setSelectedBrands([]);
    setStockOnly(false);
  }

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = catalogProducts.filter((product) => {
      const hay = `${product.title} ${product.brand} ${product.sku}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      const matchCat = cat === 'all' || product.categories.includes(cat);
      const matchGender = gender === 'all' || product.gender.includes(gender);
      const matchSize = size === 'all' || product.sizes.includes(size);
      const matchBrand =
        selectedBrands.length === 0 || selectedBrands.includes(product.brand);
      const matchStock = !stockOnly || product.inStock;
      return matchSearch && matchCat && matchGender && matchSize && matchBrand && matchStock;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.priceNumeric - b.priceNumeric;
      if (sort === 'price-desc') return b.priceNumeric - a.priceNumeric;
      if (sort === 'popular') return b.popular - a.popular;
      return b.newest - a.newest;
    });
  }, [catalogProducts, search, cat, gender, size, selectedBrands, stockOnly, sort]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (cat !== 'all') chips.push(`دسته: ${CATEGORY_LABELS[cat] || cat}`);
    if (gender !== 'all') chips.push(`جنسیت: ${gender === 'men' ? 'مردانه' : 'زنانه'}`);
    if (size !== 'all') chips.push(`سایز: ${size}`);
    selectedBrands.forEach((b) => chips.push(`برند: ${b}`));
    if (stockOnly) chips.push('فقط موجود');
    return chips;
  }, [cat, gender, size, selectedBrands, stockOnly]);

  const totalCount = catalogProducts.length;
  const visibleCount = filteredProducts.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.cat-hero-el', {
          opacity: 0,
          y: 14,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.cat-sidebar', {
          opacity: 0,
          x: 16,
          duration: 0.5,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.cat-product-card', {
          opacity: 0,
          y: 18,
          scale: 0.97,
          duration: 0.42,
          stagger: 0.04,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.cat-hero-el, .cat-sidebar, .cat-product-card', {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      if (!hasInteractedFilterRef.current) {
        hasInteractedFilterRef.current = true;
        return;
      }
      if (isReducedMotion()) return;

      const cards = pageRef.current?.querySelectorAll('.cat-product-card');
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 12, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.26,
            stagger: 0.025,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      [countDesktopBadgeRef.current, countMobileBadgeRef.current].forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { scale: 1.07 },
          { scale: 1, duration: 0.24, ease: 'back.out(1.8)', clearProps: 'transform' },
        );
      });
    },
    { scope: pageRef, dependencies: [search, cat, gender, size, selectedBrands, stockOnly, sort] },
  );

  return (
    <div ref={pageRef} id="catalog-main">
      {/* Desktop Breadcrumb & Page Title Band */}
      <section className="hidden lg:block bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl">
        <div className="max-w-[1360px] mx-auto px-gutter-xl flex flex-row items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <nav aria-label="مسیر صفحه" className="flex items-center gap-gutter-xs text-light-secondary">
              <Link to="/" className="font-body text-body-sm hover:text-light-on-surface">
                صفحه اصلی
              </Link>
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                chevron_left
              </span>
              <span className="font-label text-label-sm text-light-primary">
                دسته‌بندی‌ها و کاتالوگ
              </span>
            </nav>
            <h1 className="cat-hero-el font-display text-display-md text-light-on-surface">
              آرشیو و دسته‌بندی کتونی‌ها
            </h1>
          </div>

          <div className="cat-hero-el flex items-center gap-gutter-md">
            <span
              ref={countDesktopBadgeRef}
              id="results-count-desktop"
              className="font-mono text-mono-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 rounded text-light-on-surface tabular-nums inline-block"
            >
              نمایش {new Intl.NumberFormat('fa-IR').format(visibleCount)} از{' '}
              {new Intl.NumberFormat('fa-IR').format(totalCount)} مدل موجود
            </span>
          </div>
        </div>
      </section>

      {/* Mobile Header, Search & Quick Category Chips */}
      <section className="lg:hidden bg-light-surface-container-low border-b border-light-outline-variant px-gutter-md py-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h1 className="font-display text-display-md-mobile text-light-on-surface">
            دسته‌بندی کتونی‌ها
          </h1>
          <span
            ref={countMobileBadgeRef}
            id="results-count-mobile"
            className="font-mono text-mono-sm bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1 rounded text-light-on-surface tabular-nums inline-block"
          >
            {new Intl.NumberFormat('fa-IR').format(visibleCount)} مدل
          </span>
        </div>

        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined text-light-secondary absolute right-3 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی مدل، برند یا SKU..."
            aria-label="جستجوی کتونی"
            className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded pr-10 pl-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {categoryOptions.map((opt) => {
            const active = cat === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCat(opt.id)}
                className={`px-3 py-1.5 rounded border font-label text-label-sm ${
                  active
                    ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop Search Bar + Dynamic Sort Toolbar */}
      <section className="hidden lg:block bg-light-surface border-b border-light-outline-variant py-gutter-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-xl flex flex-col gap-gutter-md">
          <div className="grid grid-cols-12 gap-gutter-md items-center">
            <div className="col-span-7 relative flex items-center">
              <span
                className="material-symbols-outlined text-light-secondary absolute right-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                ref={searchInputRef}
                id="search-input"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی نام مدل، برند یا کد SKU (مثلاً: Jordan، Samba، 9060)..."
                aria-label="جستجوی کتونی"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded pr-11 pl-gutter-md py-3 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div className="col-span-5 flex flex-wrap items-center justify-end gap-gutter-sm">
              <span className="font-label text-label-md text-light-secondary">مرتب‌سازی:</span>
              <div className="flex flex-wrap items-center gap-gutter-xs" id="sort-buttons">
                {SORT_OPTIONS.map((opt) => {
                  const active = sort === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSort(opt.id)}
                      className={`px-3 py-2 rounded border font-label text-label-md transition-colors duration-state-change ease-state-change ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-light-secondary">فیلترهای فعال:</span>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {activeChips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface font-label text-label-sm border border-light-outline-variant"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-label text-label-sm text-light-primary hover:text-light-primary-container mr-2"
              >
                پاک کردن همه
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Mobile Sort & Collapsible Filter Panel */}
      <section className="lg:hidden bg-light-surface border-b border-light-outline-variant px-gutter-md py-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-light-secondary">مرتب‌سازی:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="مرتب‌سازی محصولات"
              className="bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-1.5 font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="font-label text-label-sm text-light-primary"
          >
            پاک کردن فیلترها
          </button>
        </div>

        <details className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3">
          <summary className="flex items-center justify-between cursor-pointer list-none font-label text-label-md text-light-on-surface">
            <span className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                tune
              </span>
              <span>فیلتر سایز، برند و جنسیت</span>
            </span>
            <span className="material-symbols-outlined kl-faq-chevron text-light-on-surface" aria-hidden="true">
              expand_more
            </span>
          </summary>

          <div className="mt-3 pt-3 border-t border-light-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-secondary">جنسیت</span>
              <div className="flex gap-1.5">
                {GENDER_OPTIONS.map((opt) => {
                  const active = gender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGender(opt.id)}
                      className={`px-3 py-1.5 rounded border font-label text-label-sm ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-secondary">برند</span>
              <div className="flex flex-wrap gap-1.5">
                {brands.map((brand) => {
                  const active = selectedBrands.includes(brand);
                  return (
                    <button
                      key={brand}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleBrand(brand)}
                      className={`px-2.5 py-1 rounded border font-mono text-mono-sm ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-secondary">سایز (EU)</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={size === 'all'}
                  onClick={() => setSize('all')}
                  className={`px-2.5 py-1 rounded border font-label text-label-sm ${
                    size === 'all'
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  همه
                </button>
                {SIZE_CHIPS.map((sz) => {
                  const active = size === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSize(sz.id)}
                      className={`px-2.5 py-1 rounded border font-mono text-mono-sm ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {sz.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center justify-between gap-gutter-sm cursor-pointer pt-1 border-t border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface">
                فقط موجود در انبار تهران
              </span>
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(e) => setStockOnly(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
            </label>
          </div>
        </details>
      </section>

      {/* Main Catalog Split: Desktop Sidebar (3 cols) + Product Results (9 cols) */}
      <section className="py-gutter-md lg:py-gutter-xl">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Desktop Dynamic Filter Sidebar */}
          <aside
            aria-label="فیلترهای کاتالوگ"
            className="cat-sidebar hidden lg:flex lg:col-span-3 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex-col gap-gutter-lg"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                  tune
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">فیلترهای پیشرفته</h2>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-label text-label-sm text-light-secondary hover:text-light-on-surface"
              >
                بازنشانی
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
              <h3 className="font-label text-label-lg text-light-on-surface">دسته‌بندی</h3>
              <div className="flex flex-wrap gap-gutter-xs">
                {categoryOptions.map((opt) => {
                  const active = cat === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCat(opt.id)}
                      className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gender Filter */}
            <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
              <h3 className="font-label text-label-lg text-light-on-surface">جنسیت</h3>
              <div className="flex flex-wrap gap-gutter-xs">
                {GENDER_OPTIONS.map((opt) => {
                  const active = gender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGender(opt.id)}
                      className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
              <h3 className="font-label text-label-lg text-light-on-surface">برند</h3>
              <div className="flex flex-col gap-2">
                {brands.map((brand) => (
                  <label key={brand} className="flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface">{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* EU Size Filter */}
            <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
              <h3 className="font-label text-label-lg text-light-on-surface">سایز (EU)</h3>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  aria-pressed={size === 'all'}
                  onClick={() => setSize('all')}
                  className={`col-span-4 py-1.5 rounded border font-label text-label-sm ${
                    size === 'all'
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                      : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                  }`}
                >
                  همه سایزها
                </button>
                {SIZE_CHIPS.map((sz) => {
                  const active = size === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSize(sz.id)}
                      className={`py-1.5 rounded border font-mono text-mono-sm tabular-nums ${
                        active
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                      }`}
                    >
                      {sz.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* In Stock Toggle */}
            <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
              <span className="font-label text-label-md text-light-on-surface">
                فقط موجود در انبار تهران
              </span>
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(e) => setStockOnly(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
            </label>
          </aside>

          {/* Product Results Area */}
          <div className="lg:col-span-9 flex flex-col gap-gutter-lg">
            {filteredProducts.length === 0 ? (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl lg:p-12 text-center flex flex-col items-center gap-gutter-sm lg:gap-gutter-md">
                <span className="material-symbols-outlined text-headline-lg lg:text-display-md text-light-secondary" aria-hidden="true">
                  search_off
                </span>
                <h3 className="font-title lg:font-headline text-title-md lg:text-headline-sm text-light-on-surface">
                  هیچ کتونی با این فیلترها پیدا نشد
                </h3>
                <p className="hidden lg:block font-body text-body-md text-light-secondary">
                  فیلترهای سایز، برند یا عبارت جستجو را تغییر دهید.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="bg-light-primary text-light-on-primary px-gutter-md lg:px-gutter-lg py-2 lg:py-2.5 rounded font-label text-label-md"
                >
                  بازنشانی همه فیلترها
                </button>
              </div>
            ) : (
              <>
                {/* Desktop 3-Column Studio Card Grid */}
                <div
                  ref={resultsDesktopRef}
                  className="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"
                >
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="cat-product-card kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className={`block aspect-[4/3] overflow-hidden relative ${
                          product.inStock ? 'bg-light-surface-container-low' : 'bg-light-inverse-surface'
                        }`}
                      >
                        <img
                          src={product.img}
                          alt={product.alt}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                        />
                        {product.badge ? (
                          <span
                            className={`absolute top-3 right-3 font-label text-label-sm px-2 py-0.5 rounded-sm ${badgeClass(
                              product.badgeVariant,
                            )}`}
                          >
                            {product.badge}
                          </span>
                        ) : null}
                      </Link>

                      <div className="p-gutter-md flex flex-col flex-1 justify-between gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-mono-sm text-light-secondary">
                              {product.brand}
                            </span>
                            <span className="font-mono text-mono-sm text-light-secondary">
                              EU {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
                            </span>
                          </div>
                          <Link to={`/product/${product.id}`} className="hover:text-light-primary transition-colors duration-state-change">
                            <h3 className="font-title text-title-md text-light-on-surface hover:text-light-primary">
                              <bdi dir="ltr">{product.title}</bdi>
                            </h3>
                          </Link>
                          <p className="font-body text-body-sm text-light-secondary">
                            {product.description}
                          </p>
                        </div>

                        <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                          <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                            {product.price}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                id: product.id,
                                title: product.title,
                                price: product.price,
                                priceNumeric: product.priceNumeric,
                                img: product.img,
                                size: size !== 'all' ? size : product.sizes[0],
                              })
                            }
                            className="font-label text-label-md text-light-primary hover:text-light-primary-container"
                          >
                            {product.inStock ? 'افزودن' : 'اطلاع‌رسانی'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Mobile Compact Horizontal Product List */}
                <div className="grid lg:hidden grid-cols-1 gap-gutter-sm">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="cat-product-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2.5 flex items-center gap-gutter-sm"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className={`w-24 h-24 shrink-0 rounded overflow-hidden relative block ${
                          product.inStock ? 'bg-light-surface-container-low' : 'bg-light-inverse-surface'
                        }`}
                      >
                        <img
                          src={product.img}
                          alt={product.alt}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-mono-sm text-light-secondary">
                            {product.brand} • EU {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
                          </span>
                          {product.badge ? (
                            <span
                              className={`font-label text-label-sm px-1.5 py-0.5 rounded-sm shrink-0 ${badgeClass(
                                product.badgeVariant,
                              )}`}
                            >
                              {product.badgeMobile || product.badge}
                            </span>
                          ) : null}
                        </div>

                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-title text-title-md text-light-on-surface leading-snug truncate">
                            <bdi dir="ltr">{product.title}</bdi>
                          </h3>
                        </Link>

                        <div className="flex items-center justify-between pt-1 border-t border-light-outline-variant">
                          <span className="font-label text-label-md text-light-on-surface tabular-nums">
                            {product.price}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                id: product.id,
                                title: product.title,
                                price: product.price,
                                priceNumeric: product.priceNumeric,
                                img: product.img,
                                size: size !== 'all' ? size : product.sizes[0],
                              })
                            }
                            className="font-label text-label-sm text-light-primary"
                          >
                            {product.inStock ? 'افزودن' : 'اطلاع‌رسانی'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
