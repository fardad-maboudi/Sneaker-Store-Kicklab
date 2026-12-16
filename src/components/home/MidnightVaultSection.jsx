import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
// import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

function formatCountdown(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
}

export default function MidnightVaultSection() {
  const { addToCart } = useCart();
  const { vaultItems } = useStoreData();
  const featuredVault = useMemo(
    () =>
      vaultItems.find((v) => v.codeBadge?.includes('KL-V04')) ||
      vaultItems.find((v) => v.cat === 'performance') ||
      vaultItems[0] ||
      null,
    [vaultItems],
  );
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60 + 32);
  const sectionRef = useRef(null);
  const tagRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60 + 32));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '03 // THE MIDNIGHT VAULT', { duration: 0.5 }),
          },
        });

        tl.from('.vault-header', {
          opacity: 0,
          y: 16,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
          .from(
            '.vault-media',
            {
              opacity: 0,
              scale: 0.96,
              duration: 0.6,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
            '-=0.25',
          )
          .from(
            '.vault-img',
            {
              scale: 1.09,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            '<',
          )
          .from(
            '.vault-copy-item',
            {
              opacity: 0,
              y: 14,
              duration: 0.46,
              stagger: 0.075,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.55',
          );

        // Ambient rim glow paused offscreen & hidden tab (ui-ux-pro-max motion.csv #18)
        const glowEl = glowRef.current;
        if (!glowEl || !sectionRef.current) return undefined;

        let onscreen = false;
        const glowTween = gsap.to(glowEl, {
          scale: 1.07,
          opacity: 0.46,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        });

        const syncGlow = () => {
          if (isReducedMotion() || document.hidden || !onscreen) {
            glowTween.pause();
          } else {
            glowTween.resume();
          }
        };

        const observer = new IntersectionObserver(([entry]) => {
          onscreen = entry.isIntersecting;
          syncGlow();
        });
        observer.observe(sectionRef.current);
        document.addEventListener('visibilitychange', syncGlow);

        return () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', syncGlow);
          glowTween.kill();
        };
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.vault-header, .vault-media, .vault-copy-item', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: sectionRef },
  );

  const timerText = formatCountdown(secondsLeft);

  return (
    <section
      ref={sectionRef}
      id="vault"
      className="relative overflow-hidden bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xl lg:py-section"
    >
      {/* Subtle Ambient Obsidian-Crimson Rim Glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full bg-light-primary/25 blur-3xl opacity-25 will-change-transform"
      />

      <div className="relative max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Vault Header with Live Countdown */}
        <div className="vault-header flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm lg:gap-gutter-lg border-b border-dark-outline-variant pb-gutter-md lg:pb-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
              03 // THE MIDNIGHT VAULT
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-inverse-on-surface">
              کلکسیون کمیاب و بسکتبال
            </h2>
          </div>

          <div className="flex items-center justify-between md:justify-start gap-gutter-md bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md lg:px-gutter-lg py-2.5 lg:py-3 rounded-md">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="kl-beacon-ring absolute inline-flex h-full w-full rounded-full bg-light-primary" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-light-primary" />
              </span>
              <span className="md:hidden font-label text-label-sm text-dark-secondary">
                زمان تا دراپ بعدی:
              </span>
              <span className="hidden md:inline font-label text-label-md text-dark-secondary">
                زمان باقی‌مانده تا دراپ بعدی:
              </span>
            </div>
            <span
              id="vault-timer"
              dir="ltr"
              className="font-mono text-mono-md text-light-inverse-primary tabular-nums"
            >
              {timerText}
            </span>
          </div>
        </div>

        {/* Vault Hero Feature */}
        {featuredVault ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            <div className="lg:col-span-7">
              <Link
                to={`/product/${featuredVault.productId || featuredVault.id}`}
                aria-label={`مشاهده ${featuredVault.title}`}
                className="vault-media block aspect-video w-full rounded-md overflow-hidden border border-dark-outline-variant hover:border-light-primary transition-colors duration-state-change"
              >
                <img
                  src={featuredVault.img}
                  alt={featuredVault.alt || featuredVault.title}
                  className="vault-img w-full h-full object-cover will-change-transform"
                />
              </Link>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start gap-gutter-md lg:gap-gutter-lg">
              {featuredVault.stockBadge ? (
                <span className="vault-copy-item font-label text-label-sm bg-light-primary-container text-light-on-primary-container px-2.5 lg:px-3 py-1 rounded-sm">
                  {featuredVault.stockBadge}
                </span>
              ) : null}

              <h3 className="vault-copy-item font-headline text-headline-sm lg:text-headline-lg text-light-inverse-on-surface">
                <Link
                  to={`/product/${featuredVault.productId || featuredVault.id}`}
                  className="hover:text-light-inverse-primary transition-colors duration-state-change"
                >
                  {featuredVault.title}
                </Link>
              </h3>

              <p className="vault-copy-item font-body text-body-md lg:text-body-lg text-dark-secondary text-pretty">
                {featuredVault.descDesktop}
              </p>

              <div className="vault-copy-item w-full lg:w-auto flex flex-wrap items-center gap-gutter-sm lg:gap-gutter-md">
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: featuredVault.productId || featuredVault.id,
                      title: featuredVault.title,
                      price: featuredVault.price,
                      priceNumeric: featuredVault.priceNumeric,
                      img: featuredVault.img,
                      size: featuredVault.size || '42',
                    })
                  }
                  className="kl-press kl-arrow-nudge-trigger w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm bg-light-primary-container text-light-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg"
                >
                  <span>رزرو و خرید فوری</span>
                  <span className="material-symbols-outlined text-title-md kl-arrow-nudge-rtl" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
                <Link
                  to={`/product/${featuredVault.productId || featuredVault.id}`}
                  className="kl-press w-full lg:w-auto inline-flex items-center justify-center gap-gutter-xs border border-dark-outline-variant hover:border-light-inverse-primary text-light-inverse-on-surface px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>مشاهده محصول</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-56 rounded-md bg-dark-surface-container-low border border-dark-outline-variant animate-pulse" />
        )}
      </div>
    </section>
  );
}
