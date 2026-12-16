import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import FaqAccordionItem from '@/components/FaqAccordionItem';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import {
  bindStudioStagePointer,
  gsap,
  isReducedMotion,
  REDUCED_MOTION_QUERY,
  ScrollTrigger,
} from '@/lib/motion';

const ANCHOR_TABS = [
  { id: 'review', label: 'معرفی و بررسی تخصصی' },
  { id: 'specs', label: 'جدول مشخصات فنی' },
  { id: 'reviews', label: 'دیدگاه خریداران' },
  { id: 'qa', label: 'پرسش و پاسخ' },
];

export default function Product() {
  const { id } = useParams();
  const { getProductDetail, backendStatus } = useStoreData();
  const product = useMemo(() => getProductDetail(id), [getProductDetail, id]);
  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-section">
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="font-mono text-mono-sm text-light-primary">
            {backendStatus.loading ? 'LOADING PRODUCT...' : 'PRODUCT NOT FOUND'}
          </span>
          <p className="font-body text-body-md text-light-secondary">
            {backendStatus.loading
              ? 'در حال دریافت اطلاعات محصول از سرور جورچین...'
              : 'محصولی با این شناسه در سرور یافت نشد.'}
          </p>
          {!backendStatus.loading ? (
            <Link
              to="/category"
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              بازگشت به کاتالوگ محصولات
            </Link>
          ) : null}
        </div>
      </div>
    );
  }
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  const { addToCart } = useCart();
  const { catalogProducts, euCmMap } = useStoreData();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.defaultSize);
  const [activeTab, setActiveTab] = useState('review');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const pageRef = useRef(null);
  const stageFrameRef = useRef(null);
  const mainImgRef = useRef(null);
  const sizeGaugeRef = useRef(null);
  const buyBtnRef = useRef(null);
  const hasSwitchedAngleRef = useRef(false);

  const activeImage = product.gallery[activeImageIdx] || product.gallery[0];
  const selectedColor = product.colorways[selectedColorIdx] || product.colorways[0];
  const baseSizeMeta = euCmMap[selectedSize] || { cm: '26.5', stock: 'موجود در انبار تهران' };
  const liveQty = product.sizeStock?.[selectedSize];
  const sizeMeta =
    typeof liveQty === 'number'
      ? {
          cm: baseSizeMeta.cm,
          stock:
            liveQty === 0
              ? 'اتمام موجودی این سایز'
              : liveQty === 1
                ? 'فقط ۱ جفت باقی‌مانده'
                : `موجود در انبار تهران • ${liveQty} جفت`,
        }
      : baseSizeMeta;
  const isLowStock = sizeMeta.stock.includes('فقط') || sizeMeta.stock.includes('اتمام');
  const cmRatio = Math.min(1, Math.max(0.25, (parseFloat(sizeMeta.cm) - 21.5) / 8.5));

  const relatedProducts = useMemo(
    () => catalogProducts.filter((p) => p.id !== product.id).slice(0, 4),
    [catalogProducts, product.id],
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        heroTl
          .from('.prod-gallery-col', {
            opacity: 0,
            y: 20,
            scale: 0.98,
            duration: 0.56,
            clearProps: 'transform,opacity',
          })
          .from(
            mainImgRef.current,
            {
              scale: 1.08,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0,
          )
          .from(
            '.prod-details-col',
            {
              opacity: 0,
              y: 18,
              duration: 0.52,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '.prod-buybox-col',
            {
              opacity: 0,
              y: 18,
              duration: 0.52,
              clearProps: 'transform,opacity',
            },
            0.14,
          );

        const unbindPointer = bindStudioStagePointer(stageFrameRef.current, mainImgRef.current, {
          shift: 16,
          scale: 1.07,
          rotate: 1.2,
        });

        gsap.from('.prod-feature-card', {
          opacity: 0,
          y: 16,
          duration: 0.38,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#review', start: 'top 90%', once: true },
        });

        gsap.from('.prod-spec-row', {
          opacity: 0,
          x: 14,
          duration: 0.3,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#specs', start: 'top 90%', once: true },
        });

        gsap.from('.prod-rating-bar', {
          scaleX: 0,
          transformOrigin: 'right center',
          duration: 0.56,
          stagger: 0.05,
          ease: 'expo.out',
          scrollTrigger: { trigger: '#reviews', start: 'top 90%', once: true },
        });

        gsap.from('.prod-review-card', {
          opacity: 0,
          y: 14,
          duration: 0.36,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#reviews', start: 'top 90%', once: true },
        });

        gsap.from('.prod-related-card', {
          opacity: 0,
          y: 18,
          scale: 0.97,
          duration: 0.4,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.prod-related-grid', start: 'top 92%', once: true },
        });

        return () => unbindPointer();
      });

      // Scroll-synced anchor tab highlighting works even under reduced motion
      ANCHOR_TABS.forEach((tab) => {
        const el = document.getElementById(tab.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveTab(tab.id),
          onEnterBack: () => setActiveTab(tab.id),
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set(
          '.prod-gallery-col, .prod-details-col, .prod-buybox-col, .prod-feature-card, .prod-spec-row, .prod-review-card, .prod-related-card',
          { opacity: 1, x: 0, y: 0, scale: 1 },
        );
      });
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      if (!hasSwitchedAngleRef.current) {
        hasSwitchedAngleRef.current = true;
        return;
      }
      if (isReducedMotion() || !mainImgRef.current) return;
      gsap.fromTo(
        mainImgRef.current,
        { opacity: 0.4, scale: 1.05 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.34,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: pageRef, dependencies: [activeImageIdx, selectedColorIdx] },
  );

  useGSAP(
    () => {
      if (!sizeGaugeRef.current) return;
      if (isReducedMotion()) {
        gsap.set(sizeGaugeRef.current, { scaleX: cmRatio });
        return;
      }
      gsap.to(sizeGaugeRef.current, {
        scaleX: cmRatio,
        duration: 0.36,
        ease: 'expo.out',
      });
    },
    { scope: pageRef, dependencies: [cmRatio] },
  );

  const handleAddToCart = () => {
    addToCart({
      id: `${product.id}-${selectedColor.id}`,
      title: product.title,
      price: product.price,
      priceNumeric: product.priceNumeric,
      img: product.gallery[0]?.img || product.img,
      size: selectedSize,
    });
    if (buyBtnRef.current && !isReducedMotion()) {
      gsap.fromTo(
        buyBtnRef.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.32, ease: 'back.out(2)', clearProps: 'transform' },
      );
    }
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div ref={pageRef} className="pb-20 lg:pb-0 bg-light-surface text-light-on-surface">
      {/* Breadcrumb Bar */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant py-2.5 lg:py-3">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-2 lg:gap-gutter-md">
          {/* Desktop Breadcrumb */}
          <nav
            aria-label="مسیر محصول"
            className="hidden lg:flex flex-wrap items-center gap-gutter-xs text-light-secondary"
          >
            <Link to="/" className="font-body text-body-sm hover:text-light-on-surface">
              کیک‌لب
            </Link>
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              chevron_left
            </span>
            <Link to="/category" className="font-body text-body-sm hover:text-light-on-surface">
              کتونی مردانه
            </Link>
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              chevron_left
            </span>
            <Link to="/category" className="font-body text-body-sm hover:text-light-on-surface">
              {product.breadcrumbCat}
            </Link>
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              chevron_left
            </span>
            <span className="font-label text-label-sm text-light-primary">
              <bdi dir="ltr">{product.title}</bdi>
            </span>
          </nav>

          {/* Mobile Breadcrumb */}
          <nav
            aria-label="مسیر محصول"
            className="flex lg:hidden items-center gap-1 text-light-secondary min-w-0"
          >
            <Link to="/" className="font-body text-body-sm shrink-0">
              کیک‌لب
            </Link>
            <span className="material-symbols-outlined text-body-sm shrink-0" aria-hidden="true">
              chevron_left
            </span>
            <Link to="/category" className="font-body text-body-sm shrink-0">
              {product.breadcrumbCatMobile}
            </Link>
            <span className="material-symbols-outlined text-body-sm shrink-0" aria-hidden="true">
              chevron_left
            </span>
            <span className="font-label text-label-sm text-light-primary truncate">
              <bdi dir="ltr">{product.shortBreadcrumbTitle}</bdi>
            </span>
          </nav>

          <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary shrink-0">
            SKU: {product.sku}
          </span>
          <span className="lg:hidden font-mono text-mono-sm text-light-secondary shrink-0">
            {product.sku}
          </span>
        </div>
      </div>

      {/* SECTION 1: PRODUCT HERO (GALLERY + VARIANT DETAILS + BUY BOX) */}
      <section className="py-gutter-md lg:py-gutter-xl border-b border-light-outline-variant bg-light-surface">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          {/* Cols 1-5: Interactive Studio Gallery */}
          <div className="prod-gallery-col lg:col-span-5 flex flex-col gap-gutter-sm lg:gap-gutter-md">
            <div
              ref={stageFrameRef}
              className="relative bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden aspect-[4/3]"
            >
              <img
                ref={mainImgRef}
                id="main-product-img"
                src={activeImage.img}
                alt={activeImage.alt}
                className="w-full h-full object-cover will-change-transform"
              />
              <span className="hidden lg:inline-block absolute top-3 right-3 font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-2.5 py-1 rounded-sm">
                {product.badgeDesktop}
              </span>
              <span className="lg:hidden absolute top-3 right-3 font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-2.5 py-1 rounded-sm">
                {product.badgeMobile}
              </span>
            </div>

            {/* 4 Angle Thumbnails */}
            <div className="grid grid-cols-4 gap-gutter-xs lg:gap-gutter-sm">
              {product.gallery.map((item, idx) => {
                const isSelected = idx === activeImageIdx;
                return (
                  <button
                    key={`${item.alt}-${idx}`}
                    type="button"
                    aria-label={item.alt}
                    aria-pressed={isSelected}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] rounded bg-light-surface-container-low overflow-hidden transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:border-light-on-surface'
                    }`}
                  >
                    <img
                      src={item.img}
                      alt={item.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cols 6-9: Product Title, Variants & Key Highlights */}
          <div className="prod-details-col lg:col-span-4 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs lg:pb-gutter-md lg:border-b lg:border-light-outline-variant">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="hidden lg:inline font-mono text-mono-sm text-light-primary">
                  {product.heroCategoryTag}
                </span>
                <span className="lg:hidden font-mono text-mono-sm text-light-primary">
                  {product.heroCategoryTagMobile}
                </span>

                <div className="flex items-center gap-1">
                  <span
                    className="material-symbols-outlined text-warning text-title-md"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    star
                  </span>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {product.rating}
                  </span>
                  <a
                    href="#reviews"
                    className="font-body text-body-sm text-light-secondary hover:text-light-primary"
                  >
                    ({product.reviewCount} دیدگاه)
                  </a>
                </div>
              </div>

              <h1 className="hidden lg:block font-headline text-headline-lg text-light-on-surface text-balance">
                {product.heading}
              </h1>
              <h1 className="lg:hidden font-display text-display-md-mobile text-light-on-surface">
                {product.headingMobile}
              </h1>

              <p className="hidden lg:block font-body text-body-md text-light-secondary text-pretty">
                {product.subtitle}
              </p>
              <p className="lg:hidden font-body text-body-md text-light-secondary">
                {product.subtitleMobile}
              </p>
            </div>

            {/* Colorway Selector */}
            <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md lg:text-label-lg text-light-on-surface">
                  رنگ‌بندی:
                </span>
                <span className="hidden lg:inline font-label text-label-md text-light-secondary">
                  {selectedColor.label}
                </span>
                <span className="lg:hidden font-label text-label-sm text-light-secondary">
                  {selectedColor.shortLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {product.colorways.map((color, idx) => {
                  const isSelected = idx === selectedColorIdx;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`inline-flex items-center gap-1.5 lg:gap-2 px-3 py-1.5 lg:py-2 rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                        isSelected
                          ? 'border-2 border-light-primary'
                          : 'border border-light-outline-variant hover:border-light-on-surface'
                      }`}
                    >
                      <span
                        className={`w-3 h-3 lg:w-3.5 lg:h-3.5 rounded-full ${color.swatchClass}`}
                        aria-hidden="true"
                      />
                      <span>{color.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EU Size Selector + CM Guide */}
            <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md lg:text-label-lg text-light-on-surface">
                  انتخاب سایز (EU):
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  EU {selectedSize} = {sizeMeta.cm} CM
                </span>
              </div>
              <div className="grid grid-cols-4 gap-gutter-xs">
                {product.sizes.map((size) => {
                  const isSelected = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSize(size)}
                      className={`kl-press h-10 rounded font-mono text-mono-sm lg:text-mono-md tabular-nums ${
                        isSelected
                          ? 'bg-light-inverse-surface text-light-inverse-on-surface border border-light-inverse-surface'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface text-light-on-surface'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              <div className="h-[2px] w-full bg-light-surface-container rounded-full overflow-hidden" aria-hidden="true">
                <div
                  ref={sizeGaugeRef}
                  className="h-full bg-light-primary origin-right will-change-transform"
                  style={{ transform: `scaleX(${cmRatio})` }}
                />
              </div>
              <span
                className={`font-label text-label-sm ${
                  isLowStock ? 'text-warning' : 'text-success'
                }`}
              >
                {sizeMeta.stock}
              </span>
            </div>

            {/* Desktop Key Highlights */}
            <div className="hidden lg:flex bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex-col gap-gutter-sm">
              <h2 className="font-label text-label-lg text-light-on-surface">
                ویژگی‌های کلیدی محصول
              </h2>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {product.highlights.map((item) => (
                  <div key={item.label} className="flex flex-col">
                    <span className="font-body text-body-sm text-light-secondary">
                      {item.label}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Fulfillment Guarantees */}
            <div className="lg:hidden bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span className="font-body text-body-sm text-light-on-surface">
                  تضمین ۱۰۰٪ اصالت و جعبه اورجینال
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  local_shipping
                </span>
                <span className="font-body text-body-sm text-light-on-surface">
                  ارسال فوری امروز در تهران و ۲ روزه شهرستان
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  published_with_changes
                </span>
                <span className="font-body text-body-sm text-light-on-surface">
                  ۷۲ ساعت مهلت تعویض سایز بی‌قیدوشرط
                </span>
              </div>
            </div>
          </div>

          {/* Cols 10-12: Desktop Buy Box & Fulfillment Card */}
          <aside className="prod-buybox-col hidden lg:flex lg:col-span-3 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-lg"
                  aria-hidden="true"
                >
                  storefront
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  تامین مستقیم KICKLAB
                </span>
              </div>
              <span className="font-label text-label-sm text-success">عملکرد عالی</span>
            </div>

            <div className="flex flex-col gap-gutter-sm text-light-on-surface">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span className="font-body text-body-sm">
                  تضمین ۱۰۰٪ اصالت و جعبه اورجینال
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  local_shipping
                </span>
                <span className="font-body text-body-sm">
                  ارسال سریع امروز از انبار تهران
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  published_with_changes
                </span>
                <span className="font-body text-body-sm">۷۲ ساعت مهلت تعویض سایز</span>
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-secondary">
                  قیمت نهایی
                </span>
                <span className="font-label text-label-sm text-light-primary">
                  ارسال رایگان
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {product.priceValue}
                </span>
                <span className="font-label text-label-md text-light-secondary">تومان</span>
              </div>
            </div>

            <button
              ref={buyBtnRef}
              type="button"
              onClick={handleAddToCart}
              className="kl-press w-full inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3.5 px-gutter-lg rounded font-label text-label-lg"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                add_shopping_cart
              </span>
              <span>
                {addedFeedback ? 'به سبد خرید اضافه شد' : 'افزودن به سبد خرید'}
              </span>
            </button>

            <p className="font-body text-body-sm text-light-secondary text-center">
              پرداخت امن و امکان بررسی اصالت کد SKU هنگام تحویل
            </p>
          </aside>
        </div>
      </section>

      {/* SECTION 2: STICKY ANCHOR TABS (Desktop) */}
      <div className="hidden lg:block bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-xl flex items-center gap-gutter-xl overflow-x-auto">
          {ANCHOR_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 border-b-2 font-label text-label-lg shrink-0 transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent hover:border-light-on-surface text-light-on-surface'
                }`}
              >
                <span>{tab.label}</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: EDITORIAL PRODUCT REVIEW & CRAFT */}
      <section
        id="review"
        className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm lg:gap-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              01 // EXPERT OVERVIEW
            </span>
            <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              معرفی و بررسی تخصصی
            </h2>
            <p className="hidden lg:block font-body text-body-lg text-light-on-surface text-pretty">
              {product.overviewLead}
            </p>
            <p className="hidden lg:block font-body text-body-md text-light-secondary text-pretty">
              {product.overviewBody}
            </p>
            <p className="lg:hidden font-body text-body-md text-light-on-surface text-pretty">
              {product.overviewMobile}
            </p>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-cols-1 gap-gutter-sm">
            {product.featureCards.map((card) => (
              <div
                key={card.title}
                className="prod-feature-card bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-md"
              >
                <span
                  className="material-symbols-outlined text-light-primary text-headline-md shrink-0"
                  aria-hidden="true"
                >
                  {card.icon}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {card.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-secondary">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: TECHNICAL SPECIFICATIONS TABLE */}
      <section
        id="specs"
        className="py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-start">
          <div className="lg:col-span-4 flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-primary">
              02 // SPECIFICATIONS
            </span>
            <h2 className="hidden lg:block font-headline text-headline-lg text-light-on-surface">
              جدول مشخصات فنی
            </h2>
            <h2 className="lg:hidden font-headline text-headline-md text-light-on-surface">
              مشخصات فنی
            </h2>
            <p className="hidden lg:block font-body text-body-md text-light-secondary">
              اطلاعات دقیق متریال، زیره و استاندارد سایزبندی
            </p>
          </div>

          {/* Desktop 8-row Specifications Table */}
          <div className="hidden lg:block lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
            {product.specs.map((row) => (
              <div key={row.label} className="prod-spec-row grid grid-cols-3 p-gutter-md">
                <span className="font-label text-label-md text-light-secondary">
                  {row.label}
                </span>
                <span
                  className={`col-span-2 text-light-on-surface ${
                    row.isMono ? 'font-mono text-mono-md' : 'font-body text-body-md'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Mobile 4-row Specifications List */}
          <div className="lg:hidden bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {product.specsMobile.map((row) => (
              <div key={row.label} className="flex items-center justify-between p-3 gap-2">
                <span className="font-label text-label-sm text-light-secondary">
                  {row.label}
                </span>
                <span className="font-body text-body-sm text-light-on-surface text-left">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: CUSTOMER RATINGS & REVIEWS */}
      <section
        id="reviews"
        className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-start">
          {/* Desktop Rating Summary */}
          <div className="hidden lg:flex lg:col-span-4 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex-col gap-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              03 // BUYER REVIEWS
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-display-md text-light-on-surface tabular-nums">
                {product.rating}
              </span>
              <span className="font-body text-body-md text-light-secondary">
                از ۵ (بر اساس {product.reviewCount} دیدگاه)
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              {product.ratingBreakdown.map((item) => {
                const numericScore = parseFloat(String(item.score).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 4.8;
                const fillRatio = Math.min(1, Math.max(0.1, numericScore / 5));
                return (
                  <div key={item.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-sm text-light-on-surface">
                        {item.label}
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {item.score}
                      </span>
                    </div>
                    <div className="h-1 w-full bg-light-surface-container rounded-full overflow-hidden">
                      <div
                        className="prod-rating-bar h-full bg-light-primary origin-right will-change-transform"
                        style={{ transform: `scaleX(${fillRatio})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Compact Header */}
          <div className="flex lg:hidden items-baseline justify-between">
            <div>
              <span className="font-mono text-mono-sm text-light-primary">
                03 // REVIEWS
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                دیدگاه خریداران
              </h2>
            </div>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {product.rating} از ۵
            </span>
          </div>

          {/* Individual Verified Reviews */}
          <div className="lg:col-span-8 divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            {product.reviews.map((review) => (
              <article key={review.author} className="prod-review-card py-gutter-md lg:py-gutter-lg flex flex-col gap-1 lg:gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-title text-title-md text-light-on-surface">
                      {review.author}
                    </span>
                    {review.verified ? (
                      <span className="hidden lg:inline-block font-label text-label-sm bg-light-surface-container-low border border-light-outline-variant px-2 py-0.5 rounded-sm text-success">
                        خریدار تاییدشده
                      </span>
                    ) : null}
                  </div>
                  <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                    {review.meta}
                  </span>
                  <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                    {review.metaMobile}
                  </span>
                </div>
                <p className="hidden lg:block font-body text-body-md text-light-on-surface text-pretty">
                  {review.body}
                </p>
                <p className="lg:hidden font-body text-body-sm text-light-secondary text-pretty">
                  {review.bodyMobile}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: PRODUCT Q&A (Desktop) */}
      <section
        id="qa"
        className="hidden lg:block py-section bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-4 flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-primary">04 // Q&amp;A</span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              پرسش و پاسخ
            </h2>
            <p className="font-body text-body-md text-light-secondary">
              پاسخ تخصصی تیم کیک‌لب درباره این مدل
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            {product.qa.map((item) => (
              <FaqAccordionItem
                key={item.question}
                defaultOpen={item.defaultOpen}
                className="py-gutter-md"
                summaryClassName="font-title text-title-md text-light-on-surface"
                question={item.question}
              >
                <p className="font-body text-body-md text-light-secondary pt-gutter-sm text-pretty">
                  {item.answer}
                </p>
              </FaqAccordionItem>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: RELATED SNEAKERS */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container-low lg:bg-light-surface">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
          <div className="flex items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="hidden lg:inline font-mono text-mono-sm text-light-primary">
                05 // SIMILAR DROPS
              </span>
              <h2 className="hidden lg:block font-headline text-headline-lg text-light-on-surface">
                مدل‌های مشابه و پیشنهادی
              </h2>
              <h2 className="lg:hidden font-headline text-headline-sm text-light-on-surface">
                مدل‌های مشابه
              </h2>
            </div>

            <Link
              to="/category"
              className="hidden lg:flex font-label text-label-md text-light-primary items-center gap-1"
            >
              <span>مشاهده کاتالوگ</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </Link>
            <Link
              to="/category"
              className="lg:hidden font-label text-label-md text-light-primary"
            >
              همه مدل‌ها
            </Link>
          </div>

          {/* Desktop 4-col Related Grid */}
          <div className="prod-related-grid hidden lg:grid grid-cols-4 gap-gutter-lg items-stretch">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="prod-related-card kl-card-interactive group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col h-full"
              >
                <div className="bg-light-surface-container-low aspect-[4/3] overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                </div>
                <div className="p-gutter-md flex flex-col flex-1 justify-between gap-gutter-sm">
                  <div>
                    <span className="font-mono text-mono-sm text-light-secondary">
                      {item.brandRange}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      <bdi dir="ltr">{item.title}</bdi>
                    </h3>
                  </div>
                  <span className="font-label text-label-lg text-light-on-surface tabular-nums pt-gutter-xs border-t border-light-outline-variant">
                    {item.price}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Mobile 2-col Related Grid */}
          <div className="grid lg:hidden grid-cols-2 gap-gutter-sm items-stretch">
            {relatedProducts.slice(0, 2).map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col h-full"
              >
                <div className="bg-light-surface-container-low aspect-[4/3] overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    <bdi dir="ltr">{item.title.split('—')[0].trim()}</bdi>
                  </h3>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {item.price}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MOBILE STICKY BOTTOM BUY BAR */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-light-secondary">قیمت نهایی</span>
          <span className="font-title text-title-lg text-light-on-surface tabular-nums">
            {product.price}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          className="flex-1 inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary py-3 px-gutter-md rounded font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_shopping_cart
          </span>
          <span>{addedFeedback ? 'اضافه شد' : 'افزودن به سبد'}</span>
        </button>
      </div>
    </div>
  );
}
