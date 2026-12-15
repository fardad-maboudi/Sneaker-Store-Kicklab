import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ANATOMY_TABS, IMAGES } from '@/data/kicklab';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

const RETICLE_COORDS = [
  { xPercent: -22, yPercent: -16, label: 'UPPER // 01' },
  { xPercent: 4, yPercent: 14, label: 'MIDSOLE // 02' },
  { xPercent: 22, yPercent: 24, label: 'OUTSOLE // 03' },
];

export default function AnatomySection() {
  const [activeTab, setActiveTab] = useState(0);
  const activeSpec = ANATOMY_TABS[activeTab] || ANATOMY_TABS[0];
  const sectionRef = useRef(null);
  const tagRef = useRef(null);
  const specBadgeRef = useRef(null);
  const reticleRef = useRef(null);
  const scanBeamRef = useRef(null);
  const hasSwitchedRef = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.anatomy-media', {
          opacity: 0,
          y: 22,
          scale: 0.98,
          duration: 0.58,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '02 // MATERIAL & CRAFT', { duration: 0.5 }),
          },
        });

        gsap.from('.anatomy-tab-btn', {
          opacity: 0,
          x: -18,
          duration: 0.48,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#anatomy-tabs',
            start: 'top 86%',
            once: true,
          },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.anatomy-media, .anatomy-tab-btn', { opacity: 1, x: 0, y: 0, scale: 1 });
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const coord = RETICLE_COORDS[activeTab] || RETICLE_COORDS[0];
      if (isReducedMotion()) {
        if (reticleRef.current) {
          gsap.set(reticleRef.current, { xPercent: coord.xPercent, yPercent: coord.yPercent });
        }
        return undefined;
      }

      if (reticleRef.current) {
        gsap.to(reticleRef.current, {
          xPercent: coord.xPercent,
          yPercent: coord.yPercent,
          duration: 0.48,
          ease: 'expo.out',
        });
      }

      if (!hasSwitchedRef.current) {
        hasSwitchedRef.current = true;
        return undefined;
      }

      if (scanBeamRef.current) {
        gsap.fromTo(
          scanBeamRef.current,
          { xPercent: -100, opacity: 0.9 },
          { xPercent: 180, opacity: 0, duration: 0.65, ease: 'power2.inOut' },
        );
      }

      if (specBadgeRef.current) {
        return scrambleMonoElement(specBadgeRef.current, activeSpec.specBadge, { duration: 0.42 });
      }
      return undefined;
    },
    { scope: sectionRef, dependencies: [activeTab] },
  );

  const reticleInfo = RETICLE_COORDS[activeTab] || RETICLE_COORDS[0];

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className="bg-light-surface-container-low py-gutter-xl lg:py-section border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          {/* Mobile Section Heading */}
          <div className="flex flex-col gap-gutter-xs lg:hidden">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              02 // MATERIAL &amp; CRAFT
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              کالبدشکافی کیفیت و متریال
            </h2>
          </div>

          {/* Macro Photography with Interactive Targeting Reticle (7 cols on desktop) */}
          <div className="anatomy-media lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={IMAGES.anatomyMacro}
                alt="نمای نزدیک متریال، دوخت و کفی کتونی اورجینال"
                className="w-full h-full object-cover"
              />
              {/* Optical Lab Scan Beam */}
              <div
                ref={scanBeamRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-light-primary/25 to-transparent opacity-0"
              />
              {/* Precision Inspection Reticle */}
              <div
                ref={reticleRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="relative flex items-center justify-center w-16 h-16 lg:w-20 lg:h-20 rounded-full border border-light-primary/80 bg-light-surface/15 backdrop-blur-[1px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-wider bg-light-inverse-surface text-light-inverse-on-surface px-1.5 py-0.5 rounded-sm">
                    {reticleInfo.label}
                  </span>
                </div>
              </div>
            </div>
            <div className="px-gutter-md lg:px-gutter-lg py-2.5 lg:py-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                LAB VERIFIED
              </span>
              <span
                ref={specBadgeRef}
                className="hidden lg:inline font-mono text-mono-sm text-light-secondary"
              >
                {activeSpec.specBadge}
              </span>

              <span className="lg:hidden font-label text-label-sm text-light-primary">
                بررسی دقیق پیش از ارسال
              </span>
              <span className="hidden lg:inline font-label text-label-md text-light-primary">
                بررسی دقیق متریال و دوخت پیش از ارسال
              </span>
            </div>
          </div>

          {/* Interactive Material Spec Tabs (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="hidden lg:flex flex-col gap-gutter-xs">
              <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
                02 // MATERIAL &amp; CRAFT
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                کالبدشکافی کیفیت و متریال
              </h2>
              <p className="font-body text-body-md text-light-secondary">
                هر کتونی در کیکزلب بر اساس کیفیت رویه، فناوری کفی میانی و اصالت دوخت انتخاب می‌شود.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm" id="anatomy-tabs">
              {ANATOMY_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isSelected}
                    className={
                      isSelected
                        ? 'anatomy-tab-btn kl-press text-right p-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-primary flex flex-col gap-gutter-xs'
                        : 'anatomy-tab-btn kl-press text-right p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface flex flex-col gap-gutter-xs'
                    }
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-title text-title-md text-light-on-surface">
                        {tab.title}
                      </span>
                      <span
                        className={
                          isSelected
                            ? 'material-symbols-outlined text-light-primary transition-transform duration-200 scale-110'
                            : 'material-symbols-outlined text-light-secondary transition-transform duration-200'
                        }
                        aria-hidden="true"
                      >
                        {tab.icon}
                      </span>
                    </div>
                    <p className="lg:hidden font-body text-body-sm text-light-secondary">
                      {tab.descriptionMobile}
                    </p>
                    <p className="hidden lg:block font-body text-body-sm text-light-secondary">
                      {tab.descriptionDesktop}
                    </p>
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
