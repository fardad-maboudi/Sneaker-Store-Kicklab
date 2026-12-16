import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, isReducedMotion, REDUCED_MOTION_QUERY, scrambleMonoElement, ScrollTrigger } from '@/lib/motion';

const JOURNAL_CATEGORIES = [
  'همه مطالب',
  'اصالت‌سنجی',
  'استایل خیابانی',
  'راهنمای سایز',
  'متریال و نگهداری',
  'آرشیو و کلکسیون',
];

const LAB_PROTOCOLS = [
  {
    id: 'uv',
    num: '01',
    code: 'PROTOCOL // UV-365NM',
    title: 'تست نور ماوراءبنفش و کد زبانه',
    metricLabel: 'طول موج بازرسی',
    metricValue: '365 nm',
    doList: [
      'تطبیق ۹ کاراکتر کد SKU بین لیبل زبانه و بارکد جعبه اصلی',
      'بررسی یکنواختی درخشش نخ استروبل زیر کفی داخلی',
      'کنترل تیزی چاپ میکرو-فونت روی هولوگرام و برچسب سایز',
    ],
    dontList: [
      'چشم‌پوشی از خطوط برش خودکار ماژیکی کنار پنل‌های چرم',
      'اعتماد به لیبل‌های چاپی محو یا دارای چسب‌کاری نامتقارن',
    ],
    relatedSlug: 'authenticity-guide',
    ctaLabel: 'مطالعه کامل پرونده اصالت‌سنجی',
  },
  {
    id: 'nubuck',
    num: '02',
    code: 'PROTOCOL // NUBUCK-DRY',
    title: 'مراقبت خشک از جیر و نوبوک',
    metricLabel: 'رطوبت مجاز',
    metricValue: 'DRY / 0% SOAK',
    doList: [
      'برس‌کشی تک‌جهته با برس موی نرم اسب پیش از استفاده از پاک‌کن جیر',
      'استفاده از فوم شوینده خشک بدون خیس‌کردن الیاف میانی',
      'قراردادن قالب چوبی (Shoe Tree) برای حفظ فرم پنجه هنگام خشک‌شدن',
    ],
    dontList: [
      'شست‌وشوی ماشینی یا غوطه‌ورسازی کامل کتونی در آب گرم',
      'خشک‌کردن زیره EVA کنار بخاری یا زیر نور مستقیم آفتاب',
    ],
    relatedSlug: 'suede-and-leather-care',
    ctaLabel: 'مطالعه کامل پرونده نگهداری متریال',
  },
  {
    id: 'sizing',
    num: '03',
    code: 'PROTOCOL // LAST-CM',
    title: 'فرمول تبدیل قالب EU و CM',
    metricLabel: 'دقت اندازه‌گیری',
    metricValue: '± 2.5 MM',
    doList: [
      'اندازه‌گیری طول پا در پایان روز همراه با جوراب استاندارد ورزشی',
      'انتخاب بر اساس سانتی‌متر (CM) به‌جای اتکا به عدد EU ثابت بین برندها',
      'افزودن نیم سایز در مدل‌های باریک Terrace برای فرم پای پهن',
    ],
    dontList: [
      'انتخاب سایز یکسان بین مدل‌های باریک Samba و چانکی 9060 بدون چک قالب',
      'اندازه‌گیری روی کفش‌های غیرورزشی به عنوان مرجع کتونی',
    ],
    relatedSlug: 'eu-cm-sizing-guide',
    ctaLabel: 'مطالعه کامل راهنمای سایز',
  },
  {
    id: 'archive',
    num: '04',
    code: 'PROTOCOL // ARCHIVE-BRED',
    title: 'ارزش‌گذاری و آرشیو کلکسیونی',
    metricLabel: 'استاندارد نگهداری',
    metricValue: 'DEADSTOCK QC',
    doList: [
      'نگهداری جعبه اصلی با برچسب بارکد سالم و کاغذ روغنی کارخانه',
      'بررسی انعطاف کپسول Air و چسب زیره میانی در نسخه‌های تولید محدود',
      'مقایسه چرم تمام‌دانه نسخه‌های Reimagined با جیر کلاسیک',
    ],
    dontList: [
      'نگهداری طولانی‌مدت در کیسه‌های پلاستیکی بسته بدون تهویه',
      'تا زدن پشت پاشنه هنگام پوشیدن بدون پاشنه‌کش',
    ],
    relatedSlug: 'bred-legacy-1985-to-2026',
    ctaLabel: 'مطالعه کامل پرونده تاریخچه Bred',
  },
];

const WORKBENCH_SIZES = ['36', '38', '40', '41', '42', '43', '44', '45'];

const SILHOUETTE_FIT_GUIDE = [
  { model: 'Air Jordan 1 Low', note: 'قالب استاندارد (True to Size)' },
  { model: 'New Balance 9060', note: 'پنجه آزاد و راحت (True to Size)' },
  { model: 'Adidas Samba OG', note: 'قالب باریک — برای پای پهن +۰.۵ سایز' },
];

const ISSUE_FEATURED_PAIR_IDS = [
  'aj1-reversed-bred',
  'nb-9060',
  'adidas-samba',
  'asics-gel-nyc',
];

function formatShortTitle(title) {
  return title.split('—')[0].trim();
}

