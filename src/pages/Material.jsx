import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { IMAGES } from '@/data/kicklab';
import {
  animateNumericCounter,
  gsap,
  isReducedMotion,
  REDUCED_MOTION_QUERY,
  scrambleMonoElement,
} from '@/lib/motion';

const MOBILE_LAYERS = [
  {
    id: 0,
    tabLabel: '۰۱. رویه چرم',
    img: IMAGES.nb9060,
    alt: 'چرم تمام‌دانه و جیر',
    code: 'UPPER // FULL-GRAIN & NUBUCK',
    title: 'رویه چرم طبیعی، جیر و مش تنفس‌پذیر',
    desc: 'چرم تمام‌دانه ۱.۴ میلی‌متری و جیر برس‌خورده با دوخت دوبل نایلونی، فرم دقیق پا را حفظ کرده و بدون ترک‌خوردگی گردش هوای مداوم ایجاد می‌کند.',
    spec1Key: 'دوخت دوبل صنعتی',
    spec1Val: 'نخ نایلونی ضدکشش',
    spec2Key: 'تنفس‌پذیری بالا',
    spec2Val: 'مش سه‌لایه مهندسی',
  },
  {
    id: 1,
    tabLabel: '۰۲. کفی میانی',
    img: IMAGES.asicsGelNyc,
    alt: 'کفی میانی EVA و کپسول ژل',
    code: 'MIDSOLE // EVA FOAM & GEL CAPSULE',
    title: 'کفی میانی واکنش‌گرا و جاذب ضربه',
    desc: 'ترکیب فوم EVA فشرده‌شده با کپسول‌های GEL یا Air-Sole انرژی برخورد پاشنه با زمین را جذب کرده و از انتقال فشار به زانو جلوگیری می‌کند.',
    spec1Key: 'چگالی دوگانه',
    spec1Val: 'نرم در پاشنه، پایدار در قوس',
    spec2Key: 'بازگشت انرژی',
    spec2Val: 'کاهش خستگی در پیاده‌روی',
  },
  {
    id: 2,
    tabLabel: '۰۳. زیره رابر',
    img: IMAGES.sambaWhite,
    alt: 'زیره رابر کربنی ضدلغزش',
    code: 'OUTSOLE // CARBON RUBBER TREAD',
    title: 'زیره رابر کربنی و گام ضدلغزش',
    desc: 'آج‌بندی چندجهته با ترکیب لاستیک کربنی مقاوم در برابر سایش برای چسبندگی مطمئن روی آسفالت خیس و کفپوش سالن بسکتبال.',
    spec1Key: 'مقاومت سایش',
    spec1Val: 'رابر فشرده با عمر بالا',
    spec2Key: 'کنترل لغزش',
    spec2Val: 'شیارهای تخلیه آب',
  },
];

const PRODUCTION_STEPS = [
  {
    num: '01',
    code: 'SOURCING & TANNING',
    titleDesktop: 'انتخاب و دباغی متریال',
    titleMobile: 'انتخاب و دباغی متریال',
    descDesktop:
      'سنجش ضخامت چرم، ثبات رنگ جیر در برابر رطوبت و آزمون تنفس‌پذیری الیاف مش پیش از ورود به خط برش.',
    descMobile: 'سنجش ضخامت چرم، ثبات رنگ جیر و آزمون تنفس‌پذیری مش.',
  },
  {
    num: '02',
    code: 'CUTTING & STITCHING',
    titleDesktop: 'برش لیزری و دوخت دوبل',
    titleMobile: 'برش لیزری و دوخت دوبل',
    descDesktop:
      'برش میلی‌متری بیش از ۳۰ قطعه مجزا و اتصال آن‌ها با چرخ‌های صنعتی دوخت دوبل برای جلوگیری از دررفتگی درزها.',
    descMobile: 'برش دقیق بیش از ۳۰ قطعه مجزا و اتصال با دوخت صنعتی تقویت‌شده.',
  },
  {
    num: '03',
    code: 'LASTING & BONDING',
    titleDesktop: 'قالب‌گیری حرارتی و پرس',
    titleMobile: 'قالب‌گیری حرارتی و پرس زیره',
    descDesktop:
      'کشش رویه روی قالب آناتومیک (Last)، فرم‌دهی با بخار و اتصال حرارتی رویه به کفی میانی و زیره لاستیکی.',
    descMobile: 'فرم‌دهی روی قالب آناتومیک و اتصال حرارتی رویه به کفی میانی.',
  },
  {
    num: '04',
    code: 'UV & FLEX INSPECTION',
    titleDesktop: 'تست خمشی و بازرسی UV',
    titleMobile: 'تست خمشی و بازرسی UV',
    descDesktop:
      'بررسی تقارن دوخت، آزمایش انعطاف کفی و کنترل نهایی کد SKU لیبل زبانه زیر نور ماوراءبنفش در آزمایشگاه کیک‌لب.',
    descMobile: 'کنترل تقارن دوخت و اصالت کد SKU زیر نور ماوراءبنفش در کیک‌لب.',
  },
];

