import { useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
// import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY, scrambleMonoElement, ScrollTrigger } from '@/lib/motion';

function formatCountdown(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
}

const FILTER_OPTIONS = [
  { id: 'all', label: 'همه نسخه‌ها (۴)' },
  { id: 'collab', label: 'همکاری کلکسیونی' },
  { id: 'performance', label: 'پرفورمنس و بسکتبال' },
];

export default function RareCollections() {
  const { addToCart } = useCart();
  const { vaultItems, vaultMaterials, submitDropAlert } = useStoreData();
  const heroVaultItem = useMemo(
    () =>
      vaultItems.find((v) => v.codeBadge?.includes('KL-V04')) ||
      vaultItems.find((v) => v.cat === 'performance') ||
      vaultItems[0] ||
      null,
    [vaultItems],
  );
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60 + 32);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sourcingQuery, setSourcingQuery] = useState('');
  const [sourcingSubmitted, setSourcingSubmitted] = useState(false);

  const pageRef = useRef(null);
  const heroTagRef = useRef(null);
  const uvBeamRef = useRef(null);
  const ambientGlowRef = useRef(null);
  const heroSectionRef = useRef(null);
  const hasFilterChangedRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60 + 32));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.from('.rv-hero-header', {
          opacity: 0,
          y: 16,
          duration: 0.48,
          clearProps: 'transform,opacity',
        })
          .from(
            '.rv-hero-media',
            {
              opacity: 0,
              scale: 0.96,
              duration: 0.62,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '.rv-hero-img',
            {
              scale: 1.09,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0.08,
          )
          .from(
            '.rv-hero-copy',
            {
              opacity: 0,
              y: 14,
              duration: 0.45,
              stagger: 0.07,
              clearProps: 'transform,opacity',
            },
            0.14,
          );

        const stopTag = scrambleMonoElement(heroTagRef.current, 'THE MIDNIGHT VAULT // ARCHIVE 03', {
          duration: 0.55,
        });

        // UV 365nm sweep across Vault Materials section
        gsap.from('.rv-material-card', {
          opacity: 0,
          y: 22,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#vault-materials',
            start: 'top 84%',
            once: true,
            onEnter: () => {
              if (uvBeamRef.current) {
                gsap.fromTo(
                  uvBeamRef.current,
                  { xPercent: -100, opacity: 0.9 },
                  { xPercent: 220, opacity: 0, duration: 0.95, ease: 'power2.inOut' },
                );
              }
            },
          },
        });

        gsap.from('.rv-archive-card', {
          opacity: 0,
          y: 24,
          scale: 0.97,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#vault-archive',
            start: 'top 82%',
            once: true,
          },
        });

        // Ambient rim aura paused offscreen & hidden tab
        const glowEl = ambientGlowRef.current;
        const heroEl = heroSectionRef.current;
        let observer;
        let ambientTween;
        const syncAmbient = () => {
          if (!ambientTween) return;
          if (isReducedMotion() || document.hidden || !onscreen) {
            ambientTween.pause();
          } else {
            ambientTween.resume();
          }
        };
        let onscreen = false;

        if (glowEl && heroEl) {
          ambientTween = gsap.to(glowEl, {
            scale: 1.08,
            opacity: 0.48,
            duration: 3.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
          });
          observer = new IntersectionObserver(([entry]) => {
            onscreen = entry.isIntersecting;
            syncAmbient();
          });
          observer.observe(heroEl);
          document.addEventListener('visibilitychange', syncAmbient);
        }

        return () => {
          stopTag();
          observer?.disconnect();
          document.removeEventListener('visibilitychange', syncAmbient);
          ambientTween?.kill();
        };
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.rv-hero-header, .rv-hero-media, .rv-hero-copy, .rv-material-card, .rv-archive-card', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      if (!hasFilterChangedRef.current) {
        hasFilterChangedRef.current = true;
        return undefined;
      }
      const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      if (isReducedMotion()) return () => window.cancelAnimationFrame(rafId);
      const cards = pageRef.current?.querySelectorAll('.rv-archive-card');
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }
      return () => window.cancelAnimationFrame(rafId);
    },
    { scope: pageRef, dependencies: [activeFilter] },
  );

  const timerText = formatCountdown(secondsLeft);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return vaultItems;
    return vaultItems.filter((item) => item.cat === activeFilter);
  }, [activeFilter, vaultItems]);

  const handleSourcingSubmit = async (e) => {
    e.preventDefault();
    if (!sourcingQuery.trim()) return;
    await submitDropAlert({
      contact: 'vault-sourcing',
      subscriptionType: 'rare_sourcing',
      requestedModel: sourcingQuery.trim(),
    });
    setSourcingSubmitted(true);
    setSourcingQuery('');
    window.setTimeout(() => setSourcingSubmitted(false), 3500);
  };

  return (
    <div ref={pageRef} className="bg-dark-background text-dark-on-surface">
      {/* SECTION 1: THE MIDNIGHT VAULT HERO SPOTLIGHT */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden py-gutter-lg lg:py-section bg-dark-surface border-b border-dark-outline-variant"
      >
        <div
          ref={ambientGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/3 w-[440px] h-[440px] rounded-full bg-dark-primary-container/25 blur-3xl opacity-25 will-change-transform"
        />
        <div className="relative max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-xl">
          <div className="rv-hero-header flex flex-col md:flex-row md:items-end justify-between gap-gutter-xs lg:gap-gutter-md lg:pb-gutter-lg lg:border-b lg:border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span
                ref={heroTagRef}
                dir="ltr"
                className="hidden lg:inline font-mono text-mono-sm text-dark-primary"
              >
                THE MIDNIGHT VAULT // ARCHIVE 03
              </span>
              <span dir="ltr" className="lg:hidden font-mono text-mono-sm text-dark-primary">
                THE MIDNIGHT VAULT // 03
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-md text-dark-on-surface">
                کلکسیون کمیاب و بسکتبال
              </h1>
            </div>

            <div className="inline-flex items-center gap-2 lg:gap-gutter-sm self-start bg-dark-surface-container-low border border-dark-outline-variant px-3 lg:px-gutter-md py-1.5 lg:py-2.5 rounded">
              <span className="hidden lg:inline font-label text-label-sm text-dark-secondary">
                زمان باقی‌مانده تا دراپ بعدی:
              </span>
              <span className="lg:hidden font-label text-label-sm text-dark-secondary">
                تا دراپ بعدی:
              </span>
              <span
                dir="ltr"
                className="font-mono text-mono-sm lg:text-mono-md text-dark-primary tabular-nums"
              >
                {timerText}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
            {/* Desktop Copy */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-start gap-gutter-md">
              <span className="rv-hero-copy font-label text-label-sm bg-dark-primary-container text-dark-on-primary-container px-2.5 py-1 rounded-sm">
                تعداد محدود • فقط ۲ جفت
              </span>
              <h2 className="rv-hero-copy font-display text-display-md text-dark-on-surface text-balance">
                نسخه‌های پرفورمنس و سالن برای بازی بی‌نقص
              </h2>
              <p className="rv-hero-copy font-body text-body-lg text-dark-secondary text-pretty">
                طراحی‌شده برای شتاب ناگهانی، حمایت کامل از مچ پا و کنترل کامل در تغییر جهت‌های سریع زمین بسکتبال و کلکسیون‌های شخصی.
              </p>
              <div className="rv-hero-copy flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                {heroVaultItem ? (
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: heroVaultItem.productId || heroVaultItem.id,
                        title: heroVaultItem.title,
                        price: heroVaultItem.price,
                        priceNumeric: heroVaultItem.priceNumeric,
                        img: heroVaultItem.img,
                        size: heroVaultItem.size || '42',
                      })
                    }
                    className="kl-press kl-arrow-nudge-trigger inline-flex items-center justify-center gap-gutter-sm bg-dark-primary-container text-dark-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg"
                  >
                    <span>رزرو و خرید فوری</span>
                    <span className="material-symbols-outlined text-title-md kl-arrow-nudge-rtl" aria-hidden="true">
                      arrow_back
                    </span>
                  </button>
                ) : null}
                <a
                  href="#vault-archive"
                  className="font-label text-label-lg text-dark-on-surface hover:text-dark-primary inline-flex items-center gap-1"
                >
                  <span>مشاهده همه نسخه‌های کمیاب</span>
                </a>
              </div>
            </div>

            {/* Hero Image */}
            <div className="rv-hero-media lg:col-span-7 bg-dark-surface-container-lowest border border-dark-outline-variant rounded-md overflow-hidden aspect-[4/3] lg:aspect-[16/10] relative">
              {heroVaultItem?.img ? (
                <img
                  src={heroVaultItem.img}
                  alt={heroVaultItem.alt || 'کلکسیون کمیاب بسکتبال کیک‌لب'}
                  className="rv-hero-img w-full h-full object-cover will-change-transform"
                />
              ) : (
                <div className="w-full h-full bg-dark-surface-container-low animate-pulse" />
              )}
              <span className="lg:hidden absolute top-3 right-3 font-label text-label-sm bg-dark-primary-container text-dark-on-primary-container px-2 py-0.5 rounded-sm">
                {heroVaultItem?.stockBadge || 'فقط ۲ جفت'}
              </span>
              <div className="hidden lg:block absolute bottom-3 left-3 bg-dark-surface-container-low border border-dark-outline-variant px-3 py-1.5 rounded-sm">
                <span className="font-mono text-mono-sm text-dark-on-surface">
                  VAULT-ID: {heroVaultItem?.codeBadge || 'KL-V04 • DEADSTOCK'}
                </span>
              </div>
            </div>

            {/* Mobile Lead Copy */}
            <p className="lg:hidden font-body text-body-md text-dark-secondary text-pretty">
              نسخه‌های پرفورمنس و همکاری‌های کلکسیونی شماره‌دار با گواهی اصالت و وضعیت آکبند (Deadstock).
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: WHAT MAKES THESE RELEASES RARE & MATERIALS BREAKDOWN */}
      <section
        id="vault-materials"
        className="relative overflow-hidden py-gutter-xl lg:py-section bg-dark-surface-container-lowest border-b border-dark-outline-variant"
      >
        <div
          ref={uvBeamRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-dark-primary/15 to-transparent opacity-0"
        />
        <div className="relative max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-xl">
          {/* Desktop Header + Prose */}
          <div className="hidden lg:grid grid-cols-12 gap-gutter-xl items-start">
            <div className="col-span-5 flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dark-primary">
                01 // PROVENANCE &amp; CRAFTSMANSHIP
              </span>
              <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                چرا این نسخه‌ها کمیاب هستند؟
              </h2>
            </div>
            <div className="col-span-7 flex flex-col gap-gutter-md">
              <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                بخش Vault کیک‌لب تنها میزبان کتونی‌هایی است که در تیراژ محدود جهانی (Quickstrike)، همکاری‌های کلکسیونی طراحان یا نسخه‌های حرفه‌ای Player Exclusive تولید شده‌اند و در چرخه فروش عمومی مجدداً شارژ نمی‌شوند.
              </p>
              <p className="font-body text-body-md text-dark-secondary text-pretty">
                هر جفت پیش از ورود به آرشیو از نظر جنس رویه، تراکم دوخت زیر نور ماوراءبنفش (UV)، برچسب کد تولید کارخانه و وضعیت آکبند (Deadstock) توسط کارشناسان کیک‌لب تایید و پلمب می‌شود.
              </p>
            </div>
          </div>

          {/* Mobile Header + Prose */}
          <div className="flex lg:hidden flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-dark-primary">01 // RARE MATERIALS</span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              متریال خاص و اصالت کلکسیونی
            </h2>
            <p className="font-body text-body-sm text-dark-secondary text-pretty">
              آرشیو والْت شامل مدل‌های تیراژ محدود جهانی است که با جیر نوبوک سنگین، شاسی فیبرکربن و کپسول‌های Zoom Air تولید و با تست UV پلمب می‌شوند.
            </p>
          </div>

          {/* Desktop 3-Column Architectural Hairline Material Specs */}
          <div className="hidden md:grid grid-cols-3 divide-x divide-x-reverse divide-dark-outline-variant border-y border-dark-outline-variant">
            {vaultMaterials.map((mat) => (
              <div key={mat.code} className="rv-material-card py-gutter-lg px-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-dark-primary">{mat.code}</span>
                  <span className="material-symbols-outlined text-dark-primary" aria-hidden="true">
                    {mat.icon}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-dark-on-surface">{mat.title}</h3>
                <p className="font-body text-body-sm text-dark-secondary text-pretty">
                  {mat.descDesktop}
                </p>
              </div>
            ))}
          </div>

          {/* Mobile Divided Material List */}
          <div className="md:hidden divide-y divide-dark-outline-variant border-t border-b border-dark-outline-variant">
            {vaultMaterials.map((mat) => (
              <div key={mat.code} className="py-gutter-md flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-dark-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  {mat.icon}
                </span>
                <div>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    {mat.titleMobile || mat.title}
                  </h3>
                  <p className="font-body text-body-sm text-dark-secondary">{mat.descMobile}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: RARE COLLECTOR ITEMS LIST */}
      <section
        id="vault-archive"
        className="py-gutter-xl lg:py-section bg-dark-surface border-b border-dark-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dark-primary">02 // CURATED ARCHIVE</span>
              <h2 className="hidden lg:block font-headline text-headline-lg text-dark-on-surface">
                فهرست آیتم‌های کمیاب موجود
              </h2>
              <h2 className="lg:hidden font-headline text-headline-md text-dark-on-surface">
                آیتم‌های کمیاب موجود
              </h2>
            </div>

            {/* Interactive Rarity Filter Chips */}
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {FILTER_OPTIONS.map((opt) => {
                const isSelected = activeFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveFilter(opt.id)}
                    className={`px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-sm lg:text-label-md transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'bg-dark-primary-container text-dark-on-primary-container'
                        : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2x2 Dark Collector Cards Grid (1-col on mobile, 2-col on md+) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rv-archive-card kl-card-interactive group bg-dark-surface-container-low border border-dark-outline-variant hover:border-dark-primary rounded-md overflow-hidden flex flex-col h-full"
              >
                <div className="relative aspect-[16/10] bg-dark-surface-container-lowest overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                  <span className="hidden lg:inline-block absolute top-3 right-3 font-label text-label-sm bg-dark-primary-container text-dark-on-primary-container px-2.5 py-1 rounded-sm">
                    {item.stockBadge}
                  </span>
                  <span className="lg:hidden absolute top-2.5 right-2.5 font-label text-label-sm bg-dark-primary-container text-dark-on-primary-container px-2 py-0.5 rounded-sm">
                    {item.stockBadgeMobile}
                  </span>
                  <span className="hidden lg:inline-block absolute bottom-3 left-3 font-mono text-mono-sm bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface px-2.5 py-1 rounded-sm">
                    {item.codeBadge}
                  </span>
                </div>

                <div className="p-gutter-md lg:p-gutter-lg flex flex-col flex-1 justify-between gap-gutter-sm lg:gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="hidden lg:inline font-mono text-mono-sm text-dark-primary">
                      {item.metaDesktop}
                    </span>
                    <span className="lg:hidden font-mono text-mono-sm text-dark-primary">
                      {item.metaMobile}
                    </span>
                    <h3 className="font-title text-title-lg lg:font-headline lg:text-headline-sm text-dark-on-surface">
                      <bdi dir="ltr">{item.title}</bdi>
                    </h3>
                    <p className="hidden lg:block font-body text-body-sm text-dark-secondary text-pretty">
                      {item.descDesktop}
                    </p>
                    <p className="lg:hidden font-body text-body-sm text-dark-secondary">
                      {item.descMobile}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-gutter-sm lg:pt-gutter-md border-t border-dark-outline-variant">
                    <span className="font-title text-title-md lg:text-title-lg text-dark-on-surface tabular-nums">
                      {item.price}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: item.id,
                          title: item.title,
                          price: item.price,
                          priceNumeric: item.priceNumeric,
                          img: item.img,
                          size: item.size,
                        })
                      }
                      className="inline-flex items-center gap-gutter-xs bg-dark-primary-container text-dark-on-primary-container hover:bg-light-primary px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded font-label text-label-sm lg:text-label-md transition-colors duration-state-change ease-state-change"
                    >
                      <span className="hidden lg:inline">رزرو در سبد</span>
                      <span className="lg:hidden">رزرو</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: PRIVATE CONCIERGE SOURCING */}
      <section id="vault-sourcing" className="py-gutter-xl lg:py-section bg-dark-surface-container-lowest">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs lg:gap-gutter-sm">
            <span className="font-mono text-mono-sm text-dark-primary">03 // PRIVATE SOURCING</span>
            <h2 className="hidden lg:block font-headline text-headline-lg text-dark-on-surface text-balance">
              سایز یا نسخه خاصی مد نظرتان است؟
            </h2>
            <h2 className="lg:hidden font-headline text-headline-sm text-dark-on-surface">
              درخواست تامین مدل کمیاب
            </h2>
            <p className="hidden lg:block font-body text-body-md text-dark-secondary max-w-prose text-pretty">
              کد SKU یا نام مدل مورد نظر خود را ثبت کنید تا تیم تامین بین‌المللی کیک‌لب ظرف ۷ تا ۱۴ روز کاری آن را با تاییدیه اصالت برای شما تهیه کند.
            </p>
          </div>

          <form
            onSubmit={handleSourcingSubmit}
            className="lg:col-span-5 flex flex-col sm:flex-row gap-gutter-sm"
          >
            <input
              type="text"
              value={sourcingQuery}
              onChange={(e) => setSourcingQuery(e.target.value)}
              placeholder="نام مدل، کد SKU و سایز EU..."
              aria-label="نام مدل و سایز مورد نظر"
              className="flex-1 bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface placeholder:text-dark-secondary rounded px-gutter-md py-3 font-body text-body-md focus:outline-none focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-dark-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-dark-primary-container text-dark-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg shrink-0 transition-colors duration-state-change ease-state-change"
            >
              <span>{sourcingSubmitted ? 'درخواست ثبت شد' : 'ثبت درخواست تامین'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