function ArticleReader({ article }) {
  const { addToCart } = useCart();
  const { catalogProducts, euCmMap, journalArticles } = useStoreData();
  const [selectedEu, setSelectedEu] = useState('42');
  const [scrollProgress, setScrollProgress] = useState(0);
  const readerRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.jr-reader-masthead', {
          opacity: 0,
          y: 18,
          duration: 0.55,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        });
        gsap.from('.jr-reader-plate-img', {
          scale: 1.07,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform',
        });
        gsap.from('.jr-reader-section', {
          opacity: 0,
          y: 18,
          duration: 0.48,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.jr-reader-article', start: 'top 84%', once: true },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.jr-reader-masthead, .jr-reader-section', { opacity: 1, y: 0 });
      });
    },
    { scope: readerRef, dependencies: [article.slug] },
  );

  useEffect(() => {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      setScrollProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [article.slug]);

  const currentIndex = journalArticles.findIndex((item) => item.slug === article.slug);
  const prevArticle = currentIndex > 0 ? journalArticles[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < journalArticles.length - 1
      ? journalArticles[currentIndex + 1]
      : null;

  const relatedProducts = useMemo(
    () =>
      (article.relatedProductIds || [])
        .map((id) => catalogProducts.find((p) => p.id === id))
        .filter(Boolean),
    [article.relatedProductIds, catalogProducts],
  );

  const sizeInfo = euCmMap[selectedEu] || euCmMap['42'];

  return (
    <div ref={readerRef}>
      {/* Sticky Issue Spine + Reading Progress Rule */}
      <div className="sticky top-16 lg:top-20 z-30 bg-light-inverse-surface text-light-inverse-on-surface border-b border-dark-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl h-11 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary shrink-0">
              ISSUE 04 // {article.num}
            </span>
            <span className="hidden md:inline text-dark-outline" aria-hidden="true">
              /
            </span>
            <span className="hidden md:inline font-label text-label-sm text-dark-secondary truncate">
              {article.title}
            </span>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <span dir="ltr" className="font-mono text-mono-sm text-dark-secondary tabular-nums">
              {scrollProgress}%
            </span>
            <Link
              to="/journal"
              className="font-label text-label-sm text-light-inverse-on-surface hover:text-light-inverse-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface inline-flex items-center gap-1 min-h-[36px] px-1 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
              <span>فهرست ژورنال</span>
            </Link>
          </div>
        </div>
        <div
          className="h-0.5 bg-dark-surface-container-low w-full"
          role="progressbar"
          aria-valuenow={scrollProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="پیشرفت مطالعه مقاله"
        >
          <div
            className="h-full bg-light-primary transition-[width] duration-state-change ease-state-change"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>

      {/* Full-Width Swiss Broadsheet Masthead */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-lg">
          <nav
            aria-label="مسیر صفحه"
            className="flex items-center flex-wrap gap-gutter-xs font-label text-label-md text-light-secondary"
          >
            <Link to="/" className="hover:text-light-on-surface transition-colors duration-state-change">
              خانه
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/journal"
              className="hover:text-light-on-surface transition-colors duration-state-change"
            >
              ژورنال کتونی
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">{article.category}</span>
          </nav>

          <div className="jr-reader-masthead grid grid-cols-1 lg:grid-cols-12 border border-light-outline-variant bg-light-surface-container-lowest">
            <div className="lg:col-span-2 p-gutter-md lg:p-gutter-lg border-b lg:border-b-0 lg:border-l border-light-outline-variant flex lg:flex-col items-center lg:items-start justify-between bg-light-surface-container-low">
              <span className="font-mono text-display-lg text-light-primary leading-none tabular-nums">
                {article.num}
              </span>
              <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                {article.categoryCode}
              </span>
            </div>

            <div className="lg:col-span-10 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-md-mobile lg:text-display-lg text-light-on-surface text-balance">
                {article.title}
              </h1>
              <p className="font-body text-body-lg text-light-secondary max-w-[65ch] text-pretty">
                {article.summaryDesktop}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-light-outline-variant pt-gutter-md gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    DEPARTMENT
                  </span>
                  <span className="font-label text-label-md text-light-on-surface">
                    {article.category}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    AUTHOR
                  </span>
                  <span className="font-label text-label-md text-light-on-surface">
                    {article.author}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    DURATION
                  </span>
                  <span className="font-label text-label-md text-light-on-surface">
                    {article.readTime}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    ARCHIVE DATE
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {article.date}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Widescreen Architectural Gallery Plate */}
          <figure className="border border-light-outline-variant bg-light-surface-container-lowest">
            <div className="aspect-[16/10] lg:aspect-[21/9] overflow-hidden bg-light-surface-container-low">
              <img
                src={article.coverImg}
                alt={article.title}
                className="jr-reader-plate-img w-full h-full object-cover will-change-transform"
              />
            </div>
            <figcaption className="px-gutter-md py-2.5 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                {article.figCaption || `FIG. ${article.num} // KICKLAB ARCHIVE`}
              </span>
              <span className="font-label text-label-sm text-light-primary">
                مستندات تصویری آزمایشگاه کیکزلب
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Editorial Body + Field Companion Rail */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl lg:py-section">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          <article className="jr-reader-article lg:col-span-8 bg-light-surface border border-light-outline-variant p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
            {article.sections.map((section, idx) => (
              <div key={section.heading} className="jr-reader-section flex flex-col gap-gutter-md max-w-[65ch]">
                <div className="flex flex-col gap-gutter-sm">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                    SECTION 0{idx + 1}
                  </span>
                  <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                    {section.heading}
                  </h2>
                  <p className="font-body text-body-lg text-light-secondary leading-[1.85] text-pretty">
                    {section.body}
                  </p>
                </div>

                {idx === 0 && article.pullQuote ? (
                  <blockquote className="my-gutter-xs p-gutter-md lg:p-gutter-lg bg-light-surface-container-low border-r-4 border-light-primary flex flex-col gap-gutter-xs">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                      EDITOR&apos;S NOTE // {article.num}
                    </span>
                    <p className="font-headline text-headline-sm text-light-on-surface text-pretty">
                      «{article.pullQuote}»
                    </p>
                  </blockquote>
                ) : null}
              </div>
            ))}

            {/* Issue-to-Issue Magazine Turn Footer */}
            <nav
              aria-label="ناوبری شماره مقالات"
              className="pt-gutter-lg border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              {prevArticle ? (
                <Link
                  to={`/journal/${prevArticle.slug}`}
                  className="p-gutter-md border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest flex flex-col gap-1 min-h-[44px] transition-colors duration-state-change ease-state-change"
                >
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    ← PREV ISSUE // {prevArticle.num}
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {prevArticle.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextArticle ? (
                <Link
                  to={`/journal/${nextArticle.slug}`}
                  className="p-gutter-md border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest flex flex-col gap-1 text-left min-h-[44px] transition-colors duration-state-change ease-state-change"
                >
                  <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                    NEXT ISSUE // {nextArticle.num} →
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {nextArticle.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          </article>

          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg lg:sticky lg:top-36">
            {article.takeaways?.length ? (
              <div className="bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                    LAB CHECKLIST // {article.num}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    نکات کلیدی این پرونده
                  </h3>
                </div>
                <ul className="flex flex-col gap-gutter-sm">
                  {article.takeaways.map((point) => (
                    <li key={point} className="flex items-start gap-gutter-sm">
                      <span
                        className="material-symbols-outlined text-light-primary text-title-md shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span className="font-body text-body-md text-light-on-surface text-pretty">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Interactive EU <-> CM Quick Converter */}
            <div className="bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs border-b border-dark-outline-variant pb-gutter-sm">
                <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                  SIZING CONVERTER // EU ↔ CM
                </span>
                <h3 className="font-title text-title-md text-light-inverse-on-surface">
                  تبدیل سریع سایز و موجودی تهران
                </h3>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {WORKBENCH_SIZES.map((sz) => {
                  const active = selectedEu === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedEu(sz)}
                      aria-pressed={active}
                      className={
                        active
                          ? 'min-h-[44px] rounded bg-light-primary text-light-on-primary font-mono text-mono-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                          : 'min-h-[44px] rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-secondary hover:text-light-inverse-on-surface font-mono text-mono-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                      }
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant">
                <span dir="ltr" className="font-mono text-mono-md text-light-inverse-primary tabular-nums">
                  EU {selectedEu} = {sizeInfo.cm} CM
                </span>
                <span className="font-label text-label-sm text-dark-secondary">
                  {sizeInfo.stock}
                </span>
              </div>
            </div>

            {relatedProducts.length > 0 ? (
              <div className="bg-light-surface border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                    MENTIONED PAIRS
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    مدل‌های اشاره‌شده در مقاله
                  </h3>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  {relatedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-2.5 border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between gap-gutter-sm"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className="flex items-center gap-gutter-sm min-w-0 flex-1 group"
                      >
                        <img
                          src={product.img}
                          alt={product.title}
                          loading="lazy"
                          className="w-16 h-12 object-cover bg-light-surface-container-low shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary truncate transition-colors duration-state-change">
                            <bdi dir="ltr">{formatShortTitle(product.title)}</bdi>
                          </h4>
                          <span className="font-label text-label-sm text-light-primary tabular-nums">
                            {product.price}
                          </span>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            id: product.id,
                            title: product.title,
                            price: product.price,
                            priceNumeric: product.priceNumeric,
                            img: product.img,
                            size: product.sizes[0],
                          })
                        }
                        aria-label={`افزودن ${product.title} به سبد خرید`}
                        className="shrink-0 min-h-[44px] px-3 rounded border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-low text-light-on-surface font-label text-label-sm cursor-pointer transition-colors duration-state-change"
                      >
                        خرید سریع
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    </div>
  );
}

export default function Journal() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { catalogProducts, euCmMap, journalArticles } = useStoreData();
  const [activeCategory, setActiveCategory] = useState('همه مطالب');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSlug, setExpandedSlug] = useState(null);
  const [workbenchEu, setWorkbenchEu] = useState('42');
  const [activeProtocolId, setActiveProtocolId] = useState('uv');
  const pageRef = useRef(null);
  const mastheadTagRef = useRef(null);
  const protocolPanelRef = useRef(null);
  const converterRef = useRef(null);
  const hasFilterUpdatedRef = useRef(false);
  const hasProtocolSwitchedRef = useRef(false);
  const hasEuSwitchedRef = useRef(false);

  const activeArticle = useMemo(
    () => (slug ? journalArticles.find((item) => item.slug === slug) : null),
    [journalArticles, slug],
  );

  const featuredArticle = useMemo(
    () => journalArticles.find((item) => item.featured) || journalArticles[0] || null,
    [journalArticles],
  );

  const categoryCounts = useMemo(() => {
    const counts = { 'همه مطالب': journalArticles.length };
    for (const item of journalArticles) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [journalArticles]);

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const isDefault = activeCategory === 'همه مطالب' && !q;
    return journalArticles.filter((item) => {
      if (isDefault && featuredArticle && item.slug === featuredArticle.slug) return false;
      const matchCategory = activeCategory === 'همه مطالب' || item.category === activeCategory;
      const hay = `${item.title} ${item.summaryDesktop} ${item.category} ${item.categoryCode}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery, featuredArticle, journalArticles]);

  const leadSpread = useMemo(() => filteredArchive.slice(0, 2), [filteredArchive]);
  const ledgerSpread = useMemo(() => filteredArchive.slice(2), [filteredArchive]);

  const activeProtocol = useMemo(
    () => LAB_PROTOCOLS.find((p) => p.id === activeProtocolId) || LAB_PROTOCOLS[0],
    [activeProtocolId],
  );

  const workbenchSizeInfo = euCmMap[workbenchEu] || euCmMap['42'];

  const featuredPairs = useMemo(
    () =>
      ISSUE_FEATURED_PAIR_IDS.map((id) => catalogProducts.find((p) => p.id === id)).filter(
        Boolean,
      ),
    [catalogProducts],
  );

  useGSAP(
    () => {
      if (activeArticle) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.jr-masthead-box', {
          opacity: 0,
          y: 20,
          duration: 0.56,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        });

        const stopTag = scrambleMonoElement(
          mastheadTagRef.current,
          '00 // CURATED STREETWEAR & LAB DISPATCHES',
          { duration: 0.55 },
        );

        gsap.from('.jr-cover-card', {
          opacity: 0,
          y: 22,
          scale: 0.98,
          duration: 0.58,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.jr-cover-band', start: 'top 84%', once: true },
        });

        gsap.from('.jr-archive-card', {
          opacity: 0,
          y: 20,
          duration: 0.46,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#editorial-archive', start: 'top 84%', once: true },
        });

        gsap.from('.jr-featured-pair', {
          opacity: 0,
          y: 18,
          scale: 0.97,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.jr-featured-grid', start: 'top 86%', once: true },
        });

        return () => stopTag();
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.jr-masthead-box, .jr-cover-card, .jr-archive-card, .jr-featured-pair', {
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });

      return undefined;
    },
    { scope: pageRef, dependencies: [Boolean(activeArticle)] },
  );

  useGSAP(
    () => {
      if (activeArticle) return undefined;
      if (!hasFilterUpdatedRef.current) {
        hasFilterUpdatedRef.current = true;
        return undefined;
      }
      const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      if (isReducedMotion()) return () => window.cancelAnimationFrame(rafId);
      const cards = pageRef.current?.querySelectorAll('.jr-archive-card');
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }
      return () => window.cancelAnimationFrame(rafId);
    },
    { scope: pageRef, dependencies: [activeCategory, searchQuery] },
  );

  useGSAP(
    () => {
      if (activeArticle) return;
      if (!hasProtocolSwitchedRef.current) {
        hasProtocolSwitchedRef.current = true;
        return;
      }
      if (isReducedMotion() || !protocolPanelRef.current) return;
      gsap.fromTo(
        protocolPanelRef.current,
        { opacity: 0.4, y: 8 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' },
      );
    },
    { scope: pageRef, dependencies: [activeProtocolId] },
  );

  useGSAP(
    () => {
      if (activeArticle) return;
      if (!hasEuSwitchedRef.current) {
        hasEuSwitchedRef.current = true;
        return;
      }
      if (isReducedMotion() || !converterRef.current) return;
      gsap.fromTo(
        converterRef.current,
        { scale: 0.98, opacity: 0.65 },
        { scale: 1, opacity: 1, duration: 0.24, ease: 'back.out(1.6)', clearProps: 'transform,opacity' },
      );
    },
    { scope: pageRef, dependencies: [workbenchEu] },
  );

  if (activeArticle) {
    return <ArticleReader article={activeArticle} />;
  }

  return (
    <div ref={pageRef}>
      {/* BAND 1: SWISS EDITORIAL MASTHEAD (Visible Architectural Grid) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-2.5 flex items-center justify-between gap-gutter-md">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              KICKLAB JOURNAL // ISSUE № 04
            </span>
            <div className="flex items-center gap-gutter-md">
              <span dir="ltr" className="hidden sm:inline font-mono text-mono-sm text-light-secondary">
                TEHRAN SNEAKER LAB
              </span>
              <span className="hidden sm:inline text-light-outline-variant" aria-hidden="true">
                /
              </span>
              <span dir="ltr" className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                WINTER 2026 ARCHIVE
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-lg">
          <nav
            aria-label="مسیر صفحه"
            className="flex items-center gap-gutter-xs font-label text-label-md text-light-secondary"
          >
            <Link to="/" className="hover:text-light-on-surface transition-colors duration-state-change">
              خانه
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">ژورنال تخصصی کتونی</span>
          </nav>

          {/* Exaggerated Minimalism + Swiss 12-Col Visible Ruled Grid */}
          <div className="jr-masthead-box grid grid-cols-1 lg:grid-cols-12 border border-light-outline-variant bg-light-surface-container-lowest">
            <div className="lg:col-span-8 p-gutter-md lg:p-gutter-xl border-b lg:border-b-0 lg:border-l border-light-outline-variant flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span ref={mastheadTagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
                  00 // CURATED STREETWEAR &amp; LAB DISPATCHES
                </span>
                <h1 className="font-display text-[36px] leading-[1.15] sm:text-[48px] lg:text-[64px] font-black tracking-tight text-light-on-surface text-balance">
                  ژورنال تخصصی و آزمایشگاه کتونی کیکزلب
                </h1>
              </div>
              <p className="font-body text-body-lg text-light-secondary max-w-[60ch] text-pretty">
                پرونده‌های میدانی درباره تشخیص اصالت، مهندسی قالب و سایزبندی، نگهداری جیر نوبوک و فرهنگ استریت‌ویر — مستندسازی‌شده در انبار تخصصی تهران.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col divide-y divide-light-outline-variant bg-light-surface-container-low">
              <div className="p-gutter-md lg:p-gutter-lg flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    ISSUE INDEX
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    شماره چهارم • زمستان ۱۴۰۵
                  </span>
                </div>
                <span className="font-mono text-display-md text-light-primary leading-none tabular-nums">
                  04
                </span>
              </div>

              <div className="p-gutter-md lg:p-gutter-lg grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    DISPATCHES
                  </span>
                  <span className="font-mono text-headline-sm text-light-on-surface tabular-nums">
                    0{journalArticles.length} پرونده
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    LAB PROTOCOL
                  </span>
                  <span className="font-mono text-headline-sm text-light-primary">
                    UV + CM
                  </span>
                </div>
              </div>

              <div className="p-gutter-md lg:p-gutter-lg flex items-center justify-between gap-gutter-sm">
                <a
                  href="#editorial-archive"
                  className="w-full min-h-[44px] bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary px-gutter-md py-2.5 rounded font-label text-label-md flex items-center justify-between transition-colors duration-state-change ease-state-change"
                >
                  <span>مشاهده فهرست کامل پرونده‌ها</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    south
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: THE COVER STORY BROADSHEET (01 // COVER DISPATCH) */}
      {featuredArticle ? (
        <section className="jr-cover-band bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl lg:py-section">
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                01 // COVER STORY — {featuredArticle.categoryCode}
              </span>
              <span className="font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm">
                گزارش اصلی شماره ۰۴
              </span>
            </div>

            <div className="jr-cover-card grid grid-cols-1 lg:grid-cols-12 border border-light-outline-variant bg-light-surface-container-lowest">
              {/* Editorial Copy + Lab Audit Spec Table */}
              <div className="lg:col-span-5 p-gutter-md lg:p-gutter-xl border-b lg:border-b-0 lg:border-l border-light-outline-variant flex flex-col justify-between gap-gutter-lg">
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-baseline gap-gutter-md">
                    <span className="font-mono text-[48px] leading-none font-semibold text-light-primary tabular-nums">
                      {featuredArticle.num}
                    </span>
                    <span className="font-label text-label-md text-light-secondary">
                      {featuredArticle.readTime} • {featuredArticle.author}
                    </span>
                  </div>

                  <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
                    {featuredArticle.title}
                  </h2>

                  <p className="font-body text-body-lg text-light-secondary text-pretty">
                    {featuredArticle.summaryDesktop}
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-md">
                  <div className="border border-light-outline-variant bg-light-surface-container-low divide-y divide-light-outline-variant">
                    {(featuredArticle.takeaways || []).slice(0, 3).map((point, idx) => (
                      <div key={point} className="px-3 py-2.5 flex items-start gap-gutter-sm">
                        <span dir="ltr" className="font-mono text-mono-sm text-light-primary shrink-0 pt-0.5">
                          QC.0{idx + 1}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface">{point}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <Link
                      to={`/journal/${featuredArticle.slug}`}
                      className="min-h-[44px] bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2.5 rounded font-label text-label-lg inline-flex items-center gap-gutter-xs transition-colors duration-state-change ease-state-change"
                    >
                      <span>مطالعه پرونده شماره {featuredArticle.num}</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_back
                      </span>
                    </Link>
                    <Link
                      to="/material"
                      className="min-h-[44px] px-gutter-md py-2.5 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-md text-light-on-surface inline-flex items-center transition-colors duration-state-change"
                    >
                      آزمایشگاه متریال
                    </Link>
                  </div>
                </div>
              </div>

              {/* Sharp 0px Gallery Photography Plate */}
              <div className="lg:col-span-7 flex flex-col">
                <Link
                  to={`/journal/${featuredArticle.slug}`}
                  className="group flex-1 flex flex-col overflow-hidden"
                >
                  <div className="aspect-[16/10] lg:flex-1 overflow-hidden bg-light-surface-container">
                    <img
                      src={featuredArticle.coverImg}
                      alt={featuredArticle.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                    />
                  </div>
                  <div className="px-gutter-md py-3 border-t border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between gap-gutter-sm">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-secondary truncate">
                      {featuredArticle.figCaption}
                    </span>
                    <span className="font-label text-label-sm text-light-primary shrink-0 inline-flex items-center gap-1">
                      <span>باز کردن گزارش</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_back
                      </span>
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* BAND 3: ASYMMETRIC SWISS EDITORIAL ARCHIVE (No uniform 3-card grid) */}
      <section
        id="editorial-archive"
        className="bg-light-surface border-b border-light-outline-variant py-gutter-xl lg:py-section"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                02 // EDITORIAL ARCHIVE SPREAD
              </span>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
                آرشیو مقالات و تحلیل‌های تخصصی
              </h2>
            </div>

            <div className="lg:w-80">
              <label htmlFor="journal-search" className="sr-only">
                جستجو در مقالات مجله
              </label>
              <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-on-surface rounded px-3 min-h-[44px]">
                <span className="material-symbols-outlined text-light-secondary text-title-md" aria-hidden="true">
                  search
                </span>
                <input
                  id="journal-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو بر اساس موضوع، مدل یا متریال..."
                  className="w-full bg-transparent border-0 text-light-on-surface placeholder:text-light-secondary text-base lg:text-body-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Reflow-Safe Architectural Filter Chips */}
          <div
            role="group"
            aria-label="فیلتر دسته‌بندی مقالات"
            className="flex flex-wrap items-center gap-gutter-sm pb-gutter-md border-b border-light-outline-variant"
          >
            {JOURNAL_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              const count = categoryCounts[category] || 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isSelected}
                  className={
                    isSelected
                      ? 'min-h-[44px] px-gutter-md py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface font-label text-label-md inline-flex items-center gap-2 cursor-pointer transition-colors duration-state-change ease-state-change'
                      : 'min-h-[44px] px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-on-surface font-label text-label-md inline-flex items-center gap-2 cursor-pointer transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span>{category}</span>
                  <span
                    className={
                      isSelected
                        ? 'font-mono text-mono-sm text-light-inverse-primary tabular-nums'
                        : 'font-mono text-mono-sm text-light-secondary tabular-nums'
                    }
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {filteredArchive.length === 0 ? (
            <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
                article
              </span>
              <p className="font-title text-title-lg text-light-on-surface">
                پرونده‌ای با این عبارت یا دسته‌بندی یافت نشد
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('همه مطالب');
                  setSearchQuery('');
                }}
                className="min-h-[44px] bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-2.5 rounded font-label text-label-md cursor-pointer"
              >
                نمایش همه پرونده‌ها
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-lg">
              {/* Row A: Asymmetric 7/5 Swiss Spread */}
              <div className="grid grid-cols-1 lg:grid-cols-12 border border-light-outline-variant bg-light-surface-container-lowest">
                {leadSpread.map((article, idx) => {
                  const isWide = idx === 0 && leadSpread.length > 1;
                  const isExpanded = expandedSlug === article.slug;
                  const colSpanClass = isWide
                    ? 'lg:col-span-7 border-b lg:border-b-0 lg:border-l border-light-outline-variant'
                    : leadSpread.length === 1
                      ? 'lg:col-span-12'
                      : 'lg:col-span-5';

                  return (
                    <article
                      key={article.slug}
                      className={`jr-archive-card ${colSpanClass} flex flex-col justify-between`}
                    >
                      <div>
                        <Link
                          to={`/journal/${article.slug}`}
                          className="group block border-b border-light-outline-variant overflow-hidden bg-light-surface-container-low"
                        >
                          <div className={isWide ? 'aspect-[16/9] overflow-hidden' : 'aspect-[4/3] overflow-hidden'}>
                            <img
                              src={article.coverImg}
                              alt={article.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                            />
                          </div>
                        </Link>

                        <div className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-sm">
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                              {article.num} // {article.categoryCode}
                            </span>
                            <span className="font-label text-label-sm bg-light-surface-container text-light-on-surface px-2.5 py-0.5 rounded-sm">
                              {article.category}
                            </span>
                          </div>

                          <h3 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                            <Link
                              to={`/journal/${article.slug}`}
                              className="hover:text-light-primary transition-colors duration-state-change"
                            >
                              {article.title}
                            </Link>
                          </h3>

                          <p className="font-body text-body-md text-light-secondary text-pretty">
                            {article.summaryDesktop}
                          </p>

                          {article.pullQuote ? (
                            <p className="mt-1 pr-3 border-r-2 border-light-primary font-body text-body-sm text-light-on-surface text-pretty">
                              «{article.pullQuote}»
                            </p>
                          ) : null}

                          {isExpanded ? (
                            <div className="mt-gutter-sm p-3 bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                                QUICK SPEC // {article.num}
                              </span>
                              <ul className="flex flex-col gap-1.5">
                                {article.takeaways.map((point) => (
                                  <li
                                    key={point}
                                    className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                                  >
                                    <span className="text-light-primary font-mono shrink-0">+</span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="px-gutter-md lg:px-gutter-xl py-3 border-t border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setExpandedSlug(isExpanded ? null : article.slug)}
                          aria-expanded={isExpanded}
                          className="min-h-[44px] px-3 rounded border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface inline-flex items-center gap-1 cursor-pointer transition-colors duration-state-change"
                        >
                          <span>{isExpanded ? 'بستن چک‌لیست' : 'چک‌لیست سریع'}</span>
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {isExpanded ? 'expand_less' : 'expand_more'}
                          </span>
                        </button>

                        <Link
                          to={`/journal/${article.slug}`}
                          className="min-h-[44px] px-gutter-md rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-md inline-flex items-center gap-1 transition-colors duration-state-change"
                        >
                          <span>مطالعه کامل</span>
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            arrow_back
                          </span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Row B: Ruled Editorial Columns (3-Col Swiss Ledger) */}
              {ledgerSpread.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 border border-light-outline-variant bg-light-surface-container-lowest divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-light-outline-variant">
                  {ledgerSpread.map((article) => {
                    const isExpanded = expandedSlug === article.slug;
                    return (
                      <article key={article.slug} className="jr-archive-card flex flex-col justify-between">
                        <div>
                          <div className="px-gutter-md py-3 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
                            <span className="font-mono text-headline-md text-light-primary leading-none tabular-nums">
                              {article.num}
                            </span>
                            <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                              {article.categoryCode} • {article.readTime}
                            </span>
                          </div>

                          <Link
                            to={`/journal/${article.slug}`}
                            className="group block border-b border-light-outline-variant overflow-hidden bg-light-surface-container-low"
                          >
                            <div className="aspect-[16/10] overflow-hidden">
                              <img
                                src={article.coverImg}
                                alt={article.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                              />
                            </div>
                          </Link>

                          <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-sm text-light-primary">
                              {article.category}
                            </span>
                            <h3 className="font-headline text-headline-sm text-light-on-surface">
                              <Link
                                to={`/journal/${article.slug}`}
                                className="hover:text-light-primary transition-colors duration-state-change"
                              >
                                {article.title}
                              </Link>
                            </h3>
                            <p className="font-body text-body-sm text-light-secondary text-pretty">
                              {article.summaryDesktop}
                            </p>

                            {isExpanded ? (
                              <ul className="mt-2 pt-2 border-t border-light-outline-variant flex flex-col gap-1.5">
                                {article.takeaways.map((point) => (
                                  <li
                                    key={point}
                                    className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                                  >
                                    <span className="text-light-primary font-mono shrink-0">+</span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        </div>

                        <div className="px-gutter-md lg:px-gutter-lg py-3 border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => setExpandedSlug(isExpanded ? null : article.slug)}
                            aria-expanded={isExpanded}
                            className="min-h-[44px] px-2.5 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm text-light-on-surface inline-flex items-center gap-1 cursor-pointer transition-colors duration-state-change"
                          >
                            <span>{isExpanded ? 'بستن نکات' : 'نکات سریع'}</span>
                          </button>

                          <Link
                            to={`/journal/${article.slug}`}
                            className="min-h-[44px] px-2 font-label text-label-md text-light-primary hover:text-light-primary-container inline-flex items-center gap-1"
                          >
                            <span>مطالعه</span>
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              arrow_back
                            </span>
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* BAND 4: DARK INTERACTIVE SNEAKER LAB & FIT WORKBENCH */}
      <section className="bg-dark-surface text-dark-on-surface border-b border-dark-outline-variant py-gutter-xl lg:py-section">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                03 // SNEAKER LAB &amp; FIT WORKBENCH
              </span>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-inverse-on-surface">
                میز کار فنی: تبدیل سایز و پروتکل اصالت
              </h2>
            </div>
            <p className="font-body text-body-md text-dark-secondary max-w-md">
              پیش از خرید یا مطالعه عمیق، سایز دقیق سانتی‌متر و دستورالعمل‌های آزمایشگاهی کیکزلب را بررسی کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 border border-dark-outline-variant bg-dark-surface-container-low">
            {/* Start 5 Cols: Interactive EU <-> CM & Silhouette Fit Matrix */}
            <div className="lg:col-span-5 p-gutter-md lg:p-gutter-lg border-b lg:border-b-0 lg:border-l border-dark-outline-variant flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                    EU ↔ CM FIT MATRIX
                  </span>
                  <span className="font-label text-label-sm text-dark-secondary">
                    {workbenchSizeInfo.stock}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {WORKBENCH_SIZES.map((sz) => {
                    const isSelected = workbenchEu === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setWorkbenchEu(sz)}
                        aria-pressed={isSelected}
                        className={
                          isSelected
                            ? 'min-h-[44px] rounded bg-light-primary text-light-on-primary font-mono text-mono-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                            : 'min-h-[44px] rounded bg-dark-surface border border-dark-outline-variant text-dark-secondary hover:text-light-inverse-on-surface font-mono text-mono-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                        }
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <div
                  ref={converterRef}
                  className="p-gutter-md bg-dark-surface border border-dark-outline-variant flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-dark-secondary">
                      طول دقیق کفی
                    </span>
                    <span dir="ltr" className="font-mono text-headline-md text-light-inverse-primary tabular-nums">
                      {workbenchSizeInfo.cm} CM
                    </span>
                  </div>
                  <div className="text-left">
                    <span dir="ltr" className="font-mono text-mono-sm text-dark-secondary block">
                      SELECTED
                    </span>
                    <span dir="ltr" className="font-mono text-headline-sm text-light-inverse-on-surface tabular-nums">
                      EU {workbenchEu}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-dark-outline-variant">
                <span dir="ltr" className="font-mono text-mono-sm text-dark-secondary">
                  MODEL LAST REFERENCE
                </span>
                {SILHOUETTE_FIT_GUIDE.map((item) => (
                  <div
                    key={item.model}
                    className="flex items-center justify-between gap-gutter-sm py-1.5 border-b border-dark-outline-variant/60 last:border-b-0"
                  >
                    <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-on-surface">
                      {item.model}
                    </span>
                    <span className="font-body text-body-sm text-dark-secondary text-left">
                      {item.note}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* End 7 Cols: 4-Protocol Interactive Lab Field Manual */}
            <div className="lg:col-span-7 p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-wrap gap-2">
                {LAB_PROTOCOLS.map((protocol) => {
                  const isSelected = protocol.id === activeProtocol.id;
                  return (
                    <button
                      key={protocol.id}
                      type="button"
                      onClick={() => setActiveProtocolId(protocol.id)}
                      aria-pressed={isSelected}
                      className={
                        isSelected
                          ? 'min-h-[44px] px-3 py-2 rounded bg-light-inverse-primary text-dark-on-primary font-label text-label-md inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                          : 'min-h-[44px] px-3 py-2 rounded bg-dark-surface border border-dark-outline-variant text-dark-secondary hover:text-light-inverse-on-surface font-label text-label-md inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change'
                      }
                    >
                      <span dir="ltr" className="font-mono text-mono-sm">
                        {protocol.num}
                      </span>
                      <span>{protocol.title}</span>
                    </button>
                  );
                })}
              </div>

              <div
                ref={protocolPanelRef}
                className="border border-dark-outline-variant bg-dark-surface p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-dark-outline-variant">
                  <div className="flex flex-col gap-1">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                      {activeProtocol.code}
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-inverse-on-surface">
                      {activeProtocol.title}
                    </h3>
                  </div>
                  <div className="border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 flex flex-col items-end">
                    <span className="font-label text-label-sm text-dark-secondary">
                      {activeProtocol.metricLabel}
                    </span>
                    <span dir="ltr" className="font-mono text-mono-md text-light-inverse-primary tabular-nums">
                      {activeProtocol.metricValue}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-inverse-primary">
                      اقدامات تاییدشده (DO)
                    </span>
                    <ul className="flex flex-col gap-1.5">
                      {activeProtocol.doList.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 font-body text-body-sm text-light-inverse-on-surface"
                        >
                          <span className="text-light-inverse-primary font-mono shrink-0">+</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-dark-secondary">
                      موارد ممنوع (DON&apos;T)
                    </span>
                    <ul className="flex flex-col gap-1.5">
                      {activeProtocol.dontList.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 font-body text-body-sm text-dark-secondary"
                        >
                          <span className="font-mono shrink-0">−</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                  <Link
                    to={`/journal/${activeProtocol.relatedSlug}`}
                    className="min-h-[44px] bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 rounded font-label text-label-md inline-flex items-center gap-gutter-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface transition-colors duration-state-change"
                  >
                    <span>{activeProtocol.ctaLabel}</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_back
                    </span>
                  </Link>
                  <Link
                    to="/material"
                    className="font-label text-label-md text-dark-secondary hover:text-light-inverse-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-inverse-on-surface"
                  >
                    مشاهده برش لایه‌های متریال ←
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5: REFERENCED PAIRS IN THIS ISSUE (Editorial-to-Boutique Shelf) */}
      <section className="bg-light-surface border-b border-light-outline-variant py-gutter-xl lg:py-section">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                04 // FEATURED PAIRS IN ISSUE 04
              </span>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
                کتونی‌های بررسی‌شده در این شماره
              </h2>
            </div>
            <Link
              to="/category"
              className="min-h-[44px] inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-container shrink-0"
            >
              <span>مشاهده کامل کاتالوگ</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </Link>
          </div>

          <div className="jr-featured-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-light-outline-variant bg-light-surface-container-lowest divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-light-outline-variant">
            {featuredPairs.map((product) => (
              <div key={product.id} className="jr-featured-pair flex flex-col justify-between">
                <Link to={`/product/${product.id}`} className="group block">
                  <div className="aspect-[4/3] bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden">
                    <img
                      src={product.img}
                      alt={product.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                    />
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                      {product.brand} • {product.sku}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                      <bdi dir="ltr">{formatShortTitle(product.title)}</bdi>
                    </h3>
                  </div>
                </Link>

                <div className="px-gutter-md py-3 border-t border-light-outline-variant flex items-center justify-between gap-2 bg-light-surface-container-low">
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {product.price}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        title: product.title,
                        price: product.price,
                        priceNumeric: product.priceNumeric,
                        img: product.img,
                        size: product.sizes[0],
                      })
                    }
                    className="min-h-[44px] px-3 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-sm cursor-pointer transition-colors duration-state-change"
                  >
                    افزودن به سبد
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
