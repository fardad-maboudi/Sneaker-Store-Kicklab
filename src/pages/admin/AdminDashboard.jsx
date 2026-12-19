import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import {
  CategoriesPanel,
  EditorialSettingsPanel,
  ShowcasePanel,
  VaultPanel,
} from '@/components/admin/AdminModelPanels';
import ProductEditorModal from '@/components/admin/ProductEditorModal';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, REDUCED_MOTION_QUERY } from '@/lib/motion';

function getProductTotalUnits(product) {
  if (!product.sizeStock) return 0;
  return (product.sizes || []).reduce(
    (sum, sz) => sum + Number(product.sizeStock[sz] || 0),
    0,
  );
}

export default function AdminDashboard() {
  const { isAdminAuthenticated, isServerAuthenticated, admin } = useAdminAuth();
  const navigate = useNavigate();
  const {
    products,
    categories,
    brands,
    vaultItems,
    heroModels,
    lookbookItems,
    journalArticles,
    activityLog,
    backendStatus,
    syncFromBackend,
    syncProductsToEcommercePlugin,
    seedBackendDefaults,
    euCmMap,
    createProduct,
    updateProduct,
    deleteProduct,
    updateProductSizeStock,
    toggleProductStock,
  } = useStoreData();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterStock, setFilterStock] = useState('all');
  const [expandedStockId, setExpandedStockId] = useState(null);
  const [editorState, setEditorState] = useState({ open: false, product: null });
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [ecomSyncFeedback, setEcomSyncFeedback] = useState(null);

  const pageRef = useRef(null);

  useEffect(() => {
    if (!isAdminAuthenticated) {
      navigate('/admin/login', { replace: true, state: { from: '/admin' } });
    }
  }, [isAdminAuthenticated, navigate]);

  useGSAP(
    () => {
      if (!isAdminAuthenticated) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.admin-kpi-card', {
          opacity: 0,
          y: 10,
          duration: 0.32,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.admin-kpi-card', { opacity: 1, y: 0 });
      });
    },
    { scope: pageRef, dependencies: [isAdminAuthenticated] },
  );

  const stats = useMemo(() => {
    let totalUnits = 0;
    const lowOrEmpty = [];

    products.forEach((p) => {
      const units = getProductTotalUnits(p);
      totalUnits += units;
      const lowSizes = (p.sizes || []).filter((sz) => Number(p.sizeStock?.[sz] || 0) <= 1);
      if (!p.inStock || units === 0 || lowSizes.length > 0) {
        lowOrEmpty.push({ product: p, units, lowSizes });
      }
    });

    return {
      totalProducts: products.length,
      inStockCount: products.filter((p) => p.inStock).length,
      totalUnits,
      lowOrEmpty,
    };
  }, [products]);

  const menuItems = useMemo(
    () => [
      { id: 'overview', label: 'خلاصه فروشگاه', icon: 'home', count: null },
      { id: 'products', label: 'محصولات و موجودی', icon: 'inventory_2', count: products.length },
      { id: 'categories', label: 'دسته‌بندی‌ها', icon: 'category', count: categories.length },
      { id: 'vault', label: 'کالکشن کمیاب‌ها', icon: 'diamond', count: vaultItems.length },
      {
        id: 'showcase',
        label: 'ویترین و برندها',
        icon: 'view_carousel',
        count: heroModels.length + lookbookItems.length,
      },
      { id: 'editorial', label: 'مجله و تنظیمات', icon: 'tune', count: journalArticles.length },
    ],
    [
      products.length,
      categories.length,
      vaultItems.length,
      heroModels.length,
      lookbookItems.length,
      journalArticles.length,
    ],
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const hay = `${p.title} ${p.brand} ${p.sku}`.toLowerCase();
      const matchQ = !q || hay.includes(q);
      const matchCat = filterCat === 'all' || p.categories?.includes(filterCat);
      const units = getProductTotalUnits(p);
      const matchStock =
        filterStock === 'all'
          ? true
          : filterStock === 'instock'
            ? p.inStock && units > 0
            : !p.inStock || units <= 3;
      return matchQ && matchCat && matchStock;
    });
  }, [products, search, filterCat, filterStock]);

  if (!isAdminAuthenticated || !admin) {
    return null;
  }

  const openCreateModal = () => setEditorState({ open: true, product: null });
  const openEditModal = (product) => setEditorState({ open: true, product });
  const closeModal = () => setEditorState({ open: false, product: null });

  const handleSaveModal = (payload) => {
    if (editorState.product) {
      updateProduct(editorState.product.id, payload);
    } else {
      createProduct(payload);
    }
    closeModal();
  };

  const activeMenu = menuItems.find((m) => m.id === activeTab) || menuItems[0];

  return (
    <div
      ref={pageRef}
      className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row"
    >
      {/* RIGHT-SIDE VERTICAL SIDEBAR MENU (RTL Start Column) */}
      <aside className="lg:w-64 lg:shrink-0 bg-light-surface border-b lg:border-b-0 lg:border-l border-light-outline-variant">
        <div className="lg:sticky lg:top-16 p-gutter-md flex flex-col gap-gutter-md">
          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
              <span>منو: {activeMenu.label}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                openCreateModal();
              }}
              className="kl-press inline-flex items-center gap-1 bg-light-primary text-light-on-primary px-3 py-2 rounded font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                add
              </span>
              <span>محصول جدید</span>
            </button>
          </div>

          {/* Primary Action (Desktop) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('products');
              openCreateModal();
            }}
            className="hidden lg:inline-flex kl-press w-full items-center justify-center gap-2 bg-light-primary text-light-on-primary hover:bg-light-primary-container py-2.5 px-4 rounded font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add_circle
            </span>
            <span>افزودن محصول جدید</span>
          </button>

          {/* Vertical Menu Links */}
          <nav
            aria-label="منوی پنل مدیریت"
            className={`${mobileMenuOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
          >
            {menuItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded text-right transition-colors ${
                    active
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md'
                      : 'text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 ${
                        active ? 'text-light-inverse-primary' : 'text-light-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== null ? (
                    <span
                      className={`font-mono text-mono-sm px-2 py-0.5 rounded-sm tabular-nums ${
                        active
                          ? 'bg-dark-surface-container text-light-inverse-on-surface'
                          : 'bg-light-surface-container text-light-secondary'
                      }`}
                    >
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Simple Low-Stock Notice in Sidebar */}
          {stats.lowOrEmpty.length > 0 ? (
            <div className="hidden lg:flex flex-col gap-1.5 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-sm text-warning flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  notifications_active
                </span>
                {stats.lowOrEmpty.length} محصول نیاز به بررسی موجودی دارد
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('products');
                  setFilterStock('low');
                }}
                className="text-right font-label text-label-sm text-light-primary hover:underline"
              >
                نمایش این محصولات ←
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      {/* LEFT / MAIN WORKSPACE AREA */}
      <div className="flex-1 min-w-0 p-gutter-md lg:p-gutter-xl">
        {activeTab === 'overview' ? (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
                  سلام {admin.name}، خلاصه وضعیت فروشگاه
                </h1>
                <p className="font-body text-body-sm text-light-secondary">
                  همه بخش‌های فروشگاه از منوی سمت راست قابل دسترسی و ویرایش هستند.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-label text-label-sm ${
                    backendStatus.connected
                      ? 'bg-light-surface-container-lowest border-success text-success'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-secondary'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      backendStatus.connected ? 'bg-success' : 'bg-warning'
                    }`}
                  />
                  {backendStatus.connected ? 'متصل به سرور جورچین' : 'ذخیره محلی'}
                </span>
                <button
                  type="button"
                  disabled={backendStatus.syncing}
                  onClick={syncFromBackend}
                  className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-50"
                >
                  {backendStatus.syncing ? 'در حال همگام‌سازی...' : 'بروزرسانی از سرور'}
                </button>
              </div>
            </div>

            {isServerAuthenticated && backendStatus.connected && !backendStatus.hasBackendData ? (
              <div className="bg-light-surface-container-lowest border border-light-primary rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    سرور شما هنوز خالی است
                  </h2>
                  <p className="font-body text-body-sm text-light-secondary">
                    برای انتقال خودکار محصولات، دسته‌بندی‌ها، کالکشن کمیاب‌ها و مقالات فعلی به دیتابیس جورچین، دکمه زیر را بزنید.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={backendStatus.syncing}
                  onClick={seedBackendDefaults}
                  className="kl-press px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md shrink-0 disabled:opacity-50"
                >
                  {backendStatus.syncing ? 'در حال ارسال...' : 'ارسال داده‌های اولیه به سرور'}
                </button>
              </div>
            ) : null}

            {backendStatus.connected &&
            products.length > 0 &&
            (backendStatus.counts?.ecommerce_product ?? 0) < products.length ? (
              <div className="bg-light-surface-container-lowest border border-warning rounded-md p-gutter-md flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      همگام‌سازی محصولات با پلاگین فروشگاهی (سبد خرید و پرداخت)
                    </h2>
                    <p className="font-body text-body-sm text-light-secondary">
                      در حال حاضر {backendStatus.counts?.ecommerce_product ?? 0} از {products.length} محصول در پلاگین فروشگاهی جورچین ثبت شده‌اند.
                      {!isServerAuthenticated
                        ? ' برای انتقال مستقیم، با حساب مدیر یا مالک جورچین وارد شوید (یا از اسکریپت migrate.mjs استفاده کنید).'
                        : ' برای فعال‌سازی سبد خرید و پرداخت آنلاین، محصولات را منتقل کنید.'}
                    </p>
                  </div>
                  {isServerAuthenticated ? (
                    <button
                      type="button"
                      disabled={backendStatus.syncing}
                      onClick={async () => {
                        setEcomSyncFeedback(null);
                        const res = await syncProductsToEcommercePlugin();
                        setEcomSyncFeedback(res);
                      }}
                      className="kl-press px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-md shrink-0 disabled:opacity-50"
                    >
                      {backendStatus.syncing ? 'در حال انتقال...' : 'انتقال محصولات به پلاگین فروشگاهی'}
                    </button>
                  ) : (
                    <Link
                      to="/admin/login"
                      className="px-4 py-2 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-md shrink-0"
                    >
                      ورود با حساب سرور جورچین
                    </Link>
                  )}
                </div>
                {ecomSyncFeedback?.error ? (
                  <p role="alert" className="font-label text-label-sm text-light-error bg-light-error-container px-3 py-2 rounded">
                    {ecomSyncFeedback.error}
                  </p>
                ) : ecomSyncFeedback?.ok ? (
                  <p role="status" className="font-label text-label-sm text-success">
                    انتقال محصولات با موفقیت انجام شد ({ecomSyncFeedback.created} جدید، {ecomSyncFeedback.updated} بروزرسانی).
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* 4 Simple Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <div className="admin-kpi-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-secondary">کل محصولات</span>
                <span className="font-display text-display-md text-light-on-surface tabular-nums">
                  {stats.totalProducts}
                </span>
                <span className="font-body text-body-sm text-success">
                  {stats.inStockCount} مدل موجود
                </span>
              </div>

              <div className="admin-kpi-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-secondary">موجودی کل انبار</span>
                <span className="font-display text-display-md text-light-primary tabular-nums">
                  {stats.totalUnits}
                </span>
                <span className="font-body text-body-sm text-light-secondary">جفت کتونی آماده ارسال</span>
              </div>

              <div className="admin-kpi-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-secondary">نیازمند شارژ</span>
                <span className="font-display text-display-md text-warning tabular-nums">
                  {stats.lowOrEmpty.length}
                </span>
                <span className="font-body text-body-sm text-light-secondary">مدل با موجودی کم یا صفر</span>
              </div>

              <div className="admin-kpi-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-secondary">مدل‌های کمیاب</span>
                <span className="font-display text-display-md text-light-on-surface tabular-nums">
                  {vaultItems.length}
                </span>
                <span className="font-body text-body-sm text-light-secondary">
                  در {categories.length} دسته‌بندی
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
              {/* Simple Stock Alerts */}
              <div className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="px-gutter-md py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    محصولاتی که موجودی کمی دارند
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    مشاهده همه محصولات
                  </button>
                </div>

                <div className="divide-y divide-light-outline-variant max-h-[380px] overflow-y-auto">
                  {stats.lowOrEmpty.length === 0 ? (
                    <p className="p-gutter-lg font-body text-body-md text-success text-center">
                      همه سایزها به اندازه کافی موجود هستند.
                    </p>
                  ) : (
                    stats.lowOrEmpty.map(({ product, units, lowSizes }) => (
                      <div
                        key={product.id}
                        className="p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={product.img}
                            alt={product.title}
                            className="w-12 h-10 rounded object-cover border border-light-outline-variant shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="font-title text-title-md text-light-on-surface truncate" dir="ltr">
                              {product.title}
                            </h3>
                            <span className="font-body text-body-sm text-light-secondary">
                              {!product.inStock || units === 0
                                ? 'ناموجود'
                                : `سایز ${lowSizes[0] || product.sizes[0]} رو به اتمام است`}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const targetSz = lowSizes[0] || product.sizes[0];
                              const currentQty = Number(product.sizeStock?.[targetSz] || 0);
                              updateProductSizeStock(product.id, targetSz, currentQty + 2);
                            }}
                            className="kl-press px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                          >
                            +۲ شارژ سایز {lowSizes[0] || product.sizes[0]}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm"
                          >
                            ویرایش
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Simple Activity Log */}
              <div className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="px-gutter-md py-gutter-md border-b border-light-outline-variant">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    آخرین تغییرات شما
                  </h2>
                </div>
                <div className="divide-y divide-light-outline-variant max-h-[380px] overflow-y-auto">
                  {activityLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-gutter-md py-3 flex items-start justify-between gap-3"
                    >
                      <span className="font-body text-body-sm text-light-on-surface">
                        {entry.message}
                      </span>
                      <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                        {entry.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'products' ? (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  محصولات و موجودی ({filteredProducts.length})
                </h1>
                <p className="font-body text-body-sm text-light-secondary">
                  قیمت، رنگ‌بندی و تعداد هر سایز را به‌سادگی تغییر دهید
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateModal}
                className="kl-press inline-flex items-center gap-1.5 bg-light-primary text-light-on-primary hover:bg-light-primary-container px-4 py-2 rounded font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>افزودن محصول جدید</span>
              </button>
            </div>

            {/* Simple Search & Filter Bar */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجوی نام کتونی یا برند..."
                  className="w-full bg-light-surface border border-light-outline-variant rounded pr-10 pl-3 py-2 font-body text-body-sm focus:outline-none focus:border-light-primary"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              >
                <option value="all">همه دسته‌ها</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.titleDesktop}
                  </option>
                ))}
              </select>
              <select
                value={filterStock}
                onChange={(e) => setFilterStock(e.target.value)}
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="instock">موجود</option>
                <option value="low">موجودی کم / ناموجود</option>
              </select>
            </div>

            {/* Clean Product Cards */}
            <div className="flex flex-col gap-gutter-sm">
              {filteredProducts.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-secondary">
                  محصولی با این جستجو پیدا نشد.
                </div>
              ) : (
                filteredProducts.map((product) => {
                  const units = getProductTotalUnits(product);
                  const isExpanded = expandedStockId === product.id;

                  return (
                    <div
                      key={product.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
                    >
                      <div className="p-gutter-md flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
                        <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                          <img
                            src={product.img}
                            alt={product.title}
                            className="w-20 h-16 rounded object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                          />
                          <div className="min-w-0 flex flex-col gap-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <h3
                                className="font-title text-title-md text-light-on-surface truncate"
                                dir="ltr"
                              >
                                {product.title}
                              </h3>
                              <Link
                                to={`/product/${product.id}`}
                                title="دیدن در سایت"
                                className="text-light-secondary hover:text-light-primary shrink-0"
                              >
                                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                  open_in_new
                                </span>
                              </Link>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-secondary">
                              <span>{product.brand}</span>
                              <span>•</span>
                              <span className="text-light-on-surface font-label text-label-md">
                                {product.price}
                              </span>
                              <span>•</span>
                              <span>{product.colorways?.length || 1} رنگ</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleProductStock(product.id)}
                            className={`px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                              product.inStock && units > 0
                                ? 'bg-light-surface-container-low border-success text-success'
                                : 'bg-light-error-container border-light-error text-light-on-error-container'
                            }`}
                          >
                            {product.inStock && units > 0 ? `موجود (${units} جفت)` : 'ناموجود'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setExpandedStockId(isExpanded ? null : product.id)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm"
                          >
                            {isExpanded ? 'بستن سایزها' : 'تغییر موجودی سایز'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="kl-press px-3 py-1.5 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-sm"
                          >
                            ویرایش
                          </button>

                          {deleteConfirmId === product.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(product.id);
                                  setDeleteConfirmId(null);
                                }}
                                className="px-2.5 py-1.5 rounded bg-light-error text-light-on-error font-label text-label-sm"
                              >
                                حذف شود
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1.5 rounded border border-light-outline-variant font-label text-label-sm"
                              >
                                لغو
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(product.id)}
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant text-light-error hover:border-light-error font-label text-label-sm"
                            >
                              حذف
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Simple Inline Size Stock Editor */}
                      {isExpanded ? (
                        <div className="px-gutter-md py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex flex-col gap-3">
                          <span className="font-label text-label-md text-light-on-surface">
                            تعداد موجودی هر سایز:
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                            {(product.sizes || []).map((sz) => {
                              const qty = Number(product.sizeStock?.[sz] || 0);
                              return (
                                <div
                                  key={sz}
                                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-2 flex items-center justify-between gap-2"
                                >
                                  <span className="font-label text-label-md text-light-on-surface">
                                    سایز {sz}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => updateProductSizeStock(product.id, sz, qty - 1)}
                                      className="w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low font-mono text-mono-sm"
                                    >
                                      −
                                    </button>
                                    <span
                                      className={`w-6 text-center font-mono text-mono-sm tabular-nums ${
                                        qty === 0
                                          ? 'text-light-error'
                                          : qty === 1
                                            ? 'text-warning'
                                            : 'text-light-on-surface'
                                      }`}
                                    >
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateProductSizeStock(product.id, sz, qty + 1)}
                                      className="w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low font-mono text-mono-sm"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : null}

        {activeTab === 'categories' ? <CategoriesPanel /> : null}
        {activeTab === 'vault' ? <VaultPanel /> : null}
        {activeTab === 'showcase' ? <ShowcasePanel /> : null}
        {activeTab === 'editorial' ? <EditorialSettingsPanel /> : null}
      </div>

      {editorState.open ? (
        <ProductEditorModal
          product={editorState.product}
          categories={categories}
          brands={brands}
          euCmMap={euCmMap}
          onClose={closeModal}
          onSave={handleSaveModal}
        />
      ) : null}
    </div>
  );
}
