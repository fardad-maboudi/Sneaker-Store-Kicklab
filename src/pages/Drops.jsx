import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
// import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import {
  DESKTOP_QUERY,
  gsap,
  isReducedMotion,
  REDUCED_MOTION_QUERY,
  scrambleMonoElement,
  ScrollTrigger,
} from '@/lib/motion';

const DROP_FILTERS = [
  { id: 'all', labelDesktop: 'همه دراپ‌ها', labelMobile: 'همه' },
  { id: 'jordan', labelDesktop: 'جردن و نایکی', labelMobile: 'جردن و نایکی' },
  { id: 'nb', labelDesktop: 'نیوبالانس و سالومون', labelMobile: 'نیوبالانس و سالومون' },
  { id: 'adidas', labelDesktop: 'آدیداس کلاسیک', labelMobile: 'آدیداس' },
];

/* MOCK DATA COMMENTED OUT FOR BACKEND TESTING
const ACTIVE_DROPS = [
  {
    id: 'aj1-low-bred-toe',
    brandKey: 'jordan',
    tier: 'feature',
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
    productLink: '/product/aj1-reversed-bred',
  },
  {
    id: 'nb-2002r-protection',
    brandKey: 'nb',
    tier: 'feature',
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
    productLink: '/product/nb-9060-grey-matter',
  },
  {
    id: 'salomon-xt6-carbon',
    brandKey: 'nb',
    tier: 'studio',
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

const UPCOMING_DROPS = [
  {
    id: 'asics-kayano-14',
    img: IMAGES.asicsGelNyc,
    alt: 'ASICS Gel-Kayano 14',
    time: 'جمعه • ۱۸:۰۰',
    date: '۲۸ آذر ۱۴۰۵',
    titleDesktop: "ASICS Gel-Kayano 14 'Cream Metallic'",
    titleMobile: 'ASICS Gel-Kayano 14',
    meta: 'SKU: 1201A019-108 • سایز EU 40 تا 44 • ۸ جفت',
    price: '۱۸,۷۰۰,۰۰۰ تومان',
  },
  {
    id: 'nike-killshot-2-navy',
    img: IMAGES.killshot2,
    alt: 'Nike Killshot 2',
    time: 'سه‌شنبه • ۲۰:۰۰',
    date: '۲ دی ۱۴۰۵',
    titleDesktop: "Nike Killshot 2 'Sail Midnight Navy'",
    titleMobile: 'Nike Killshot 2 Navy',
    meta: 'SKU: 432997-107 • سایز EU 39 تا 45 • ۱۲ جفت',
    price: '۱۱,۸۰۰,۰۰۰ تومان',
  },
];
*/

const DROP_RULES = [
  {
    num: 'RULE 01',
    accent: true,
    title: 'سهمیه ۱ جفت برای هر خریدار',
    desc: 'برای جلوگیری از خرید عمده، از هر مدل دراپ هفتگی حداکثر یک جفت برای هر حساب کاربری ثبت می‌شود.',
  },
  {
    num: 'RULE 02',
    accent: false,
    title: 'پلمپ کارشناسی ۵ مرحله‌ای',
    desc: 'تمام جفت‌های دراپ پیش از ارسال توسط کارشناسان کیک‌لب بررسی و با تگ امنیتی QR پلمپ می‌شوند.',
  },
  {
    num: 'RULE 03',
    accent: false,
    title: 'ارسال فوری و تعویض سایز',
    desc: 'ارسال همان‌روز در تهران و امکان تعویض سایز تا ۷۲ ساعت در صورت موجودی سایز جایگزین.',
  },
];

