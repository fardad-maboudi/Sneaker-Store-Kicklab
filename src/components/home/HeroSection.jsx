import { useState } from 'react';
import { HERO_MODELS } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';

export default function HeroSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { addToCart } = useCart();
  const current = HERO_MODELS[activeIdx] || HERO_MODELS[0];

  return (
    <section className="bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch">
          {/* Start Column: Editorial Typography & Desktop Switcher (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col items-start gap-gutter-sm lg:gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span dir="ltr" className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-sm">
                  SEASON 04 // 2026
                </span>
                <span className="font-label text-label-sm lg:text-label-md text-light-secondary">
                  اورجینال • بدون واسطه
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                کتونی، نقطه کانونی استایل خیابانی
              </h1>

              <p className="lg:hidden font-body text-body-md text-light-secondary text-pretty">
                گالری منتخب کمیاب‌ترین اسنیکرهای روزمره، رانینگ و بسکتبال با اصالت تضمین‌شده و ارسال فوری.
              </p>
              <p className="hidden lg:block font-body text-body-lg text-light-secondary max-w-prose text-pretty">
                اینجا فروشگاه عمومی لوازم ورزشی نیست؛ گالری منتخب کمیاب‌ترین اسنیکرهای روزمره، رانینگ و بسکتبال با اصالت تضمین‌شده است.
              </p>

              {/* Mobile Dual Buttons */}
              <div className="grid grid-cols-2 gap-gutter-sm w-full pt-gutter-xs lg:hidden">
                <a
                  href="#bento-drops"
                  className="inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-3 rounded font-label text-label-md"
                >
                  <span>دراپ‌های جدید</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </a>
                <a
                  href="#catalog-matrix"
                  className="inline-flex items-center justify-center bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-3 rounded font-label text-label-md"
                >
                  <span>فیلتر سایز</span>
                </a>
              </div>

              {/* Desktop CTA Row */}
              <div className="hidden lg:flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#bento-drops"
                  className="inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span>کشف دراپ‌های جدید</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </a>
                <a
                  href="#catalog-matrix"
                  className="inline-flex items-center justify-center gap-gutter-sm bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-secondary px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span>فیلتر بر اساس سایز</span>
                </a>
              </div>
            </div>

            {/* Desktop Interactive Hero Spotlight Switcher */}
            <div className="hidden lg:flex bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">
                  تغییر مدل در ویترین اصلی
                </span>
                <span className="font-mono text-mono-sm text-light-secondary">01 — 03</span>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {HERO_MODELS.map((model, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-pressed={isActive}
                      className={
                        isActive
                          ? 'flex items-center gap-gutter-xs p-2 rounded bg-light-surface-container-lowest border-2 border-light-primary text-right transition-colors duration-state-change ease-state-change'
                          : 'flex items-center gap-gutter-xs p-2 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-right transition-colors duration-state-change ease-state-change'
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
          <div className="lg:col-span-7 flex flex-col bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden">
            {/* Top Spec Bar */}
            <div className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5 lg:py-3 flex flex-wrap items-center justify-between gap-gutter-xs lg:gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-primary">{current.brand}</span>
                <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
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
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low">
              <img
                src={current.img}
                alt={current.alt}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Bottom Technical Spec & Instant Buy Bar */}
            <div className="bg-light-surface-container-lowest border-t border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col lg:grid lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-md lg:items-center">
              <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
                <h2 className="font-title lg:font-headline text-title-lg lg:text-headline-sm text-light-on-surface">
                  <bdi dir="ltr">{current.title}</bdi>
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
                  className="inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 lg:py-2.5 rounded font-label text-label-md shrink-0 transition-colors duration-state-change ease-state-change"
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
          <div className="lg:hidden bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface">تغییر مدل ویترین</span>
              <span className="font-mono text-mono-sm text-light-secondary">01 — 03</span>
            </div>
            <div className="grid grid-cols-3 gap-gutter-xs">
              {HERO_MODELS.map((model, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={isActive}
                    className={
                      isActive
                        ? 'flex flex-col items-start gap-1 p-2 rounded bg-light-surface-container-lowest border-2 border-light-primary text-right'
                        : 'flex flex-col items-start gap-1 p-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-right'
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
