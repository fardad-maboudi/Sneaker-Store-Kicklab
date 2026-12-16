import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { DESKTOP_QUERY, gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

const BENTO_SIZES = ['41', '42', '43', '44'];

export default function DropBentoSection() {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('42');
  const sectionRef = useRef(null);
  const tagRef = useRef(null);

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
    { scope: sectionRef },
  );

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
              to="/product/aj1-bred-toe"
              className="relative aspect-[3/4] w-full overflow-hidden bg-light-surface-container-low block"
            >
              <img
                src={IMAGES.bentoJordanBredToe}
                alt="استایل خیابانی با کتونی Air Jordan 1 Low"
                className="bento-lead-img w-full h-[108%] -mt-[4%] object-cover will-change-transform"
              />
              <span className="absolute top-3 right-3 lg:top-4 lg:right-4 font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 lg:px-3 rounded-sm">
                انتخاب سردبیر
              </span>
            </Link>

            <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm lg:gap-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-xs lg:gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                    JORDAN BRAND • STREETWEAR
                  </span>
                  <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                    STREETWEAR ICON • JORDAN BRAND
                  </span>
                  <h3 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                    <Link
                      to="/product/aj1-bred-toe"
                      className="hover:text-light-primary transition-colors duration-state-change"
                    >
                      <bdi dir="ltr">Air Jordan 1 Low &apos;Bred Toe&apos;</bdi>
                    </Link>
                  </h3>
                </div>
                <span className="hidden lg:inline font-title text-title-lg text-light-on-surface tabular-nums shrink-0">
                  ۲۸,۹۹۰,۰۰۰ تومان
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md pt-gutter-xs lg:pt-gutter-sm border-t border-light-outline-variant">
                <span className="lg:hidden font-title text-title-md text-light-on-surface tabular-nums">
                  ۲۸,۹۹۰,۰۰۰ تومان
                </span>

                <div className="hidden lg:flex items-center gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-secondary ml-2">
                    سایز موجود:
                  </span>
                  {BENTO_SIZES.map((sz) => {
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
                      id: 'aj1-bred-toe',
                      title: "Air Jordan 1 Low 'Bred Toe'",
                      price: '۲۸,۹۹۰,۰۰۰ تومان',
                      priceNumeric: 28990000,
                      img: IMAGES.bentoJordanBredToe,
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
            <article className="bento-secondary kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
              <Link
                to="/product/nb-9060"
                className="sm:col-span-6 bg-light-surface-container-low aspect-[4/3] sm:aspect-auto overflow-hidden block"
              >
                <img
                  src={IMAGES.nb9060}
                  alt="New Balance 9060 Grey Matter"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                />
              </Link>
              <div className="sm:col-span-6 p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-sm lg:gap-gutter-md border-t sm:border-t-0 border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-primary">NEW BALANCE</span>
                    <span className="font-label text-label-sm bg-light-surface-container text-light-on-surface px-2 py-0.5 rounded-sm">
                      چانکی رترو
                    </span>
                  </div>
                  <h3 className="font-title lg:font-headline text-title-lg lg:text-headline-sm text-light-on-surface">
                    <Link
                      to="/product/nb-9060"
                      className="hover:text-light-primary transition-colors duration-state-change"
                    >
                      New Balance 9060 — Grey Matter
                    </Link>
                  </h3>
                  <p className="hidden sm:block font-body text-body-sm text-light-secondary">
                    جیر طبیعی و مش تنفس‌پذیر با کفی دوگانه ABZORB برای استفاده روزمره.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-gutter-xs lg:pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-label lg:font-title text-label-lg lg:text-title-md text-light-on-surface tabular-nums">
                    ۲۸,۹۹۰,۰۰۰ تومان
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: 'nb-9060',
                        title: 'New Balance 9060 — Grey Matter',
                        price: '۲۸,۹۹۰,۰۰۰ تومان',
                        priceNumeric: 28990000,
                        img: IMAGES.nb9060,
                        size: '42',
                      })
                    }
                    className="kl-press font-label text-label-md text-light-primary hover:text-light-primary-container"
                  >
                    <span>خرید سریع</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Bottom 2 Compact Studio Cards */}
            <div className="grid grid-cols-2 gap-gutter-sm sm:gap-gutter-lg flex-1 items-stretch">
              <article className="bento-secondary kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full">
                <Link
                  to="/product/adidas-samba"
                  className="bg-light-surface-container-low aspect-[4/3] overflow-hidden relative block"
                >
                  <img
                    src={IMAGES.sambaWhite}
                    alt="Adidas Samba OG"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                  <span className="absolute top-2 right-2 sm:top-3 sm:right-3 font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-1.5 sm:px-2 py-0.5 rounded-sm">
                    پرفروش
                  </span>
                </Link>
                <div className="p-3 sm:p-gutter-md flex flex-col flex-1 justify-between gap-gutter-xs sm:gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="sm:hidden font-mono text-mono-sm text-light-secondary">ADIDAS</span>
                    <span className="hidden sm:inline font-mono text-mono-sm text-light-secondary">
                      ADIDAS • EU 36–44
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      <Link
                        to="/product/adidas-samba"
                        className="hover:text-light-primary transition-colors duration-state-change"
                      >
                        Adidas Samba OG
                      </Link>
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-2 sm:pt-gutter-xs border-t border-light-outline-variant">
                    <span className="font-label text-label-md sm:text-label-lg text-light-on-surface tabular-nums">
                      ۱۹,۹۹۰,۰۰۰ تومان
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: 'adidas-samba',
                          title: 'Adidas Samba OG',
                          price: '۱۹,۹۹۰,۰۰۰ تومان',
                          priceNumeric: 19990000,
                          img: IMAGES.sambaWhite,
                          size: '41',
                        })
                      }
                      className="kl-press hidden sm:inline font-label text-label-md text-light-primary"
                    >
                      <span>افزودن</span>
                    </button>
                  </div>
                </div>
              </article>

              <article className="bento-secondary kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full">
                <Link
                  to="/product/asics-gel-nyc"
                  className="bg-light-surface-container-low aspect-[4/3] overflow-hidden relative block"
                >
                  <img
                    src={IMAGES.asicsGelNyc}
                    alt="Asics GEL-NYC"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                  <span className="absolute top-2 right-2 sm:top-3 sm:right-3 font-label text-label-sm bg-light-primary-container text-light-on-primary-container px-1.5 sm:px-2 py-0.5 rounded-sm">
                    رانینگ
                  </span>
                </Link>
                <div className="p-3 sm:p-gutter-md flex flex-col flex-1 justify-between gap-gutter-xs sm:gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="sm:hidden font-mono text-mono-sm text-light-secondary">ASICS</span>
                    <span className="hidden sm:inline font-mono text-mono-sm text-light-secondary">
                      ASICS • EU 39–45
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      <Link
                        to="/product/asics-gel-nyc"
                        className="hover:text-light-primary transition-colors duration-state-change"
                      >
                        <span className="sm:hidden">Asics GEL-NYC</span>
                        <span className="hidden sm:inline">Asics GEL-NYC Silver</span>
                      </Link>
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-2 sm:pt-gutter-xs border-t border-light-outline-variant">
                    <span className="font-label text-label-md sm:text-label-lg text-light-on-surface tabular-nums">
                      ۲۶,۵۹۰,۰۰۰ تومان
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: 'asics-gel-nyc',
                          title: 'Asics GEL-NYC Silver',
                          price: '۲۶,۵۹۰,۰۰۰ تومان',
                          priceNumeric: 26590000,
                          img: IMAGES.asicsGelNyc,
                          size: '42',
                        })
                      }
                      className="kl-press hidden sm:inline font-label text-label-md text-light-primary"
                    >
                      <span>افزودن</span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