function formatDropCountdown(totalSeconds) {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(days)}D : ${pad(hours)}H : ${pad(mins)}M`;
}

export default function Drops() {
  const { addToCart } = useCart();
  const { drops, submitDropAlert } = useStoreData();
  const [activeBrand, setActiveBrand] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});

  const activeDrops = useMemo(
    () =>
      drops
        .filter((d) => d.status !== 'upcoming')
        .map((d) => ({
          ...d,
          id: d.id || d._id,
          alt: d.alt || d.title,
          sizes: d.sizes?.length ? d.sizes : ['41', '42', '43'],
          defaultSize: d.defaultSize || d.sizes?.[0] || '42',
          brandLineDesktop: d.brandLineDesktop || d.stockLabel || (d.brandKey || '').toUpperCase(),
          brandLineMobile: d.brandLineMobile || (d.brandKey || 'DROP').toUpperCase(),
          stockDesktop: d.stockDesktop || d.stockLabel || '',
          stockMobile: d.stockMobile || d.stockLabel || '',
          tag: d.tag || d.badgePrimary || 'DROP',
          productLink: d.productLink || (d.productId ? `/product/${d.productId}` : '/product'),
        })),
    [drops],
  );

  const upcomingDrops = useMemo(
    () =>
      drops
        .filter((d) => d.status === 'upcoming')
        .map((d) => ({
          ...d,
          id: d.id || d._id,
          alt: d.alt || d.title,
          time: d.time || d.dropTime || '',
          date: d.date || d.dropDate || '',
          titleDesktop: d.titleDesktop || d.title,
          titleMobile: d.titleMobile || d.title,
          meta: d.meta || d.stockLabel || '',
        })),
    [drops],
  );
  const [remindedIds, setRemindedIds] = useState({});
  const [vipInput, setVipInput] = useState('');
  const [vipSubmitted, setVipSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(2 * 86400 + 14 * 3600 + 38 * 60);
  const pageRef = useRef(null);
  const weeklyTagRef = useRef(null);
  const activeTagRef = useRef(null);
  const upcomingTagRef = useRef(null);
  const hasBrandFilteredRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 86400 + 14 * 3600 + 38 * 60));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        heroTl
          .from('.drops-banner-card', {
            opacity: 0,
            y: 20,
            scale: 0.98,
            duration: 0.58,
            clearProps: 'transform,opacity',
          })
          .from(
            '.drops-banner-img',
            {
              scale: 1.09,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0,
          )
          .from(
            '.drops-banner-copy',
            {
              opacity: 0,
              y: 14,
              duration: 0.45,
              stagger: 0.07,
              clearProps: 'transform,opacity',
            },
            0.12,
          );

        const stopWeekly = scrambleMonoElement(weeklyTagRef.current, 'WEEKLY DROP // 04', {
          duration: 0.48,
        });

        gsap.from('.drops-bento-card', {
          opacity: 0,
          y: 24,
          scale: 0.97,
          duration: 0.5,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#drops-grid',
            start: 'top 84%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(activeTagRef.current, '01 // ACTIVE BENTO DROPS', {
                duration: 0.48,
              }),
          },
        });

        gsap.from('.drops-upcoming-row', {
          opacity: 0,
          x: 22,
          duration: 0.42,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.drops-upcoming-list',
            start: 'top 90%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(upcomingTagRef.current, '02 // UPCOMING SCHEDULE', {
                duration: 0.45,
              }),
          },
        });

        gsap.from('.drops-rule-card', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.drops-rules-grid',
            start: 'top 90%',
            once: true,
          },
        });

        return () => stopWeekly();
      });

      mm.add(`(prefers-reduced-motion: no-preference) and ${DESKTOP_QUERY}`, () => {
        gsap.fromTo(
          '.drops-banner-img',
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: '.drops-banner-card',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          },
        );
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.drops-banner-card, .drops-banner-copy, .drops-bento-card, .drops-upcoming-row, .drops-rule-card', {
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
      if (!hasBrandFilteredRef.current) {
        hasBrandFilteredRef.current = true;
        return undefined;
      }
      const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      if (isReducedMotion()) return () => window.cancelAnimationFrame(rafId);
      const cards = pageRef.current?.querySelectorAll('.drops-bento-card');
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }
      return () => window.cancelAnimationFrame(rafId);
    },
    { scope: pageRef, dependencies: [activeBrand] },
  );

  const filteredDrops = useMemo(() => {
    if (activeBrand === 'all') return activeDrops;
    return activeDrops.filter((item) => item.brandKey === activeBrand);
  }, [activeBrand, activeDrops]);

  const featureDrops = filteredDrops.filter((d) => d.tier === 'feature');
  const studioDrops = filteredDrops.filter((d) => d.tier !== 'feature');

  const handleSelectSize = (dropId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [dropId]: size }));
  };

  const handleAddDropToCart = (drop) => {
    addToCart({
      id: drop.id,
      title: drop.title,
      price: drop.price,
      priceNumeric: drop.priceNumeric,
      img: drop.img,
      size: selectedSizes[drop.id] || drop.defaultSize,
    });
  };

  const toggleReminder = async (id) => {
    const nextState = !remindedIds[id];
    setRemindedIds((prev) => ({ ...prev, [id]: nextState }));
    if (nextState) {
      await submitDropAlert({
        contact: vipInput.trim() || 'drop-reminder',
        subscriptionType: 'drop_reminder',
        requestedModel: id,
      });
    }
  };

  const handleVipSubmit = async (e) => {
    e.preventDefault();
    if (!vipInput.trim()) return;
    await submitDropAlert({
      contact: vipInput.trim(),
      subscriptionType: 'drop_club',
    });
    setVipSubmitted(true);
    setVipInput('');
    window.setTimeout(() => setVipSubmitted(false), 4000);
  };

  const timerText = formatDropCountdown(secondsLeft);

  return (
    <div ref={pageRef}>
      {/* SECTION 1: COMPACT SPECIAL DROPS PROMOTIONAL BANNER + EDITORIAL INTRO */}
      <section className="bg-light-surface border-b border-light-outline-variant py-gutter-lg lg:py-gutter-xl">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
          {/* Desktop Breadcrumb & Live Status */}
          <div className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-xs text-light-secondary">
              <Link to="/" className="font-label text-label-md hover:text-light-on-surface">
                خانه
              </Link>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                chevron_left
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                دراپ‌های ویژه (Bento Drops)
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <span
                ref={weeklyTagRef}
                dir="ltr"
                className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm"
              >
                WEEKLY DROP // 04
              </span>
              <span className="font-label text-label-md text-light-secondary">
                ۵ مدل فعال • عرضه با تعداد محدود
              </span>
            </div>
          </div>

          {/* Mobile Status Strip */}
          <div className="flex lg:hidden items-center justify-between gap-gutter-sm">
            <span dir="ltr" className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 rounded-sm">
              WEEKLY DROP // 04
            </span>
            <span className="font-label text-label-sm text-light-secondary">
              ۵ مدل فعال • تعداد محدود
            </span>
          </div>

          {/* Compact Special Drops Banner */}
          <div className="drops-banner-card bg-light-inverse-surface text-light-inverse-on-surface rounded-md overflow-hidden border border-dark-outline-variant grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Banner Image (Top on mobile, Left/End on desktop) */}
            <div className="lg:order-2 lg:col-span-5 relative h-32 lg:h-auto lg:min-h-[220px] bg-dark-surface-container-low overflow-hidden">
              {activeDrops[0]?.img ? (
                <img
                  src={activeDrops[0].img}
                  alt={activeDrops[0].alt || 'بنر اختصاصی دراپ‌های ویژه کیک‌لب'}
                  className="drops-banner-img w-full h-[110%] -mt-[5%] object-cover object-center will-change-transform"
                />
              ) : null}
              <span
                dir="ltr"
                className="lg:hidden absolute top-3 right-3 font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 rounded-sm"
              >
                LIVE NOW
              </span>
            </div>

            <div className="lg:order-1 lg:col-span-7 p-gutter-md lg:p-gutter-lg lg:px-gutter-xl flex flex-col justify-between gap-gutter-sm lg:gap-gutter-md">
              <div className="drops-banner-copy hidden lg:flex items-center gap-gutter-sm">
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 font-mono text-mono-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm"
                >
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="kl-beacon-ring absolute inline-flex h-full w-full rounded-full bg-light-on-primary" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-light-on-primary" />
                  </span>
                  LIVE NOW
                </span>
                <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                  DROP 04 // LIMITED ARCHIVE
                </span>
              </div>

              <div className="drops-banner-copy flex flex-col gap-gutter-xs">
                <h1 className="lg:hidden font-display text-display-md-mobile text-light-inverse-on-surface text-balance">
                  دراپ‌های کلکسیونی هفته
                </h1>
                <h1 className="hidden lg:block font-display text-display-md text-light-inverse-on-surface text-balance">
                  دراپ‌های کلکسیونی هفته — عرضه مستقیم با پلمپ اصالت
                </h1>
                <p className="lg:hidden font-body text-body-sm text-dark-secondary text-pretty">
                  عرضه مستقیم با پلمپ اصالت کیک‌لب؛ پس از اتمام موجودی شارژ مجدد نمی‌شود.
                </p>
                <p className="hidden lg:block font-body text-body-md text-dark-secondary max-w-2xl text-pretty">
                  تعداد جفت‌های هر سایز محدود است؛ پس از اتمام موجودی این فصل، شارژ مجدد انجام نمی‌شود.
                </p>
              </div>

              <div className="flex items-center justify-between gap-gutter-sm lg:gap-gutter-md pt-gutter-xs border-t border-dark-outline-variant">
                <div className="flex flex-col">
                  <span className="hidden lg:inline font-label text-label-sm text-dark-secondary">
                    زمان باقی‌مانده تا بسته شدن دراپ
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-mono-sm lg:text-mono-md text-light-inverse-primary lg:text-light-inverse-on-surface tabular-nums"
                  >
                    {timerText}
                  </span>
                </div>
                <a
                  href="#drops-grid"
                  className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md lg:px-gutter-lg py-2 lg:py-2.5 rounded font-label text-label-md lg:text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span className="lg:hidden">انتخاب سایز</span>
                  <span className="hidden lg:inline">انتخاب سایز و خرید</span>
                  <span className="material-symbols-outlined text-title-sm lg:text-title-md" aria-hidden="true">
                    arrow_downward
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FILTER BAR & ASYMMETRIC BENTO DROPS SHOWCASE */}
      <section id="drops-grid" className="py-gutter-xl lg:py-section border-b border-light-outline-variant bg-light-surface">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          {/* Header & Interactive Filters */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md lg:gap-gutter-lg lg:pb-gutter-lg lg:border-b lg:border-light-outline-variant">
            <div className="hidden lg:flex flex-col gap-gutter-xs">
              <span ref={activeTagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
                01 // ACTIVE BENTO DROPS
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                مدل‌های فعال این هفته
              </h2>
            </div>

            <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm overflow-x-auto pb-1 lg:pb-0 lg:flex-wrap">
              {DROP_FILTERS.map((filter) => {
                const isSelected = activeBrand === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveBrand(filter.id)}
                    aria-pressed={isSelected}
                    className={
                      isSelected
                        ? 'shrink-0 bg-light-on-surface text-light-surface px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-md border border-light-on-surface transition-colors duration-state-change ease-state-change'
                        : 'shrink-0 bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-md border border-light-outline-variant transition-colors duration-state-change ease-state-change'
                    }
                  >
                    <span className="lg:hidden">{filter.labelMobile}</span>
                    <span className="hidden lg:inline">{filter.labelDesktop}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="flex lg:hidden flex-col gap-gutter-md">
            {featureDrops.map((drop) => {
              const selectedSize = selectedSizes[drop.id] || drop.defaultSize;
              return (
                <article
                  key={drop.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low">
                    <img src={drop.img} alt={drop.alt} className="w-full h-full object-cover" />
                    <span
                      className={
                        drop.badgeSecondaryStyle
                          ? 'absolute top-3 right-3 font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-2.5 py-1 rounded-sm'
                          : 'absolute top-3 right-3 font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm'
                      }
                    >
                      {drop.badgePrimary}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-sm border-t border-light-outline-variant">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                        {drop.brandLineMobile}
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary">
                        {drop.stockMobile}
                      </span>
                    </div>
                    <Link to={drop.productLink || '/product'} className="hover:text-light-primary">
                      <h2 className="font-title text-title-lg text-light-on-surface">{drop.title}</h2>
                    </Link>
                    <div className="flex items-center gap-gutter-xs" role="group" aria-label={`سایز ${drop.title}`}>
                      {drop.sizes.map((size) => {
                        const isSel = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleSelectSize(drop.id, size)}
                            aria-pressed={isSel}
                            className={
                              isSel
                                ? 'bg-light-on-surface text-light-surface border border-light-on-surface px-2 py-0.5 rounded-sm font-mono text-mono-sm'
                                : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-2 py-0.5 rounded-sm font-mono text-mono-sm'
                            }
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {drop.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddDropToCart(drop)}
                        className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-2 rounded font-label text-label-md"
                      >
                        افزودن به سبد
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Compact 2-Col Studio Drops on Mobile */}
            {studioDrops.filter((d) => d.tier === 'studio').length > 0 ? (
              <div className="grid grid-cols-2 gap-gutter-sm">
                {studioDrops
                  .filter((d) => d.tier === 'studio')
                  .map((drop) => (
                    <article
                      key={drop.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
                    >
                      <div className="aspect-square w-full overflow-hidden bg-light-surface-container-low">
                        <img src={drop.img} alt={drop.alt} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-gutter-sm flex flex-col gap-gutter-xs border-t border-light-outline-variant">
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                          {drop.brandLineMobile}
                        </span>
                        <h3 className="font-label text-label-lg text-light-on-surface">
                          {drop.mobileTitle || drop.title}
                        </h3>
                        <span className="font-label text-label-md text-light-on-surface tabular-nums">
                          {drop.mobileShortPrice || drop.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddDropToCart(drop)}
                          className="w-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant py-1.5 rounded font-label text-label-sm"
                        >
                          افزودن
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
            ) : null}

            {/* Wide Studio Card on Mobile (Adidas Samba) */}
            {studioDrops
              .filter((d) => d.tier === 'studio-wide-mobile')
              .map((drop) => (
                <article
                  key={drop.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex items-center gap-gutter-md p-gutter-sm"
                >
                  <img
                    src={drop.img}
                    alt={drop.alt}
                    className="w-24 h-24 rounded object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="flex-1 flex flex-col gap-gutter-xs">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                      {drop.brandLineMobile}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {drop.mobileTitle || drop.title}
                    </h3>
                    <div className="flex items-center justify-between gap-gutter-xs pt-1">
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {drop.mobileShortPrice || drop.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddDropToCart(drop)}
                        className="bg-light-primary text-light-on-primary px-3 py-1.5 rounded font-label text-label-sm"
                      >
                        افزودن
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>

          {/* Desktop Asymmetric 12-Column Bento Grid */}
          <div className="hidden lg:grid grid-cols-12 gap-gutter-lg items-stretch">
            {featureDrops.map((drop) => {
              const selectedSize = selectedSizes[drop.id] || drop.defaultSize;
              return (
                <article
                  key={drop.id}
                  className="drops-bento-card col-span-6 kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low">
                    <img
                      src={drop.img}
                      alt={drop.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                    />
                    <div className="absolute top-4 right-4 flex items-center gap-gutter-xs">
                      <span
                        className={
                          drop.badgeSecondaryStyle
                            ? 'font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-3 py-1 rounded-sm'
                            : 'font-label text-label-sm bg-light-primary text-light-on-primary px-3 py-1 rounded-sm'
                        }
                      >
                        {drop.badgePrimary}
                      </span>
                      <span
                        className={
                          drop.badgeSecondaryStyle
                            ? 'font-mono text-mono-sm bg-light-surface text-light-on-surface px-2.5 py-1 rounded-sm border border-light-outline-variant'
                            : 'font-mono text-mono-sm bg-light-inverse-surface text-light-inverse-on-surface px-2.5 py-1 rounded-sm'
                        }
                      >
                        {drop.stockDesktop}
                      </span>
                    </div>
                  </div>

                  <div className="p-gutter-lg flex flex-col gap-gutter-md border-t border-light-outline-variant">
                    <div className="flex items-start justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                          {drop.brandLineDesktop}
                        </span>
                        <Link to={drop.productLink || '/product'} className="hover:text-light-primary">
                          <h3 className="font-headline text-headline-md text-light-on-surface">
                            {drop.title}
                          </h3>
                        </Link>
                        <p className="font-body text-body-sm text-light-secondary text-pretty">
                          {drop.desc}
                        </p>
                      </div>
                      <span className="font-title text-title-lg text-light-on-surface tabular-nums shrink-0">
                        {drop.price}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                      <div className="flex items-center gap-gutter-xs" role="group" aria-label={`انتخاب سایز ${drop.title}`}>
                        <span className="font-label text-label-sm text-light-secondary ml-1">سایز EU:</span>
                        {drop.sizes.map((size) => {
                          const isSel = selectedSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSelectSize(drop.id, size)}
                              aria-pressed={isSel}
                              className={
                                isSel
                                  ? 'bg-light-on-surface text-light-surface border border-light-on-surface px-2.5 py-1 rounded-sm font-mono text-mono-sm'
                                  : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-2.5 py-1 rounded-sm font-mono text-mono-sm'
                              }
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddDropToCart(drop)}
                        className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 rounded font-label text-label-md transition-colors duration-state-change ease-state-change"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          add_shopping_cart
                        </span>
                        <span>افزودن به سبد</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {studioDrops.map((drop) => {
              const selectedSize = selectedSizes[drop.id] || drop.defaultSize;
              const tagClass =
                drop.tagStyle === 'dark'
                  ? 'absolute top-3 right-3 font-mono text-mono-sm bg-light-inverse-surface text-light-inverse-on-surface px-2.5 py-1 rounded-sm'
                  : drop.tagStyle === 'primary'
                    ? 'absolute top-3 right-3 font-mono text-mono-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm'
                    : 'absolute top-3 right-3 font-mono text-mono-sm bg-light-surface text-light-on-surface px-2.5 py-1 rounded-sm border border-light-outline-variant';

              return (
                <article
                  key={drop.id}
                  className="drops-bento-card col-span-4 kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low">
                    <img
                      src={drop.img}
                      alt={drop.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                    />
                    <span dir="ltr" className={tagClass}>
                      {drop.tag}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-sm border-t border-light-outline-variant">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                      {drop.brandLineDesktop}
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">{drop.title}</h3>
                    <div className="flex items-center gap-gutter-xs pt-gutter-xs" role="group" aria-label={`سایز ${drop.title}`}>
                      {drop.sizes.map((size) => {
                        const isSel = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleSelectSize(drop.id, size)}
                            aria-pressed={isSel}
                            className={
                              isSel
                                ? 'bg-light-on-surface text-light-surface border border-light-on-surface px-2 py-0.5 rounded-sm font-mono text-mono-sm'
                                : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-2 py-0.5 rounded-sm font-mono text-mono-sm'
                            }
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {drop.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddDropToCart(drop)}
                        className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low hover:bg-light-primary hover:text-light-on-primary text-light-on-surface border border-light-outline-variant px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ease-state-change"
                      >
                        خرید
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: UPCOMING DROP CALENDAR */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-xs lg:gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span
                ref={upcomingTagRef}
                dir="ltr"
                className="hidden lg:inline font-mono text-mono-sm text-light-primary"
              >
                02 // UPCOMING SCHEDULE
              </span>
              <span dir="ltr" className="lg:hidden font-mono text-mono-sm text-light-primary">
                02 // UPCOMING DROPS
              </span>
              <h2 className="font-display lg:font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface text-balance">
                تقویم دراپ‌های پیش‌رو
              </h2>
            </div>
            <p className="hidden lg:block font-body text-body-md text-light-secondary max-w-md text-pretty">
              با فعال‌سازی یادآور، ۱۵ دقیقه قبل از باز شدن فروش هر مدل پیامک اختصاصی دریافت می‌کنید.
            </p>
          </div>

          <div className="drops-upcoming-list bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {upcomingDrops.map((item) => {
              const isReminded = Boolean(remindedIds[item.id]);
              return (
                <div
                  key={item.id}
                  className="drops-upcoming-row p-gutter-md lg:p-gutter-lg flex items-center justify-between lg:grid lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-md"
                >
                  <div className="lg:col-span-3 flex items-center gap-gutter-sm lg:gap-gutter-md min-w-0">
                    <img
                      src={item.img}
                      alt={item.alt}
                      className="w-12 h-12 lg:w-16 lg:h-16 rounded object-cover border border-light-outline-variant shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-mono text-mono-sm text-light-primary">{item.time}</span>
                      <span className="hidden lg:inline font-label text-label-sm text-light-secondary">
                        {item.date}
                      </span>
                      <h3 className="lg:hidden font-label text-label-lg text-light-on-surface truncate">
                        {item.titleMobile}
                      </h3>
                    </div>
                  </div>

                  <div className="hidden lg:flex lg:col-span-5 flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {item.titleDesktop}
                    </h3>
                    <span className="font-mono text-mono-sm text-light-secondary">{item.meta}</span>
                  </div>

                  <div className="hidden lg:block lg:col-span-2">
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {item.price}
                    </span>
                  </div>

                  <div className="lg:col-span-2 flex lg:justify-end shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleReminder(item.id)}
                      aria-pressed={isReminded}
                      className={
                        isReminded
                          ? 'inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary border border-light-primary px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-sm lg:text-label-md transition-colors duration-state-change ease-state-change'
                          : 'inline-flex items-center gap-gutter-xs bg-light-surface-container-low text-light-on-surface hover:border-light-on-surface border border-light-outline-variant px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-sm lg:text-label-md transition-colors duration-state-change ease-state-change'
                      }
                    >
                      <span
                        className="hidden lg:inline material-symbols-outlined text-title-sm"
                        aria-hidden="true"
                      >
                        {isReminded ? 'check' : 'notifications'}
                      </span>
                      <span className="lg:hidden">{isReminded ? 'ثبت شد' : 'یادآوری'}</span>
                      <span className="hidden lg:inline">{isReminded ? 'ثبت شد' : 'یادآوری دراپ'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: DROP RULES & AUTHENTICITY STRIP (DESKTOP) */}
      <section className="hidden lg:block py-section bg-light-surface border-b border-light-outline-variant">
        <div className="drops-rules-grid max-w-[1360px] mx-auto px-gutter-xl grid grid-cols-3 gap-gutter-xl">
          {DROP_RULES.map((rule) => (
            <div
              key={rule.num}
              className={
                rule.accent
                  ? 'drops-rule-card flex flex-col gap-gutter-xs border-r-2 border-light-primary pr-gutter-md'
                  : 'drops-rule-card flex flex-col gap-gutter-xs border-r-2 border-light-outline-variant pr-gutter-md'
              }
            >
              <span
                dir="ltr"
                className={
                  rule.accent
                    ? 'font-mono text-mono-sm text-light-primary'
                    : 'font-mono text-mono-sm text-light-secondary'
                }
              >
                {rule.num}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">{rule.title}</h3>
              <p className="font-body text-body-sm text-light-secondary text-pretty">{rule.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: DARK DROP ALERT & VIP CLUB BANNER */}
      <section className="bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xl lg:py-section">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs lg:gap-gutter-sm">
            <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
              03 // VIP EARLY ACCESS
            </span>
            <h2 className="lg:hidden font-headline text-headline-md text-light-inverse-on-surface text-balance">
              اولویت دسترسی به دراپ هفته بعد
            </h2>
            <h2 className="hidden lg:block font-display text-display-md text-light-inverse-on-surface text-balance">
              اولویت دسترسی به دراپ هفته آینده
            </h2>
            <p className="hidden lg:block font-body text-body-lg text-dark-secondary max-w-prose text-pretty">
              شماره موبایل خود را ثبت کنید تا لینک خرید خصوصی ۳۰ دقیقه پیش از انتشار عمومی برای شما ارسال شود.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <form onSubmit={handleVipSubmit} className="flex flex-col sm:flex-row gap-gutter-sm">
              <input
                type="text"
                value={vipInput}
                onChange={(e) => setVipInput(e.target.value)}
                placeholder="شماره موبایل یا ایمیل..."
                aria-label="شماره موبایل یا ایمیل"
                className="flex-1 bg-dark-surface-container-low border border-dark-outline-variant text-light-inverse-on-surface placeholder:text-dark-secondary rounded px-gutter-md py-2.5 lg:py-3 font-body text-body-md focus:outline-none focus:border-light-inverse-primary focus-visible:ring-2 focus-visible:ring-light-inverse-primary"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-xs bg-light-primary-container text-light-on-primary-container hover:bg-light-primary px-gutter-lg py-2.5 lg:py-3 rounded font-label text-label-lg shrink-0 transition-colors duration-state-change ease-state-change"
              >
                <span className="lg:hidden">ثبت اولویت خرید</span>
                <span className="hidden lg:inline">ثبت اولویت</span>
              </button>
            </form>
            {vipSubmitted ? (
              <p role="status" className="kl-modal-enter font-label text-label-md text-light-inverse-primary">
                شماره شما در لیست اولویت دراپ ثبت شد.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
