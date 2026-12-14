import { CATEGORIES } from '@/data/kicklab';

export default function CategoriesIndex({ onSelectCategory }) {
  return (
    <section id="categories" className="pt-gutter-lg lg:pt-gutter-xl bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
        <div className="flex items-baseline lg:items-end justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-xs lg:gap-gutter-md">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">01 // INDEX</span>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              دسته‌بندی‌های تخصصی
            </h2>
          </div>
          <a
            href="#catalog-matrix"
            onClick={() => onSelectCategory?.('all')}
            className="font-label text-label-md lg:text-label-lg text-light-primary lg:text-light-on-surface lg:hover:text-light-primary flex items-center gap-1 lg:gap-gutter-xs"
          >
            <span className="lg:hidden">همه</span>
            <span className="hidden lg:inline">مشاهده همه</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </a>
        </div>

        {/* Desktop 4-Column Hairline Index */}
        <div className="hidden lg:grid grid-cols-4 divide-x divide-x-reverse divide-light-outline-variant border-t border-light-outline-variant">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.num}
              href="#catalog-matrix"
              onClick={() => onSelectCategory?.(cat.slug)}
              className="group py-gutter-lg px-gutter-lg flex flex-col justify-between gap-gutter-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-display-md text-light-primary">{cat.num}</span>
                <span
                  className="material-symbols-outlined text-light-on-surface group-hover:text-light-primary"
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
        <div className="grid lg:hidden grid-cols-2 border-t border-light-outline-variant">
          {CATEGORIES.map((cat, idx) => {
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
                className={`p-gutter-md ${borderClasses} flex flex-col justify-between gap-gutter-sm`}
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
