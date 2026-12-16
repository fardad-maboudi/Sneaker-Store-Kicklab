import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import UIkit from 'uikit';
import { siteConfig } from '@/config/site';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, ScrollTrigger } from '@/lib/motion';

function formatToman(amount) {
  return `${new Intl.NumberFormat('fa-IR').format(amount)} تومان`;
}

function CartDrawer() {
  const { placeOrder } = useAuth();
  const {
    items,
    totalCount,
    totalPrice,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeFromCart,
    clearCart,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-inverse-surface/50 kl-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-light-surface h-full border-r border-light-outline-variant flex flex-col justify-between kl-drawer-enter-rtl">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-lowest">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-title text-title-lg text-light-on-surface">سبد خرید</span>
            <span className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 rounded-sm tabular-nums">
              {totalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="بستن سبد خرید"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant hover:border-light-on-surface text-light-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
          {checkedOut ? (
            <div className="border border-light-outline-variant bg-light-surface-container-lowest rounded-md p-gutter-lg flex flex-col gap-gutter-sm text-center">
              <span className="material-symbols-outlined text-success text-display-md mx-auto" aria-hidden="true">
                verified
              </span>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                سفارش شما ثبت اولیه شد
              </h3>
              <p className="font-body text-body-sm text-light-secondary">
                کارشناسان کیکزلب پیش از ارسال، کد SKU و سایز انتخابی شما را تایید و ارسال فوری تهران را هماهنگ می‌کنند.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckedOut(false);
                  setDrawerOpen(false);
                }}
                className="mt-gutter-sm bg-light-inverse-surface text-light-inverse-on-surface py-2.5 px-gutter-md rounded font-label text-label-md"
              >
                بازگشت به ویترین
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-sm py-12">
              <span className="material-symbols-outlined text-light-secondary text-display-md" aria-hidden="true">
                shopping_bag
              </span>
              <p className="font-title text-title-md text-light-on-surface">سبد خرید شما خالی است</p>
              <p className="font-body text-body-sm text-light-secondary max-w-xs">
                از ویترین دراپ‌های ویژه یا کاتالوگ فیلتر سایز، مدل موردنظر خود را انتخاب کنید.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center gap-gutter-md"
              >
                <img
                  src={item.img || '/images/hero_jordan_bred.jpg'}
                  alt={item.title}
                  className="w-16 h-16 rounded-sm object-cover bg-light-surface-container-low shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <h4 className="font-title text-title-md text-light-on-surface truncate">{item.title}</h4>
                  <div className="flex items-center gap-gutter-sm">
                    {item.size ? (
                      <span className="font-mono text-mono-sm text-light-secondary">EU {item.size}</span>
                    ) : null}
                    <span className="font-label text-label-md text-light-primary tabular-nums">
                      {item.price}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="inline-flex items-center border border-light-outline-variant rounded-sm">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        aria-label="کاهش تعداد"
                        className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        −
                      </button>
                      <span className="px-2 font-mono text-mono-sm tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 1)}
                        aria-label="افزایش تعداد"
                        className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="font-label text-label-sm text-light-secondary hover:text-light-error"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !checkedOut ? (
          <div className="p-gutter-lg border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-secondary">جمع کل قابل پرداخت</span>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                {formatToman(totalPrice)}
              </span>
            </div>
            <button
              type="button"
              disabled={placingOrder}
              onClick={async () => {
                setPlacingOrder(true);
                await placeOrder({
                  items,
                  totalNumeric: totalPrice,
                  totalFormatted: formatToman(totalPrice),
                });
                setPlacingOrder(false);
                clearCart();
                setCheckedOut(true);
              }}
              className="w-full bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-60"
            >
              {placingOrder ? 'در حال ثبت سفارش...' : 'تکمیل و ثبت سفارش فوری'}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SearchModal() {
  const { searchOpen, setSearchOpen, addToCart, setDrawerOpen } = useCart();
  const { catalogProducts, heroModels } = useStoreData();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const allModels = [
    ...heroModels.map((m) => ({
      id: m.productId || m.id,
      title: m.title,
      brand: m.brand,
      price: m.price,
      priceNumeric: m.priceNumeric,
      img: m.img,
      size: m.sizes[0],
    })),
    ...catalogProducts.map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brandRange,
      price: p.price,
      priceNumeric: p.priceNumeric,
      img: p.img,
      size: p.sizes[0],
    })),
  ];

  const uniqueModels = allModels.filter(
    (item, idx, arr) => arr.findIndex((x) => x.title === item.title) === idx,
  );
  const q = query.trim().toLowerCase();
  const matches = q
    ? uniqueModels.filter(
        (m) => m.title.toLowerCase().includes(q) || m.brand.toLowerCase().includes(q),
      )
    : uniqueModels;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-gutter-md bg-light-inverse-surface/50 kl-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی کتونی"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl bg-light-surface border border-light-outline-variant rounded-md overflow-hidden kl-modal-enter">
        <div className="p-gutter-md border-b border-light-outline-variant bg-light-surface-container-lowest flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
            search
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی مدل، برند یا کد (مثلاً Jordan, Samba, 9060)..."
            aria-label="جستجوی مدل کتونی"
            className="flex-1 bg-transparent border-0 text-light-on-surface placeholder:text-light-secondary font-body text-body-md focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="بستن جستجو"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-light-outline-variant">
          {matches.length === 0 ? (
            <p className="p-gutter-lg text-center font-body text-body-sm text-light-secondary">
              مدلی با این عبارت در انبار فعلی یافت نشد.
            </p>
          ) : (
            matches.map((item) => (
              <div
                key={item.id}
                className="p-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface hover:bg-light-surface-container-low"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-14 h-12 rounded-sm object-cover bg-light-surface-container shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-mono text-mono-sm text-light-secondary block truncate">
                      {item.brand}
                    </span>
                    <h4 className="font-title text-title-md text-light-on-surface truncate">
                      {item.title}
                    </h4>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-md shrink-0">
                  <span className="hidden sm:inline font-label text-label-md text-light-on-surface tabular-nums">
                    {item.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(item);
                      setSearchOpen(false);
                      setDrawerOpen(true);
                    }}
                    className="bg-light-primary text-light-on-primary hover:bg-light-primary-container px-3 py-1.5 rounded font-label text-label-md"
                  >
                    افزودن
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const { totalCount, setDrawerOpen, setSearchOpen, lastAdded } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const userDropdownRef = useRef(null);
  const routeBarRef = useRef(null);
  const cartBadgeRef = useRef(null);
  const prevCartCountRef = useRef(totalCount);
  const { pathname, hash } = useLocation();
  const isCategoryRoute = pathname === '/category' || pathname === '/categories';
  const isVaultRoute = pathname === '/rare-collections' || pathname === '/vault';
  const isMaterialRoute = pathname === '/material' || pathname === '/materials';
  const isJournalRoute = pathname === '/journal' || pathname.startsWith('/journal/');
  const isDropsRoute = pathname === '/drops' || pathname === '/drop';
  const isContactRoute = pathname === '/contact' || pathname === '/about';

  useEffect(() => {
    const el = userDropdownRef.current;
    if (!isAuthenticated || !el) return undefined;
    const instance = UIkit.dropdown(el, {
      mode: 'click',
      pos: 'bottom-left',
      offset: 10,
      animation: 'uk-animation-slide-top-small',
      duration: 150,
    });
    return () => {
      instance?.$destroy?.();
    };
  }, [isAuthenticated]);

  const closeUserDropdown = () => {
    if (userDropdownRef.current) {
      UIkit.dropdown(userDropdownRef.current)?.hide(false);
    }
  };

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  useEffect(() => {
    const bar = routeBarRef.current;
    if (!bar || isReducedMotion()) return undefined;
    gsap.killTweensOf(bar);
    const tl = gsap.timeline();
    tl.fromTo(
      bar,
      { scaleX: 0, opacity: 1, transformOrigin: 'right center' },
      { scaleX: 1, duration: 0.36, ease: 'power3.out' },
    ).to(bar, { opacity: 0, duration: 0.22, ease: 'power1.out' });

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      tl.kill();
      window.clearTimeout(refreshId);
    };
  }, [pathname]);

  useEffect(() => {
    const badge = cartBadgeRef.current;
    if (totalCount > prevCartCountRef.current && badge && !isReducedMotion()) {
      gsap.fromTo(
        badge,
        { scale: 1.35 },
        { scale: 1, duration: 0.38, ease: 'back.out(2.2)', clearProps: 'transform' },
      );
    }
    prevCartCountRef.current = totalCount;
  }, [totalCount]);

  return (
    <div
      className={
        isVaultRoute
          ? 'min-h-screen flex flex-col bg-dark-background text-dark-on-surface'
          : 'min-h-screen flex flex-col bg-light-surface text-light-on-surface'
      }
      dir="rtl"
      lang="fa"
    >
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div
          ref={routeBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-light-primary opacity-0"
        />
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl h-16 lg:h-20 flex items-center justify-between gap-gutter-sm lg:gap-gutter-lg">
          <Link to="/" className="flex items-center gap-gutter-sm shrink-0">
            <img
              src={siteConfig.logoUrl}
              alt={siteConfig.name}
              className="w-9 h-9 lg:w-10 lg:h-10 rounded object-cover border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-title text-title-md lg:text-title-lg text-light-on-surface leading-none">
                {siteConfig.name}
              </span>
              <span className="lg:hidden font-label text-label-sm text-light-secondary">
                {siteConfig.taglineMobile}
              </span>
              <span className="hidden lg:inline font-label text-label-sm text-light-secondary">
                {siteConfig.taglineDesktop}
              </span>
            </div>
          </Link>

          <nav aria-label="منوی اصلی" className="hidden lg:flex items-center gap-gutter-lg">
            {siteConfig.navLinks.map((link) => {
              const isCatalogLink = link.href === '#catalog-matrix';
              const isVaultLink = link.href === '#vault';
              const isMaterialLink = link.href === '#anatomy';
              const isJournalLink = link.href === '#journal';
              const isDropsLink = link.href === '#bento-drops';
              const isContactLink = link.href === '#contact';
              const targetTo = isCatalogLink
                ? '/category'
                : isVaultLink
                  ? '/rare-collections'
                  : isMaterialLink
                    ? '/material'
                    : isJournalLink
                      ? '/journal'
                      : isDropsLink
                        ? '/drops'
                        : isContactLink
                          ? '/contact'
                          : `/${link.href}`;
              const isActive = isCatalogLink
                ? isCategoryRoute
                : isVaultLink
                  ? isVaultRoute
                  : isMaterialLink
                    ? isMaterialRoute
                    : isJournalLink
                      ? isJournalRoute
                      : isDropsLink
                        ? isDropsRoute
                        : isContactLink
                          ? isContactRoute
                          : !isCategoryRoute &&
                            !isVaultRoute &&
                            !isMaterialRoute &&
                            !isJournalRoute &&
                            !isDropsRoute &&
                            !isContactRoute &&
                            link.active;
              return (
                <Link
                  key={link.href}
                  to={targetTo}
                  className={
                    isActive
                      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1'
                      : 'font-label text-label-lg text-light-on-surface hover:text-light-primary py-1 transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="جستجوی کتونی"
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high border border-light-outline-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-on-surface transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
            </button>

            {isAuthenticated && user ? (
              <div className="uk-inline relative">
                <button
                  type="button"
                  aria-label="منوی حساب کاربری"
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface hover:bg-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    person
                  </span>
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary ring-2 ring-light-inverse-surface"
                    aria-hidden="true"
                  />
                </button>

                <div
                  ref={userDropdownRef}
                  className="uk-dropdown min-w-[220px] bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2 shadow-lg z-50"
                >
                  <div className="px-3 py-2 border-b border-light-outline-variant mb-1">
                    <span className="font-title text-title-sm text-light-on-surface block truncate">
                      سلام، {user.name}
                    </span>
                  </div>
                  <ul className="uk-nav uk-dropdown-nav flex flex-col gap-0.5">
                    <li>
                      <Link
                        to="/profile"
                        onClick={closeUserDropdown}
                        className="flex items-center gap-2 px-3 py-2 rounded-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          person
                        </span>
                        <span>مشاهده پروفایل</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/profile?tab=orders"
                        onClick={closeUserDropdown}
                        className="flex items-center gap-2 px-3 py-2 rounded-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          receipt_long
                        </span>
                        <span>مشاهده سفارشات</span>
                      </Link>
                    </li>
                    <li className="border-t border-light-outline-variant mt-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          closeUserDropdown();
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-sm font-label text-label-md text-light-error hover:bg-light-surface-container-low transition-colors text-right"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          logout
                        </span>
                        <span>خروج</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                aria-label="ورود به حساب کاربری"
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high border border-light-outline-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-on-surface transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  person_outline
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="سبد خرید"
              className="kl-press inline-flex items-center justify-center gap-gutter-xs lg:gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-on-surface px-3 lg:px-gutter-md h-10 lg:h-auto lg:py-2 rounded font-label text-label-md lg:text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-on-surface transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span className="hidden lg:inline">سبد خرید</span>
              <span
                ref={cartBadgeRef}
                id="cart-count"
                className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-1.5 py-0.5 rounded-sm tabular-nums inline-block"
              >
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <div key={pathname} className="kl-route-enter">
          {children}
        </div>
      </main>

      {/* FOOTER: Dark Vault on /rare-collections, otherwise Desktop 4-col & Mobile 2-col */}
      {isVaultRoute ? (
        <footer className="bg-dark-surface border-t border-dark-outline-variant py-gutter-lg lg:py-gutter-xl">
          <div className="hidden md:flex max-w-[1360px] mx-auto px-gutter-xl items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="font-title text-title-md text-dark-on-surface">
                KICKLAB VAULT — بخش نسخه‌های کلکسیونی
              </span>
              <span className="font-body text-body-sm text-dark-secondary">
                تمامی آیتم‌های والْت همراه با گواهی اصالت و پلمب کارشناسی ارسال می‌شوند.
              </span>
            </div>
            <Link to="/" className="font-label text-label-md text-dark-primary hover:underline">
              بازگشت به فروشگاه اصلی
            </Link>
          </div>

          <div className="md:hidden px-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-title text-title-md text-dark-on-surface">KICKLAB VAULT</span>
            <p className="font-body text-body-sm text-dark-secondary">
              آرشیو نسخه‌های کمیاب و کلکسیونی با گواهی اصالت و پلمب کارشناسی.
            </p>
          </div>
        </footer>
      ) : (
        <footer className="bg-light-surface border-t border-light-outline-variant py-gutter-lg lg:py-gutter-xl">
        {/* Desktop Footer */}
        <div className="hidden md:grid max-w-[1360px] mx-auto px-gutter-xl grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-title text-title-lg text-light-on-surface">
              {siteConfig.name} — {siteConfig.persianName}
            </span>
            <p className="font-body text-body-sm text-light-secondary text-balance">
              {siteConfig.description}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h4 className="font-label text-label-lg text-light-on-surface">دسته‌بندی‌ها</h4>
            {siteConfig.footerColumns.categories.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="font-body text-body-sm text-light-secondary hover:text-light-on-surface"
              >
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h4 className="font-label text-label-lg text-light-on-surface">برندهای محبوب</h4>
            {siteConfig.footerColumns.brands.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="font-body text-body-sm text-light-secondary hover:text-light-on-surface"
              >
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h4 className="font-label text-label-lg text-light-on-surface">خدمات مشتریان</h4>
            {siteConfig.footerColumns.support.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="font-body text-body-sm text-light-secondary hover:text-light-on-surface"
              >
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Mobile Footer */}
        <div className="md:hidden px-gutter-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-title text-title-md text-light-on-surface">
              {siteConfig.name} — {siteConfig.mobileName}
            </span>
            <p className="font-body text-body-sm text-light-secondary">{siteConfig.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h4 className="font-label text-label-md text-light-on-surface">دسته‌بندی‌ها</h4>
              {siteConfig.footerColumns.categories.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="font-body text-body-sm text-light-secondary"
                >
                  <span>{item.mobileLabel || item.label}</span>
                </a>
              ))}
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h4 className="font-label text-label-md text-light-on-surface">خدمات مشتریان</h4>
              {siteConfig.footerColumns.support.map((item) => (
                <a
                  key={item.label}
                  href={item.mobileHref || item.href}
                  className="font-body text-body-sm text-light-secondary"
                >
                  <span>{item.mobileLabel || item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
      )}

      {/* Quick Added Feedback Toast */}
      {lastAdded ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-80 z-50 bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm kl-toast-enter"
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span className="material-symbols-outlined text-light-inverse-primary text-title-md shrink-0" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-sm truncate">
              «{lastAdded}» به سبد خرید اضافه شد
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="font-label text-label-sm text-light-inverse-primary shrink-0"
          >
            مشاهده سبد
          </button>
        </div>
      ) : null}

      <CartDrawer />
      <SearchModal />
    </div>
  );
}
