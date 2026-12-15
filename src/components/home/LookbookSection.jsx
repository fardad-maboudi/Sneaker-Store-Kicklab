import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { LOOKBOOK_ITEMS } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { DESKTOP_QUERY, gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function LookbookSection() {
  const { addToCart } = useCart();
  const [featured, ...secondary] = LOOKBOOK_ITEMS;
  const sectionRef = useRef(null);
  const tagRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.lookbook-header', {
          opacity: 0,
          y: 16,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '05 // ON-FEET ARCHIVE', { duration: 0.48 }),
          },
        });

        gsap.from('.lookbook-card', {
          opacity: 0,
          y: 26,
          scale: 0.97,
          duration: 0.56,
          stagger: 0.09,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.lookbook-desktop-grid',
            start: 'top 85%',
            once: true,
          },
        });
      });

      mm.add(`(prefers-reduced-motion: no-preference) and ${DESKTOP_QUERY}`, () => {
        const cards = gsap.utils.toArray('.lookbook-desktop-grid .lookbook-card');
        if (cards[0]) {
          gsap.fromTo(
            cards[0],
            { y: 14 },
            {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: '.lookbook-desktop-grid',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            },
          );
        }
        if (cards[2]) {
          gsap.fromTo(
            cards[2],
            { y: -14 },
            {
              y: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: '.lookbook-desktop-grid',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            },
          );
        }
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.lookbook-header, .lookbook-card', { opacity: 1, y: 0, scale: 1 });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      className="py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <div className="lookbook-header flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              05 // ON-FEET ARCHIVE
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              <span className="lg:hidden">استایل خیابانی با کیک‌لب</span>
              <span className="hidden lg:inline">استایل خیابانی با کیکزلب</span>
            </h2>
          </div>
          <span className="hidden md:inline font-body text-body-md text-light-secondary">
            الهام از ست کردن کتونی‌های روزمره و رترو در استایل واقعی
          </span>
        </div>

        {/* Desktop 3-Column Equal Portrait Grid */}
        <div className="lookbook-desktop-grid hidden md:grid grid-cols-3 gap-gutter-lg items-stretch">
          {LOOKBOOK_ITEMS.map((item) => (
            <article
              key={item.id}
              className="lookbook-card group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change ease-state-change"
            >
              <div className="aspect-[3/4] w-full overflow-hidden">
                <img
                  src={item.img}
                  alt={item.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                />
              </div>
              <div className="p-gutter-md flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">
                    {item.title}
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    {item.subtitleDesktop}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: item.id,
                      title: item.title,
                      price: item.price,
                      priceNumeric: item.priceNumeric,
                      img: item.img,
                      size: '42',
                    })
                  }
                  className="kl-press font-label text-label-md text-light-primary hover:text-light-primary-container"
                >
                  <span>مشاهده مدل</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile Featured 4:3 + 2 Compact 3:4 Grid */}
        <div className="flex md:hidden flex-col gap-gutter-md">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <img src={featured.img} alt={featured.alt} className="w-full h-full object-cover" />
            </div>
            <div className="p-gutter-md flex items-center justify-between border-t border-light-outline-variant">
              <div>
                <span className="font-title text-title-md text-light-on-surface block">
                  {featured.title}
                </span>
                <span className="font-body text-body-sm text-light-secondary">
                  {featured.subtitleMobile}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    id: featured.id,
                    title: featured.title,
                    price: featured.price,
                    priceNumeric: featured.priceNumeric,
                    img: featured.img,
                    size: '42',
                  })
                }
                className="kl-press font-label text-label-md text-light-primary"
              >
                <span>مشاهده مدل</span>
              </button>
            </div>
          </article>

          <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
            {secondary.map((item) => (
              <article
                key={item.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col h-full"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img src={item.img} alt={item.alt} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 border-t border-light-outline-variant">
                  <span className="font-title text-title-md text-light-on-surface block">
                    {item.title}
                  </span>
                  <span className="font-body text-body-sm text-light-secondary">
                    {item.subtitleMobile}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
