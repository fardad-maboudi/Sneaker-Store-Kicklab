import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import {
  bindStudioStagePointer,
  gsap,
  isReducedMotion,
  REDUCED_MOTION_QUERY,
  scrambleMonoElement,
} from '@/lib/motion';

export default function HeroSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { addToCart } = useCart();
  const { heroModels } = useStoreData();
  const current = heroModels[activeIdx] || heroModels[0] || null;
  const productPath = current ? `/product/${current.productId || current.id}` : '/category';

  const sectionRef = useRef(null);
  const stageFrameRef = useRef(null);
  const stageImgRef = useRef(null);
  const specFooterRef = useRef(null);
  const seasonBadgeRef = useRef(null);
  const skuRef = useRef(null);
  const hasMountedSwitchRef = useRef(false);

  useGSAP(
    () => {
      if (!current) return undefined;
      const mm = gsap.matchMedia();

      mm.add(`(prefers-reduced-motion: no-preference)`, () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

        tl.from('.hero-badge', {
          opacity: 0,
          y: 10,
          duration: 0.42,
          clearProps: 'transform,opacity',
        })
          .from(
            '.hero-title',
            {
              opacity: 0,
              y: 22,
              duration: 0.62,
              clearProps: 'transform,opacity',
            },
            '-=0.25',
          )
          .from(
            '.hero-copy',
            {
              opacity: 0,
              y: 14,
              duration: 0.5,
              clearProps: 'transform,opacity',
            },
            '-=0.38',
          )
          .from(
            '.hero-ctas',
            {
              opacity: 0,
              y: 12,
              duration: 0.45,
              clearProps: 'transform,opacity',
            },
            '-=0.35',
          )
          .from(
            '.hero-switcher',
            {
              opacity: 0,
              y: 14,
              duration: 0.5,
              clearProps: 'transform,opacity',
            },
            '-=0.3',
          )
          .from(
            '.hero-stage-card',
            {
              opacity: 0,
              y: 18,
              scale: 0.98,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '.hero-stage-img',
            {
              scale: 1.08,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0.08,
          );

        const stopSeason = scrambleMonoElement(seasonBadgeRef.current, 'SEASON 04 // 2026', {
          duration: 0.65,
          delay: 0.05,
        });
        const unbindPointer = bindStudioStagePointer(
          stageFrameRef.current,
          stageImgRef.current,
          { shift: 12, scale: 1.045, rotate: 1.4 },
        );

        return () => {
          stopSeason();
          unbindPointer();
        };
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.hero-badge, .hero-title, .hero-copy, .hero-ctas, .hero-switcher, .hero-stage-card', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: sectionRef, dependencies: [heroModels.length] },
  );

  useGSAP(
    () => {
      if (!current) return undefined;
      if (!hasMountedSwitchRef.current) {
        hasMountedSwitchRef.current = true;
        return undefined;
      }
      if (isReducedMotion()) return undefined;

      const img = stageImgRef.current;
      const footer = specFooterRef.current;
      let stopSku = () => {};

      if (img) {
        gsap.fromTo(
          img,
          { opacity: 0.35, scale: 1.06 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (footer) {
        gsap.fromTo(
          footer,
          { opacity: 0.45, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (skuRef.current && current?.sku) {
        stopSku = scrambleMonoElement(skuRef.current, current.sku, { duration: 0.4 });
      }

      return () => {
        stopSku();
      };
    },
    { scope: sectionRef, dependencies: [activeIdx, current?.sku] },
  );

  if (!current) {
    return (
      <section ref={sectionRef} className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col items-start gap-gutter-sm lg:gap-gutter-md">
                <span dir="ltr" className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm">
                  SEASON 04 // 2026
                </span>
                <h1 className="hero-title font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                  کتونی، نقطه کانونی استایل خیابانی
                </h1>
                <p className="font-body text-body-md text-light-secondary">
                  در حال دریافت اطلاعات ویترین از سرور...
                </p>
              </div>
            </div>
            <div className="lg:col-span-7 aspect-[4/3] rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch">
          {/* Start Column: Editorial Typography & Desktop Switcher (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col items-start gap-gutter-sm lg:gap-gutter-md">
              <div className="hero-badge flex items-center gap-gutter-sm">
                <span
                  ref={seasonBadgeRef}
                  dir="ltr"
                  className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-sm"
                >
                  SEASON 04 // 2026
                </span>
                <span className="font-label text-label-sm lg:text-label-md text-light-secondary">
                  اورجینال • بدون واسطه
                </span>
              </div>

              <h1 className="hero-title font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                کتونی، نقطه کانونی استایل خیابانی
              </h1>

              <p className="hero-copy lg:hidden font-body text-body-md text-light-secondary text-pretty">
                گالری منتخب کمیاب‌ترین اسنیکرهای روزمره، رانینگ و بسکتبال با اصالت تضمین‌شده و ارسال فوری.
              </p>
              <p className="hero-copy hidden lg:block font-body text-body-lg text-light-secondary max-w-prose text-pretty">
                اینجا فروشگاه عمومی لوازم ورزشی نیست؛ گالری منتخب کمیاب‌ترین اسنیکرهای روزمره، رانینگ و بسکتبال با اصالت تضمین‌شده است.
              </p>

              {/* Mobile Dual Buttons */}
              <div className="hero-ctas grid grid-cols-2 gap-gutter-sm w-full pt-gutter-xs lg:hidden">
                <a
                  href="#bento-drops"
                  className="kl-press kl-arrow-nudge-trigger inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-3 rounded font-label text-label-md"
                >
                  <span>دراپ‌های جدید</span>
                  <span className="material-symbols-outlined text-title-md kl-arrow-nudge-rtl" aria-hidden="true">
                    arrow_back
                  </span>
                </a>
                <a
                  href="#catalog-matrix"
                  className="kl-press inline-flex items-center justify-center bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-3 rounded font-label text-label-md"
                >
                  <span>فیلتر سایز</span>
                </a>
              </div>

              {/* Desktop CTA Row */}
              <div className="hero-ctas hidden lg:flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#bento-drops"
                  className="kl-press kl-arrow-nudge-trigger inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-3 rounded font-label text-label-lg"
                >
                  <span>کشف دراپ‌های جدید</span>
                  <span className="material-symbols-outlined text-title-md kl-arrow-nudge-rtl" aria-hidden="true">
                    arrow_back
                  </span>
                </a>
                <a
                  href="#catalog-matrix"
                  className="kl-press inline-flex items-center justify-center gap-gutter-sm bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-secondary px-gutter-lg py-3 rounded font-label text-label-lg"
                >
                  <span>فیلتر بر اساس سایز</span>
                </a>
              </div>
            </div>

            {/* Desktop Interactive Hero Spotlight Switcher */}
            <div className="hero-switcher hidden lg:flex bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">
                  تغییر مدل در ویترین اصلی
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  0{activeIdx + 1} — 0{heroModels.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {heroModels.map((model, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-pressed={isActive}
                      className={
                        isActive
                          ? 'kl-press flex items-center gap-gutter-xs p-2 rounded bg-light-surface-container-lowest border-2 border-light-primary text-right'
                          : 'kl-press flex items-center gap-gutter-xs p-2 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-right'
                      }
                    >
                      <img
                        src={model.img}
                        alt={model.thumbAlt}
                        className="w-10 h-10 rounded-sm object-cover shrink-0 bg-light-surface-container"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-mono text-mono-sm text-light-on-surface">
                          {model.shortName}
                        </span>
                        <span
                          className={
                            isActive
                              ? 'font-label text-label-sm text-light-primary'
                              : 'font-label text-label-sm text-light-secondary'
                          }
                        >
                          {model.shortPrice}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* End Column: Hero Sneaker Stage with Technical Spec Strip (7 cols) */}
          <div className="hero-stage-card lg:col-span-7 flex flex-col bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden">
            {/* Top Spec Bar */}
            <div className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5 lg:py-3 flex flex-wrap items-center justify-between gap-gutter-xs lg:gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-primary">{current.brand}</span>
                <span ref={skuRef} className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                  {current.sku}
                </span>
              </div>
              <span className="lg:hidden font-label text-label-sm bg-light-surface-container text-light-on-surface px-2 py-0.5 rounded-sm">
                {current.stockMobile}
              </span>
              <span className="hidden lg:inline font-label text-label-sm bg-light-surface-container text-light-on-surface px-2.5 py-1 rounded-sm">
                {current.stockDesktop}
              </span>
            </div>

            {/* Main Sneaker Image Stage */}
            <Link
              ref={stageFrameRef}
              to={productPath}
              aria-label={`مشاهده محصول ${current.title}`}
              className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low block"
            >
              <img
                ref={stageImgRef}
                src={current.img}
                alt={current.alt}
                className="hero-stage-img w-full h-full object-cover will-change-transform"
              />
            </Link>

            {/* Bottom Technical Spec & Instant Buy Bar */}
            <div
              ref={specFooterRef}
              className="bg-light-surface-container-lowest border-t border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col lg:grid lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-md lg:items-center"
            >
              <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
                <h2 className="font-title lg:font-headline text-title-lg lg:text-headline-sm text-light-on-surface">
                  <Link
                    to={productPath}
                    className="hover:text-light-primary transition-colors duration-state-change"
                  >
                    <bdi dir="ltr">{current.title}</bdi>
                  </Link>
                </h2>
                <p className="lg:hidden font-body text-body-sm text-light-secondary">
                  {current.materialMobile}
                </p>
                <p className="hidden lg:block font-body text-body-sm text-light-secondary">
                  {current.materialDesktop}
                </p>
              </div>
              <div className="lg:col-span-5 flex items-center justify-between lg:justify-end gap-gutter-sm lg:gap-gutter-md pt-gutter-xs lg:pt-0 border-t lg:border-t-0 border-light-outline-variant">
                <div className="flex flex-col items-start lg:items-end">
                  <span className="font-title text-title-md lg:text-title-lg text-light-on-surface tabular-nums">
                    {current.price}
                  </span>
                  <span className="hidden lg:inline font-label text-label-sm text-light-secondary">
                    ارسال رایگان و فوری
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: current.id,
                      title: current.title,
                      price: current.price,
                      priceNumeric: current.priceNumeric,
                      img: current.img,
                      size: current.sizes[2] || current.sizes[0],
                    })
                  }
                  className="kl-press inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 lg:py-2.5 rounded font-label text-label-md shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_shopping_cart
                  </span>
                  <span>خرید</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Interactive 3-Model Switcher */}
          <div className="hero-switcher lg:hidden bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface">تغییر مدل ویترین</span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                0{activeIdx + 1} — 0{heroModels.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-gutter-xs">
              {heroModels.map((model, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={isActive}
                    className={
                      isActive
                        ? 'kl-press flex flex-col items-start gap-1 p-2 rounded bg-light-surface-container-lowest border-2 border-light-primary text-right'
                        : 'kl-press flex flex-col items-start gap-1 p-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-right'
                    }
                  >
                    <img
                      src={model.img}
                      alt={model.thumbAlt}
                      className="w-full aspect-[4/3] rounded-sm object-cover bg-light-surface-container"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface">
                      {model.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