const MATERIAL_MATRIX = [
  {
    name: 'چرم تمام‌دانه (Full-Grain)',
    breathability: 'متوسط',
    abrasion: 'بسیار بالا',
    abrasionHighlight: true,
    breathabilityHighlight: false,
    mobileBadge: 'مقاومت بسیار بالا',
    mobileBadgeHighlight: true,
    usageDesktop: 'مدل‌های کلاسیک بسکتبال و روزمره (Air Jordan 1, Samba)',
    usageMobile: 'مدل‌های کلاسیک بسکتبال و روزمره (Air Jordan 1, Samba)',
  },
  {
    name: 'جیر نوبوک (Brushed Suede)',
    breathability: 'متوسط',
    abrasion: 'بالا',
    abrasionHighlight: false,
    breathabilityHighlight: false,
    mobileBadge: 'مقاومت بالا',
    mobileBadgeHighlight: false,
    usageDesktop: 'پنل‌های لایه‌ای استریت‌ویر و رترو رانینگ (New Balance 9060)',
    usageMobile: 'پنل‌های لایه‌ای استریت‌ویر و رترو (New Balance 9060)',
  },
  {
    name: 'مش مهندسی‌شده (Mesh)',
    breathability: 'بسیار بالا',
    abrasion: 'متوسط',
    abrasionHighlight: false,
    breathabilityHighlight: true,
    mobileBadge: 'تنفس‌پذیری عالی',
    mobileBadgeHighlight: true,
    usageDesktop: 'کتونی‌های رانینگ و پیاده‌روی طولانی (Asics GEL-NYC)',
    usageMobile: 'کتونی‌های رانینگ و پیاده‌روی طولانی (Asics GEL-NYC)',
  },
  {
    name: 'فوم EVA + کپسول GEL / Air',
    breathability: '—',
    abrasion: 'جذب ضربه بالا',
    abrasionHighlight: true,
    breathabilityHighlight: false,
    mobileBadge: 'جذب ضربه بالا',
    mobileBadgeHighlight: true,
    usageDesktop: 'ساختار کفی میانی برای کاهش فشار پاشنه و بازگشت انرژی',
    usageMobile: 'ساختار کفی میانی برای کاهش فشار پاشنه و زانو',
  },
  {
    name: 'رابر کربنی (Carbon Rubber)',
    breathability: '—',
    abrasion: 'حداکثری',
    abrasionHighlight: true,
    breathabilityHighlight: false,
    mobileBadge: 'دوام حداکثری',
    mobileBadgeHighlight: true,
    usageDesktop: 'زیره بیرونی با آج ضدلغزش برای آسفالت و کفپوش سالن',
    usageMobile: 'زیره بیرونی با آج ضدلغزش برای آسفالت و سالن',
  },
];

