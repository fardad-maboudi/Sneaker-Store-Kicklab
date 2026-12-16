import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
// import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { DESKTOP_QUERY, gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

const BENTO_SIZES = ['41', '42', '43', '44'];

export default function DropBentoSection() {
  const { addToCart } = useCart();
  const { drops, catalogProducts } = useStoreData();
  const [selectedSize, setSelectedSize] = useState('42');
  const sectionRef = useRef(null);
  const tagRef = useRef(null);

  const activeDrops = useMemo(
    () => drops.filter((d) => d.status !== 'upcoming'),
    [drops],
  );
  const leadDrop = activeDrops[0] || null;
  const wideDrop = activeDrops[1] || null;
  const compactDrops = activeDrops.slice(2, 4);
  const leadSizes = leadDrop?.sizes?.length ? leadDrop.sizes : BENTO_SIZES;

  const resolveProductLink = (item) => {
    if (item?.productLink) return item.productLink;
    if (item?.productId) return `/product/${item.productId}`;
    const byTitle = catalogProducts.find((p) => p.title === item?.title);
    return byTitle ? `/product/${byTitle.id}` : '/drops';
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.bento-header', {
          opacity: 0,
          y: 16,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '01 // THE DROP BENTO', { duration: 0.5 }),
          },
        });

        const bentoTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.bento-grid',
            start: 'top 84%',
            once: true,
          },
        });

        bentoTl
          .from('.bento-lead', {
            opacity: 0,
            y: 26,
            scale: 0.97,
            duration: 0.62,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          })
          .from(
            '.bento-lead-img',
            {
              scale: 1.08,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0,
          )
          .from(
            '.bento-secondary',
            {
              opacity: 0,
              y: 20,
              scale: 0.96,
              duration: 0.5,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.12,
          );
      });

      mm.add(`(prefers-reduced-motion: no-preference) and ${DESKTOP_QUERY}`, () => {
        gsap.fromTo(
          '.bento-lead-img',
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: '.bento-lead',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.bento-header, .bento-lead, .bento-secondary', { opacity: 1, y: 0, scale: 1 });
      });
    },
    { scope: sectionRef, dependencies: [activeDrops.length] },
  );

  if (!leadDrop) {
    return (
      <section
        ref={sectionRef}
        id="bento-drops"
        className="py-gutter-xl lg:py-section border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              01 // THE DROP BENTO
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              دراپ‌های کلکسیونی هفته
            </h2>
          </div>
          <div className="h-64 rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse" />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="bento-drops"
      className="py-gutter-xl lg:py-section border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <div className="bento-header flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              01 // THE DROP BENTO
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              دراپ‌های کلکسیونی هفته
            </h2>
          </div>
          <p className="hidden md:block font-body text-body-md text-light-secondary max-w-md">
            مدل‌های برگزیده این هفته با چیدمان ادیتوریال و انتخاب مستقیم سایز روی هر کارت.
          </p>
        </div>

        {/* Asymmetric 12-Column Bento */}
        <div className="bento-grid grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {/* Start Tall Editorial Lookbook Feature (6 cols) */}
          <article className="bento-lead kl-card-interactive lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col justify-between h-full">
            <Link
              to={resolveProductLink(leadDrop)}
              className="relative aspect-[3/4] w-full overflow-hidden bg-light-surface-container-low block"
            >
              <img
                src={leadDrop.img}
                alt={leadDrop.alt || leadDrop.title}
                className="bento-lead-img w-full h-[108%] -mt-[4%] object-cover will-change-transform"
              />
              {leadDrop.badgePrimary ? (
                <span className="absolute top-3 right-3 lg:top-4 lg:right-4 font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 lg:px-3 rounded-sm">
                  {leadDrop.badgePrimary}
                </span>
              ) : null}
            </Link>

            <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm lg:gap-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-xs lg:gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                    {(leadDrop.brandKey || 'DROP').toUpperCase()} • LIMITED
                  </span>
                  <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                    {(leadDrop.brandKey || 'DROP').toUpperCase()} • {leadDrop.stockLabel || 'LIMITED DROP'}
                  </span>
                  <h3 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                    <Link
                      to={resolveProductLink(leadDrop)}
                      className="hover:text-light-primary transition-colors duration-state-change"
                    >
                      <bdi dir="ltr">{leadDrop.title}</bdi>
                    </Link>
                  </h3>
                </div>
                <span className="hidden lg:inline font-title text-title-lg text-light-on-surface tabular-nums shrink-0">
                  {leadDrop.price}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md pt-gutter-xs lg:pt-gutter-sm border-t border-light-outline-variant">
                <span className="lg:hidden font-title text-title-md text-light-on-surface tabular-nums">
                  {leadDrop.price}
                </span>

                <div className="hidden lg:flex items-center gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-secondary ml-2">
                    سایز موجود:
                  </span>
                  {leadSizes.map((sz) => {
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        aria-pressed={active}
                        className={
                          active
                            ? 'kl-press px-2.5 py-1 rounded border border-light-on-surface bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm'
                            : 'kl-press px-2.5 py-1 rounded border border-light-outline-variant hover:border-light-on-surface font-mono text-mono-sm text-light-on-surface'
                        }
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: leadDrop.productId || leadDrop.id,
                      title: leadDrop.title,
                      price: leadDrop.price,
                      priceNumeric: leadDrop.priceNumeric,
                      img: leadDrop.img,
                      size: selectedSize,
                    })
                  }
                  className="kl-press inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 rounded font-label text-label-md"
                >
                  <span>افزودن به سبد</span>
                </button>
              </div>
            </div>
          </article>

          {/* End Stacked Bento Column (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md lg:gap-gutter-lg h-full">
            {/* Top Wide Horizontal Card */}
            {wideDrop ? (
              <article className="bento-secondary kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
                <Link
                  to={resolveProductLink(wideDrop)}
                  className="sm:col-span-6 bg-light-surface-container-low aspect-[4/3] sm:aspect-auto overflow-hidden block"
                >
                  <img
                    src={wideDrop.img}
                    alt={wideDrop.alt || wideDrop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                </Link>
                <div className="sm:col-span-6 p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-sm lg:gap-gutter-md border-t sm:border-t-0 border-light-outline-variant">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-primary">
                        {(wideDrop.brandKey || 'DROP').toUpperCase()}
                      </span>
                      {wideDrop.badgePrimary ? (
                        <span className="font-label text-label-sm bg-light-surface-container text-light-on-surface px-2 py-0.5 rounded-sm">
                          {wideDrop.badgePrimary}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="font-title lg:font-headline text-title-lg lg:text-headline-sm text-light-on-surface">
                      <Link
                        to={resolveProductLink(wideDrop)}
                        className="hover:text-light-primary transition-colors duration-state-change"
                      >
                        {wideDrop.title}
                      </Link>
                    </h3>
                    <p className="hidden sm:block font-body text-body-sm text-light-secondary">
                      {wideDrop.desc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-xs lg:pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-label lg:font-title text-label-lg lg:text-title-md text-light-on-surface tabular-nums">
                      {wideDrop.price}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: wideDrop.productId || wideDrop.id,
                          title: wideDrop.title,
                          price: wideDrop.price,
                          priceNumeric: wideDrop.priceNumeric,
                          img: wideDrop.img,
                          size: wideDrop.defaultSize || wideDrop.sizes?.[0] || '42',
                        })
                      }
                      className="kl-press font-label text-label-md text-light-primary hover:text-light-primary-container"
                    >
                      <span>خرید سریع</span>
                    </button>
                  </div>
                </div>
              </article>
            ) : null}

            {/* Bottom Compact Studio Cards */}
            {compactDrops.length > 0 ? (
              <div className="grid grid-cols-2 gap-gutter-sm sm:gap-gutter-lg flex-1 items-stretch">
                {compactDrops.map((item) => (
                  <article
                    key={item.id || item._id || item.title}
                    className="bento-secondary kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full"
                  >
                    <Link
                      to={resolveProductLink(item)}
                      className="bg-light-surface-container-low aspect-[4/3] overflow-hidden relative block"
                    >
                      <img
                        src={item.img}
                        alt={item.alt || item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                      {item.badgePrimary ? (
                        <span className="absolute top-2 right-2 sm:top-3 sm:right-3 font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-1.5 sm:px-2 py-0.5 rounded-sm">
                          {item.badgePrimary}
                        </span>
                      ) : null}
                    </Link>
                    <div className="p-3 sm:p-gutter-md flex flex-col flex-1 justify-between gap-gutter-xs sm:gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-mono text-mono-sm text-light-secondary truncate">
                          {item.stockLabel || (item.brandKey || 'DROP').toUpperCase()}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          <Link
                            to={resolveProductLink(item)}
                            className="hover:text-light-primary transition-colors duration-state-change"
                          >
                            {item.title}
                          </Link>
                        </h3>
                      </div>
                      <div className="flex items-center justify-between pt-2 sm:pt-gutter-xs border-t border-light-outline-variant">
                        <span className="font-label text-label-md sm:text-label-lg text-light-on-surface tabular-nums">
                          {item.price}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              id: item.productId || item.id,
                              title: item.title,
                              price: item.price,
                              priceNumeric: item.priceNumeric,
                              img: item.img,
                              size: item.defaultSize || item.sizes?.[0] || '42',
                            })
                          }
                          className="kl-press hidden sm:inline font-label text-label-md text-light-primary"
                        >
                          <span>افزودن</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
