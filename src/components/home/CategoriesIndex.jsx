import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function CategoriesIndex({ onSelectCategory }) {
  const { categories } = useStoreData();
  const sectionRef = useRef(null);
  const indexTagRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.cat-header', {
          opacity: 0,
          y: 14,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true,
            onEnter: () => scrambleMonoElement(indexTagRef.current, '01 // INDEX', { duration: 0.45 }),
          },
        });

        gsap.from('.cat-desktop-item', {
          opacity: 0,
          y: 24,
          duration: 0.52,
          stagger: 0.075,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cat-desktop-grid',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('.cat-mobile-item', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cat-mobile-grid',
            start: 'top 88%',
            once: true,
          },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.cat-header, .cat-desktop-item, .cat-mobile-item', { opacity: 1, y: 0 });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="categories"
      className="pt-gutter-lg lg:pt-gutter-xl bg-light-surface border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
        <div className="cat-header flex items-baseline lg:items-end justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-xs lg:gap-gutter-md">
            <span ref={indexTagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              01 // INDEX
            </span>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              دسته‌بندی‌های تخصصی
            </h2>
          </div>
          <a
            href="#catalog-matrix"
            onClick={() => onSelectCategory?.('all')}
            className="kl-arrow-nudge-trigger font-label text-label-md lg:text-label-lg text-light-primary lg:text-light-on-surface lg:hover:text-light-primary flex items-center gap-1 lg:gap-gutter-xs"
          >
            <span className="lg:hidden">همه</span>
            <span className="hidden lg:inline">مشاهده همه</span>
            <span className="material-symbols-outlined text-title-md kl-arrow-nudge-rtl" aria-hidden="true">
              arrow_back
            </span>
          </a>
        </div>

        {/* Desktop 4-Column Hairline Index */}
        <div className="cat-desktop-grid hidden lg:grid grid-cols-4 divide-x divide-x-reverse divide-light-outline-variant border-t border-light-outline-variant">
          {categories.map((cat) => (
            <a
              key={cat.num}
              href="#catalog-matrix"
              onClick={() => onSelectCategory?.(cat.slug)}
              className="cat-desktop-item kl-arrow-nudge-trigger group py-gutter-lg px-gutter-lg flex flex-col justify-between gap-gutter-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-display-md text-light-primary transition-transform duration-200 group-hover:-translate-y-0.5">
                  {cat.num}
                </span>
                <span
                  className="material-symbols-outlined text-light-on-surface group-hover:text-light-primary kl-arrow-nudge-diag"
                  aria-hidden="true"
                >
                  north_west
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  {cat.monoDesktop}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {cat.titleDesktop}
                </h3>
                <p className="font-body text-body-sm text-light-secondary text-balance">
                  {cat.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Mobile 2x2 Architectural Hairline Grid */}
        <div className="cat-mobile-grid grid lg:hidden grid-cols-2 border-t border-light-outline-variant">
          {categories.map((cat, idx) => {
            const isTopRow = idx < 2;
            const isStartCol = idx % 2 === 0;
            const borderClasses = [
              isTopRow ? 'border-b' : '',
              isStartCol ? 'border-l' : '',
              'border-light-outline-variant',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <a
                key={cat.num}
                href="#catalog-matrix"
                onClick={() => onSelectCategory?.(cat.slug)}
                className={`cat-mobile-item kl-press p-gutter-md ${borderClasses} flex flex-col justify-between gap-gutter-sm`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-headline-md text-light-primary">{cat.num}</span>
                  <span
                    className="material-symbols-outlined text-light-on-surface text-title-md"
                    aria-hidden="true"
                  >
                    north_west
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {cat.titleMobile}
                  </h3>
                  <p className="font-mono text-mono-sm text-light-secondary">{cat.countMobile}</p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
