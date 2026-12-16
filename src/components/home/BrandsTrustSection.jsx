import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { TRUST_GUARANTEES } from '@/data/kicklab';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function BrandsTrustSection() {
  const { brands } = useStoreData();
  const sectionRef = useRef(null);
  const tagRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.brand-roster-word', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '05 // AUTHORIZED ROSTER & GUARANTEE', {
                duration: 0.5,
              }),
          },
        });

        gsap.from('.trust-item', {
          opacity: 0,
          y: 18,
          duration: 0.48,
          stagger: 0.075,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.trust-grid',
            start: 'top 88%',
            once: true,
          },
        });

        gsap.from('.trust-icon', {
          scale: 0.85,
          duration: 0.45,
          stagger: 0.075,
          ease: 'back.out(1.6)',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.trust-grid',
            start: 'top 88%',
            once: true,
          },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.brand-roster-word, .trust-item, .trust-icon', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="brands"
      className="py-gutter-xl lg:py-section bg-light-primary text-light-on-primary"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="lg:hidden font-mono text-mono-sm text-light-on-primary/80">
              05 // AUTHORIZED ROSTER
            </span>
            <span
              ref={tagRef}
              dir="ltr"
              className="hidden lg:inline font-mono text-mono-sm text-light-on-primary/80"
            >
              05 // AUTHORIZED ROSTER &amp; GUARANTEE
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-primary">
              برندهای منتخب و تضمین اصالت
            </h2>
          </div>
          <span className="hidden lg:inline font-mono text-mono-sm text-light-on-primary/90">
            100% AUTHENTICATED SUPPLY
          </span>
        </div>

        {/* Brands Roster: 3x2 on mobile, 6-col hairline on desktop */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-gutter-sm lg:gap-0 lg:divide-x lg:divide-x-reverse lg:divide-light-on-primary/20 border-y border-light-on-primary/20 py-gutter-md lg:py-gutter-lg text-center items-center">
          {brands.map((brand) => (
            <span
              key={brand}
              className="brand-roster-word font-mono text-mono-sm lg:text-title-md text-light-on-primary lg:py-2"
            >
              {brand}
            </span>
          ))}
        </div>

        {/* Guarantees: 3 stacked on mobile, 4-col grid on desktop */}
        <div className="trust-grid flex flex-col lg:grid lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg lg:pt-gutter-sm">
          {TRUST_GUARANTEES.map((item) => (
            <div
              key={item.title}
              className={`trust-item ${item.showOnMobile ? 'flex' : 'hidden lg:flex'} items-start gap-gutter-sm lg:gap-gutter-md`}
            >
              <span
                className="trust-icon material-symbols-outlined text-light-on-primary text-headline-sm lg:text-headline-md shrink-0"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-light-on-primary">
                  <span className="lg:hidden">{item.titleMobile || item.title}</span>
                  <span className="hidden lg:inline">{item.title}</span>
                </h3>
                <p className="lg:hidden font-body text-body-sm text-light-on-primary/90">
                  {item.descriptionMobile}
                </p>
                <p className="hidden lg:block font-body text-body-sm text-light-on-primary/90 text-balance">
                  {item.descriptionDesktop}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
