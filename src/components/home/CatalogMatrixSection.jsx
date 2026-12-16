import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import {
  SIZE_CHIPS,
} from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY, scrambleMonoElement, ScrollTrigger } from '@/lib/motion';

export default function CatalogMatrixSection({
  activeCategory,
  onCategoryChange,
  activeBrand,
  onBrandChange,
  activeSize,
  onSizeChange,
}) {
  const { addToCart } = useCart();
  const { catalogProducts, brands, categories } = useStoreData();
  const sectionRef = useRef(null);
  const tagRef = useRef(null);
  const gridRef = useRef(null);
  const hasFilteredRef = useRef(false);

  const categoryChips = useMemo(
    () => [
      { id: 'all', desktopLabel: 'همه مدل‌ها', mobileLabel: 'همه' },
      ...categories.map((c) => ({
        id: c.slug,
        desktopLabel: c.titleDesktop,
        mobileLabel: c.titleMobile,
      })),
    ],
    [categories],
  );

  const filteredProducts = useMemo(
    () =>
      catalogProducts.filter((product) => {
        const matchCat =
          activeCategory === 'all' || product.categories.includes(activeCategory);
        const matchBrand =
          activeBrand === 'all' || product.brand === activeBrand;
        const matchSize =
          activeSize === 'all' || product.sizes.includes(activeSize);
        return matchCat && matchBrand && matchSize;
      }),
    [catalogProducts, activeCategory, activeBrand, activeSize],
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.matrix-controls', {
          opacity: 0,
          y: 16,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '04 // SIZE & STYLE FINDER', { duration: 0.48 }),
          },
        });

        gsap.from('.matrix-card', {
          opacity: 0,
          y: 22,
          scale: 0.97,
          duration: 0.44,
          stagger: { each: 0.045, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 86%',
            once: true,
          },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.matrix-controls, .matrix-card', { opacity: 1, y: 0, scale: 1 });
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      if (!hasFilteredRef.current) {
        hasFilteredRef.current = true;
        return undefined;
      }
      const rafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      if (isReducedMotion() || !gridRef.current) {
        return () => window.cancelAnimationFrame(rafId);
      }

      const cards = gridRef.current.querySelectorAll('.matrix-card');
      if (cards.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 12, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.28,
            stagger: { each: 0.03, from: 'start' },
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      return () => window.cancelAnimationFrame(rafId);
    },
    { scope: sectionRef, dependencies: [activeCategory, activeBrand, activeSize] },
  );

  return (
    <section
      ref={sectionRef}
      id="catalog-matrix"
      className="py-gutter-xl lg:py-section border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <div className="matrix-controls flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md lg:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              04 // SIZE &amp; STYLE FINDER
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              فیلتر هوشمند سایز، برند و دسته‌بندی
            </h2>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-gutter-xs lg:gap-gutter-sm" id="category-chips">
            {categoryChips.map((chip) => {
              const isSelected = activeCategory === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onCategoryChange(chip.id)}
                  className={
                    isSelected
                      ? 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface font-label text-label-sm lg:text-label-md'
                      : 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface font-label text-label-sm lg:text-label-md'
                  }
                >
                  <span className="lg:hidden">{chip.mobileLabel}</span>
                  <span className="hidden lg:inline">{chip.desktopLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand & Size Filter Bars */}
        <div className="matrix-controls flex flex-col gap-gutter-sm">
          {/* Brand Bar */}
          <div
            className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 lg:p-gutter-md flex flex-wrap items-center gap-1.5 lg:gap-gutter-sm"
            id="brand-chips"
          >
            <span className="hidden lg:inline font-label text-label-md text-light-on-surface ml-2">
              برند:
            </span>
            <button
              type="button"
              aria-pressed={activeBrand === 'all'}
              onClick={() => onBrandChange('all')}
              className={
                activeBrand === 'all'
                  ? 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md h-9 lg:h-10 rounded bg-light-primary text-light-on-primary border border-light-primary font-label text-label-sm lg:text-label-md'
                  : 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md h-9 lg:h-10 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface font-label text-label-sm lg:text-label-md'
              }
            >
              <span>همه برندها</span>
            </button>
            {brands.map((brand) => {
              const isSelected = activeBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onBrandChange(brand)}
                  className={`kl-press inline-flex items-center justify-center h-9 lg:h-10 px-3 rounded font-mono text-mono-sm ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary border border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                  }`}
                >
                  <span>{brand}</span>
                </button>
              );
            })}
          </div>

          {/* Size Bar */}
          <div
            className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 lg:p-gutter-md flex flex-wrap items-center gap-1.5 lg:gap-gutter-sm"
            id="size-chips"
          >
            <span className="hidden lg:inline font-label text-label-md text-light-on-surface ml-2">
              سایز (EU):
            </span>

            <button
              type="button"
              aria-pressed={activeSize === 'all'}
              onClick={() => onSizeChange('all')}
              className={
                activeSize === 'all'
                  ? 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md h-9 lg:h-10 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface font-label text-label-sm lg:text-label-md'
                  : 'kl-press inline-flex items-center justify-center px-3 lg:px-gutter-md h-9 lg:h-10 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface font-label text-label-sm lg:text-label-md'
              }
            >
              <span>همه</span>
            </button>

            {SIZE_CHIPS.map((sz) => {
              const isSelected = activeSize === sz.id;
              const visClass = sz.mobileVisible ? 'inline-flex' : 'hidden sm:inline-flex';
              return (
                <button
                  key={sz.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSizeChange(sz.id)}
                  className={`kl-press ${visClass} items-center justify-center min-w-[40px] lg:min-w-[44px] h-9 lg:h-10 px-2 lg:px-2.5 rounded font-mono text-mono-sm lg:text-mono-md tabular-nums ${
                    isSelected
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                  }`}
                >
                  <span>{sz.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtered Product Grid: 2-Col on Mobile, 4-Col on Desktop */}
        {filteredProducts.length === 0 ? (
          <div className="kl-modal-enter bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
            <p className="font-title text-title-md text-light-on-surface">
              مدلی با این ترکیب دسته‌بندی، برند و سایز موجود نیست
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onBrandChange('all');
                onSizeChange('all');
              }}
              className="kl-press bg-light-primary text-light-on-primary px-gutter-md py-2 rounded font-label text-label-md"
            >
              نمایش همه مدل‌ها
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-lg items-stretch"
          >
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="matrix-card kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full"
              >
                <Link to={`/product/${product.id}`} className="bg-light-surface-container-low aspect-[4/3] overflow-hidden block">
                  <img
                    src={product.img}
                    alt={product.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                </Link>
                <div className="p-3 lg:p-gutter-md flex flex-col flex-1 justify-between gap-2 lg:gap-gutter-sm">
                  <div>
                    <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                      {product.brand}
                    </span>
                    <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                      {product.brandRange}
                    </span>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-title text-title-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change">
                        <bdi dir="ltr">{product.title}</bdi>
                      </h3>
                    </Link>
                  </div>

                  {/* Mobile Price Row + Tap Action */}
                  <div className="lg:hidden flex items-center justify-between pt-2 border-t border-light-outline-variant">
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
                          size: activeSize !== 'all' ? activeSize : product.sizes[0],
                        })
                      }
                      aria-label={`افزودن ${product.title} به سبد خرید`}
                      className="kl-press font-label text-label-sm text-light-primary"
                    >
                      خرید
                    </button>
                  </div>

                  {/* Desktop Price + Buy Row */}
                  <div className="hidden lg:flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant">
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
                          size: activeSize !== 'all' ? activeSize : product.sizes[0],
                        })
                      }
                      className="kl-press font-label text-label-md text-light-primary hover:text-light-primary-container"
                    >
                      <span>خرید</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