export default function Material() {
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const activeLayer = MOBILE_LAYERS[activeLayerIdx] || MOBILE_LAYERS[0];

  const pageRef = useRef(null);
  const heroTagRef = useRef(null);
  const kpiPartsDesktopRef = useRef(null);
  const kpiStepsDesktopRef = useRef(null);
  const kpiUvDesktopRef = useRef(null);
  const kpiPartsMobileRef = useRef(null);
  const kpiStepsMobileRef = useRef(null);
  const kpiUvMobileRef = useRef(null);
  const mobileLayerCardRef = useRef(null);
  const hasSwitchedMobileLayerRef = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        heroTl
          .from('.mat-hero-copy', {
            opacity: 0,
            y: 18,
            duration: 0.5,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          })
          .from(
            '.mat-hero-media',
            {
              opacity: 0,
              scale: 0.97,
              y: 18,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '.mat-hero-img',
            {
              scale: 1.08,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0.08,
          );

        const stopTag = scrambleMonoElement(heroTagRef.current, '02 // MATERIAL & CRAFT ARCHIVE', {
          duration: 0.5,
        });

        animateNumericCounter(kpiPartsDesktopRef.current, { end: 32, suffix: '+', useGrouping: false });
        animateNumericCounter(kpiStepsDesktopRef.current, { end: 140, useGrouping: false, delay: 0.08 });
        animateNumericCounter(kpiUvDesktopRef.current, { end: 100, suffix: '%', useGrouping: false, delay: 0.16 });
        animateNumericCounter(kpiPartsMobileRef.current, { end: 32, suffix: '+', useGrouping: false });
        animateNumericCounter(kpiStepsMobileRef.current, { end: 140, useGrouping: false, delay: 0.08 });
        animateNumericCounter(kpiUvMobileRef.current, { end: 100, suffix: '%', useGrouping: false, delay: 0.16 });

        gsap.from('.mat-layer-1', {
          opacity: 0,
          x: 26,
          duration: 0.58,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.mat-layer-1', start: 'top 84%', once: true },
        });

        gsap.from('.mat-layer-2', {
          opacity: 0,
          x: -26,
          duration: 0.58,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.mat-layer-2', start: 'top 84%', once: true },
        });

        const workflowTl = gsap.timeline({
          scrollTrigger: { trigger: '.mat-workflow-desktop', start: 'top 90%', once: true },
        });
        workflowTl
          .from('.mat-workflow-rail', {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.55,
            ease: 'expo.out',
          })
          .from(
            '.mat-workflow-step',
            {
              opacity: 0,
              y: 16,
              duration: 0.36,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.06,
          );

        gsap.from('.mat-matrix-row', {
          opacity: 0,
          y: 10,
          duration: 0.3,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.mat-matrix-table', start: 'top 90%', once: true },
        });

        return () => stopTag();
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.mat-hero-copy, .mat-hero-media, .mat-layer-1, .mat-layer-2, .mat-workflow-step, .mat-matrix-row', {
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
      if (!hasSwitchedMobileLayerRef.current) {
        hasSwitchedMobileLayerRef.current = true;
        return;
      }
      if (isReducedMotion() || !mobileLayerCardRef.current) return;
      gsap.fromTo(
        mobileLayerCardRef.current,
        { opacity: 0.4, y: 8 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' },
      );
    },
    { scope: pageRef, dependencies: [activeLayerIdx] },
  );

  return (
    <div ref={pageRef}>
      {/* SECTION 1: EDITORIAL HERO SPLIT (DESKTOP) & HERO + KPI STRIP (MOBILE) */}
      <section id="craft-hero" className="lg:py-section bg-light-surface border-b border-light-outline-variant">
        {/* Mobile Hero */}
        <div className="lg:hidden">
          <div className="px-gutter-md pt-gutter-lg pb-gutter-md flex flex-col gap-gutter-sm">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              02 // MATERIAL &amp; CRAFT LAB
            </span>
            <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
              کالبدشکافی کیفیت و متریال
            </h1>
            <p className="font-body text-body-md text-light-secondary text-pretty">
              هر کتونی در کیک‌لب بر اساس اصالت دوخت، مهندسی کفی میانی و کیفیت چرم و الیاف فنی انتخاب می‌شود.
            </p>
          </div>

          <div className="px-gutter-md pb-gutter-md">
            <div className="relative aspect-[16/10] w-full rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <img
                src={IMAGES.anatomyMacro}
                alt="نمای ماکرو از دوخت، چرم و جیر کتونی"
                className="w-full h-full object-cover"
              />
              <span
                dir="ltr"
                className="absolute bottom-2.5 left-2.5 font-mono text-mono-sm bg-light-inverse-surface text-light-inverse-on-surface px-2 py-0.5 rounded-sm"
              >
                UPPER // NUBUCK &amp; MESH
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-light-outline-variant border-t border-light-outline-variant text-center">
            <div className="py-3 px-2 flex flex-col items-center">
              <span
                ref={kpiPartsMobileRef}
                dir="ltr"
                className="font-mono text-headline-sm text-light-primary tabular-nums"
              >
                32+
              </span>
              <span className="font-label text-label-sm text-light-secondary">قطعه مجزا</span>
            </div>
            <div className="py-3 px-2 flex flex-col items-center">
              <span
                ref={kpiStepsMobileRef}
                dir="ltr"
                className="font-mono text-headline-sm text-light-primary tabular-nums"
              >
                140
              </span>
              <span className="font-label text-label-sm text-light-secondary">مرحله مونتاژ</span>
            </div>
            <div className="py-3 px-2 flex flex-col items-center">
              <span
                ref={kpiUvMobileRef}
                dir="ltr"
                className="font-mono text-headline-sm text-light-primary tabular-nums"
              >
                100%
              </span>
              <span className="font-label text-label-sm text-light-secondary">تست UV</span>
            </div>
          </div>
        </div>

        {/* Desktop Hero */}
        <div className="hidden lg:grid max-w-[1360px] mx-auto px-gutter-xl grid-cols-12 gap-gutter-xl items-center">
          <div className="col-span-5 flex flex-col gap-gutter-md">
            <span ref={heroTagRef} dir="ltr" className="mat-hero-copy font-mono text-mono-sm text-light-primary">
              02 // MATERIAL &amp; CRAFT ARCHIVE
            </span>
            <h1 className="mat-hero-copy font-display text-display-lg text-light-on-surface text-balance">
              کالبدشکافی کیفیت و متریال
            </h1>
            <p className="mat-hero-copy font-body text-body-lg text-light-secondary text-pretty">
              هر کتونی در کیک‌لب بر اساس اصالت دوخت، مهندسی کفی میانی و کیفیت چرم و الیاف فنی انتخاب می‌شود. اینجا لایه‌به‌لایه ساختار یک کتونی استاندارد و فرآیند ساخت آن را بررسی می‌کنیم.
            </p>
            <div className="mat-hero-copy grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span
                  ref={kpiPartsDesktopRef}
                  dir="ltr"
                  className="font-mono text-headline-md text-light-primary tabular-nums"
                >
                  32+
                </span>
                <span className="font-body text-body-sm text-light-secondary">قطعه مجزا در هر لنگه</span>
              </div>
              <div className="flex flex-col">
                <span
                  ref={kpiStepsDesktopRef}
                  dir="ltr"
                  className="font-mono text-headline-md text-light-primary tabular-nums"
                >
                  140
                </span>
                <span className="font-body text-body-sm text-light-secondary">مرحله دوخت و مونتاژ</span>
              </div>
              <div className="flex flex-col">
                <span
                  ref={kpiUvDesktopRef}
                  dir="ltr"
                  className="font-mono text-headline-md text-light-primary tabular-nums"
                >
                  100%
                </span>
                <span className="font-body text-body-sm text-light-secondary">تست UV و اصالت</span>
              </div>
            </div>
          </div>

          <div className="mat-hero-media col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-low">
              <img
                src={IMAGES.anatomyMacro}
                alt="نمای ماکرو از دوخت، چرم و جیر کتونی"
                className="mat-hero-img w-full h-full object-cover will-change-transform"
              />
            </div>
            <div className="px-gutter-lg py-gutter-md border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-label-md text-light-primary">
                بررسی دقیق متریال و دوخت پیش از ارسال
              </span>
              <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                UPPER // NUBUCK &amp; ENGINEERED MESH
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 3-LAYER MATERIAL ARCHITECTURE */}
      <section className="px-gutter-md lg:px-0 py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant">
        {/* Mobile Interactive Tactile Tabs */}
        <div className="lg:hidden flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              01 // THREE-LAYER ARCHITECTURE
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              ساختار سه‌لایه متریال
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-gutter-xs" role="tablist" aria-label="لایه‌های متریال کتونی">
            {MOBILE_LAYERS.map((layer) => {
              const isSelected = activeLayerIdx === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveLayerIdx(layer.id)}
                  className={
                    isSelected
                      ? 'py-2 px-2 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface font-label text-label-sm text-center transition-colors duration-state-change ease-state-change'
                      : 'py-2 px-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm text-center transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span>{layer.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div
            ref={mobileLayerCardRef}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container">
              <img
                src={activeLayer.img}
                alt={activeLayer.alt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-gutter-md flex flex-col gap-gutter-sm">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                {activeLayer.code}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">{activeLayer.title}</h3>
              <p className="font-body text-body-sm text-light-secondary text-pretty">
                {activeLayer.desc}
              </p>
              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {activeLayer.spec1Key}
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    {activeLayer.spec1Val}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {activeLayer.spec2Key}
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    {activeLayer.spec2Val}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop 3-Layer Deep-Dive Cards */}
        <div className="hidden lg:flex max-w-[1360px] mx-auto px-gutter-xl flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              01 // THREE-LAYER ARCHITECTURE
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              ساختار سه‌لایه متریال در کتونی‌های اورجینال
            </h2>
          </div>

          {/* Layer 01: Upper Leather & Suede */}
          <div className="mat-layer-1 grid grid-cols-12 gap-gutter-xl items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <div className="col-span-6 flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span dir="ltr" className="font-mono text-display-md text-light-primary">
                  01
                </span>
                <div className="flex flex-col">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    UPPER // FULL-GRAIN, NUBUCK &amp; MESH
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    رویه جیر طبیعی، نوبوک و مش تنفس‌پذیر
                  </h3>
                </div>
              </div>
              <p className="font-body text-body-md text-light-secondary text-pretty">
                رویه کتونی بیشترین نقش را در فرم‌گیری روی پا و دوام ظاهری دارد. در مدل‌های کلاسیک و استریت‌ویر از چرم تمام‌دانه (Full-Grain) با ضخامت ۱.۴ میلی‌متر و جیر برس‌خورده استفاده می‌شود تا چروک‌خوردگی روی پنجه به صورت طبیعی و بدون ترک‌خوردگی رخ دهد.
              </p>
              <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    دوخت دوبل تقویت‌شده
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    نخ نایلونی مقاوم در برابر کشش در نقاط فشار پنجه و پاشنه
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    گردش هوای مهندسی
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    بافت مش سه‌لایه برای تخلیه رطوبت و حرارت در پیاده‌روی طولانی
                  </span>
                </div>
              </div>
            </div>
            <div className="col-span-6 aspect-[4/3] rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant">
              <img
                src={IMAGES.nb9060}
                alt="نمونه‌های چرم تمام‌دانه، جیر و دوخت دوبل"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Layer 02: Midsole Cushioning & Rubber */}
          <div className="mat-layer-2 grid grid-cols-12 gap-gutter-xl items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
            <div className="col-span-6 aspect-[4/3] rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant">
              <img
                src={IMAGES.asicsGelNyc}
                alt="برش مقطعی کفی میانی EVA، کپسول ژل و زیره رابر"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-6 flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span dir="ltr" className="font-mono text-display-md text-light-primary">
                  02
                </span>
                <div className="flex flex-col">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    MIDSOLE &amp; OUTSOLE // EVA, GEL &amp; CARBON RUBBER
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    کفی میانی واکنش‌گرا و زیره رابر ضدلغزش
                  </h3>
                </div>
              </div>
              <p className="font-body text-body-md text-light-secondary text-pretty">
                تفاوت اصلی یک کتونی اورجینال با نمونه‌های غیرفنی در فرمولاسیون فوم میانی است. ترکیب فوم EVA فشرده‌شده با کپسول‌های GEL یا Air-Sole انرژی برخورد پاشنه با زمین را جذب کرده و از انتقال فشار به زانو و کمر جلوگیری می‌کند.
              </p>
              <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    فوم با چگالی دوگانه
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    پاشنه نرم‌تر برای جذب ضربه و میانه پا سفت‌تر برای تعادل قوس
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    رابر کربنی مقاوم به سایش
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    آج‌بندی چندجهته برای چسبندگی مطمئن روی آسفالت خیس و سالن
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE 4-STAGE PRODUCTION & QUALITY PROCESS */}
      <section className="px-gutter-md lg:px-0 py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-xl items-end">
            <div className="lg:col-span-6 flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                02 // PRODUCTION WORKFLOW
              </span>
              <h2 className="lg:hidden font-headline text-headline-md text-light-on-surface">
                ۴ مرحله تولید و کنترل کیفیت
              </h2>
              <h2 className="hidden lg:block font-headline text-headline-lg text-light-on-surface">
                فرآیند تولید و کنترل کیفیت در کارخانه
              </h2>
            </div>
            <p className="hidden lg:block lg:col-span-6 font-body text-body-md text-light-secondary text-pretty">
              از برش لیزری الگوها تا قالب‌گیری حرارتی و بررسی نهایی زیر نور UV، هر جفت کتونی استاندارد پیش از رسیدن به انبار کیک‌لب این چهار مرحله مهندسی را پشت سر می‌گذارد.
            </p>
          </div>

          <div className="aspect-[16/9] lg:aspect-[21/9] w-full rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <img
              src={IMAGES.bentoJordanBredToe}
              alt="قالب کفش و ابزار دقیق طراحی صنعتی کتونی"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Mobile Vertical Hairline Timeline */}
          <div className="lg:hidden divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            {PRODUCTION_STEPS.map((step) => (
              <div key={step.num} className="py-gutter-md flex items-start gap-gutter-md">
                <span dir="ltr" className="font-mono text-headline-md text-light-primary shrink-0 leading-none">
                  {step.num}
                </span>
                <div className="flex flex-col gap-1">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    {step.code}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">{step.titleMobile}</h3>
                  <p className="font-body text-body-sm text-light-secondary text-pretty">
                    {step.descMobile}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop 4-Step Hairline Timeline */}
          <div className="mat-workflow-desktop relative hidden lg:grid grid-cols-4 divide-x divide-x-reverse divide-light-outline-variant border-y border-light-outline-variant">
            <div
              aria-hidden="true"
              className="mat-workflow-rail pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-light-primary"
            />
            {PRODUCTION_STEPS.map((step) => (
              <div key={step.num} className="mat-workflow-step py-gutter-lg px-gutter-lg flex flex-col gap-gutter-sm">
                <span dir="ltr" className="font-mono text-display-md text-light-primary">
                  {step.num}
                </span>
                <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                  {step.code}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">{step.titleDesktop}</h3>
                <p className="font-body text-body-sm text-light-secondary text-pretty">
                  {step.descDesktop}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: ARCHITECTURAL MATERIAL COMPARISON MATRIX */}
      <section className="px-gutter-md lg:px-0 py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              03 // MATERIAL MATRIX
            </span>
            <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              مقایسه فنی متریال‌های اصلی
            </h2>
          </div>

          {/* Mobile Compact List */}
          <div className="lg:hidden bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {MATERIAL_MATRIX.map((row) => (
              <div key={row.name} className="p-3 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface">{row.name}</span>
                  <span
                    className={
                      row.mobileBadgeHighlight
                        ? 'font-label text-label-sm text-light-primary shrink-0'
                        : 'font-label text-label-sm text-light-on-surface shrink-0'
                    }
                  >
                    {row.mobileBadge}
                  </span>
                </div>
                <span className="font-body text-body-sm text-light-secondary">{row.usageMobile}</span>
              </div>
            ))}
          </div>

          {/* Desktop 12-Col Matrix Table */}
          <div className="mat-matrix-table hidden lg:block bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
            <div className="grid grid-cols-12 p-gutter-md bg-light-surface-container-low font-label text-label-md text-light-on-surface">
              <span className="col-span-3">نام متریال</span>
              <span className="col-span-2">تنفس‌پذیری</span>
              <span className="col-span-2">مقاومت سایش</span>
              <span className="col-span-5">کاربرد اصلی در کتونی‌ها</span>
            </div>
            {MATERIAL_MATRIX.map((row) => (
              <div key={row.name} className="mat-matrix-row grid grid-cols-12 p-gutter-md items-center">
                <span className="col-span-3 font-title text-title-md text-light-on-surface">
                  {row.name}
                </span>
                <span
                  className={
                    row.breathabilityHighlight
                      ? 'col-span-2 font-mono text-mono-sm text-light-primary'
                      : 'col-span-2 font-mono text-mono-sm text-light-secondary'
                  }
                >
                  {row.breathability}
                </span>
                <span
                  className={
                    row.abrasionHighlight
                      ? 'col-span-2 font-mono text-mono-sm text-light-primary'
                      : 'col-span-2 font-mono text-mono-sm text-light-on-surface'
                  }
                >
                  {row.abrasion}
                </span>
                <span className="col-span-5 font-body text-body-sm text-light-secondary">
                  {row.usageDesktop}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: EDITORIAL CLOSING CALLOUT */}
      <section className="px-gutter-md lg:px-0 py-gutter-xl lg:py-section bg-light-inverse-surface text-light-inverse-on-surface">
        <div className="max-w-[1360px] mx-auto lg:px-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md lg:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
              KICKLAB LAB VERIFIED
            </span>
            <h2 className="lg:hidden font-headline text-headline-md text-light-inverse-on-surface">
              اصالت متریال، پیش‌شرط ورود به کیک‌لب
            </h2>
            <h2 className="hidden lg:block font-headline text-headline-lg text-light-inverse-on-surface">
              اصالت متریال، پیش‌شرط ورود هر کتونی به کیک‌لب
            </h2>
            <p className="hidden lg:block font-body text-body-md text-dark-secondary">
              تمام مدل‌های موجود در فروشگاه پیش از ارسال از نظر کیفیت دوخت، متریال رویه و زیره بررسی و تایید می‌شوند.
            </p>
          </div>
          <Link
            to="/category"
            className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-xs lg:gap-gutter-sm bg-light-primary-container text-light-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg shrink-0 transition-colors duration-state-change ease-state-change"
          >
            <span>مشاهده کاتالوگ کتونی‌ها</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
