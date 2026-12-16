import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useStoreData } from '@/hooks/useStoreData';
import { DESKTOP_QUERY, gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function LookbookSection() {
  const { lookbookItems } = useStoreData();
  const [featured, ...secondary] = lookbookItems;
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
          {lookbookItems.map((item) => (
            <article
              key={item.id}
              className="lookbook-card group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change ease-state-change"
            >
              <Link to={`/product/${item.productId}`} className="aspect-[3/4] w-full overflow-hidden block">
                <img
                  src={item.img}
                  alt={item.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                />
              </Link>
              <div className="p-gutter-md flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col">
                  <Link
                    to={`/product/${item.productId}`}
                    className="font-title text-title-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                  >
                    {item.title}
                  </Link>
                  <span className="font-body text-body-sm text-light-secondary">
                    {item.subtitleDesktop}
                  </span>
                </div>
                <Link
                  to={`/product/${item.productId}`}
                  className="kl-press font-label text-label-md text-light-primary hover:text-light-primary-container"
                >
                  <span>مشاهده مدل</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile Featured 4:3 + 2 Compact 3:4 Grid */}
        {featured ? (
        <div className="flex md:hidden flex-col gap-gutter-md">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <Link to={`/product/${featured.productId}`} className="aspect-[4/3] w-full overflow-hidden block">
              <img src={featured.img} alt={featured.alt} className="w-full h-full object-cover" />
            </Link>
            <div className="p-gutter-md flex items-center justify-between border-t border-light-outline-variant">
              <div>
                <Link
                  to={`/product/${featured.productId}`}
                  className="font-title text-title-md text-light-on-surface block hover:text-light-primary"
                >
                  {featured.title}
                </Link>
                <span className="font-body text-body-sm text-light-secondary">
                  {featured.subtitleMobile}
                </span>
              </div>
              <Link
                to={`/product/${featured.productId}`}
                className="kl-press font-label text-label-md text-light-primary"
              >
                <span>مشاهده مدل</span>
              </Link>
            </div>
          </article>

          <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
            {secondary.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.productId}`}
                className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change"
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
              </Link>
            ))}
          </div>
        </div>
        ) : null}
      </div>
    </section>
  );
}
