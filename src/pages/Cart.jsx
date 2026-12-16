import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import CheckoutStepper from '@/components/checkout/CheckoutStepper';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import {
  computeShippingCost,
  formatToman,
  getShippingMethod,
  SHIPPING_METHODS,
} from '@/lib/joorchin-payment';
import { getRecordId } from '@/lib/joorchin';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

function matchStoreProduct(item, products) {
  if (!Array.isArray(products) || products.length === 0) return null;
  const rawId = String(item.productId || item.id || '');
  const ecomId = String(item.ecommerceId || '');
  return (
    products.find(
      (p) =>
        (ecomId && String(p.ecommerceId) === ecomId) ||
        String(p._id) === rawId ||
        String(p.id) === rawId ||
        rawId.startsWith(`${p.id}-`) ||
        p.title === item.title,
    ) || null
  );
}

export default function Cart() {
  const {
    items,
    totalCount,
    totalPrice,
    serverCart,
    cartSyncState,
    checkoutDraft,
    updateCheckoutDraft,
    refreshCart,
    applyCoupon,
    removeCoupon,
    updateQty,
    updateItemSize,
    removeFromCart,
    clearCart,
    addToCart,
  } = useCart();
  const { products, catalogProducts, backendStatus, storefrontConfig } = useStoreData();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponStatus, setCouponStatus] = useState({ loading: false, error: '', okMsg: '' });

  const pageRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const serverShippingMethods = useMemo(
    () => storefrontConfig?.shippingMethods || [],
    [storefrontConfig?.shippingMethods],
  );

  const availableShippingOptions = useMemo(() => {
    if (serverShippingMethods.length > 0) {
      return serverShippingMethods.map((m) => getShippingMethod(getRecordId(m), serverShippingMethods));
    }
    return SHIPPING_METHODS;
  }, [serverShippingMethods]);

  const selectedShipping = useMemo(() => {
    const matched = availableShippingOptions.find((m) => m.id === checkoutDraft.shippingMethod);
    return matched || availableShippingOptions[0] || SHIPPING_METHODS[0];
  }, [availableShippingOptions, checkoutDraft.shippingMethod]);

  const discountNumeric = Number(serverCart?.discount || 0);
  const shippingCost = computeShippingCost(
    selectedShipping.id,
    Math.max(0, totalPrice - discountNumeric),
    serverShippingMethods,
  );
  const payableTotal = Math.max(0, totalPrice - discountNumeric) + shippingCost;

  const enrichedItems = useMemo(
    () =>
      items.map((item) => {
        const storeProd = matchStoreProduct(item, products);
        const unitPrice = storeProd?.priceNumeric ?? item.priceNumeric ?? 0;
        const availableSizes = storeProd?.sizes || (item.size ? [item.size] : ['42']);
        const sizeStock = storeProd?.sizeStock || {};
        const maxStock =
          typeof sizeStock[item.size] === 'number' ? sizeStock[item.size] : null;
        const outOfStock = storeProd ? !storeProd.inStock || maxStock === 0 : false;
        const exceedsStock = maxStock !== null && maxStock > 0 && item.qty > maxStock;

        return {
          ...item,
          storeProd,
          unitPrice,
          lineTotal: unitPrice * item.qty,
          availableSizes,
          sizeStock,
          maxStock,
          outOfStock,
          exceedsStock,
        };
      }),
    [items, products],
  );

  const hasStockIssue = enrichedItems.some((i) => i.outOfStock || i.exceedsStock);
  const freeThreshold = selectedShipping.freeThreshold || 25000000;
  const remainingForFree = Math.max(0, freeThreshold - totalPrice);
  const freeProgress = freeThreshold > 0 ? Math.min(100, (totalPrice / freeThreshold) * 100) : 100;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.cart-panel', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(markerRef.current, '01 // SHOPPING BAG & STOCK CHECK', {
          duration: 0.48,
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.cart-panel', { opacity: 1, y: 0 });
      });
    },
    { scope: pageRef },
  );

  const recommended = useMemo(
    () => catalogProducts.filter((p) => p.inStock).slice(0, 4),
    [catalogProducts],
  );

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponStatus({ loading: true, error: '', okMsg: '' });
    const res = await applyCoupon(couponInput.trim());
    if (!res.ok) {
      setCouponStatus({ loading: false, error: res.error, okMsg: '' });
    } else {
      setCouponStatus({ loading: false, error: '', okMsg: 'کد تخفیف با موفقیت اعمال شد.' });
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponStatus({ loading: true, error: '', okMsg: '' });
    const res = await removeCoupon();
    setCouponStatus({
      loading: false,
      error: res.ok ? '' : res.error,
      okMsg: res.ok ? 'کد تخفیف حذف شد.' : '',
    });
  };

  return (
    <div ref={pageRef} className="bg-light-surface-container-low min-h-[calc(100vh-14rem)] pb-24 lg:pb-section">
      <CheckoutStepper currentStep={1} canNavigateBack={false} />

      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-lg lg:pt-gutter-xl flex flex-col gap-gutter-lg">
        {/* Page Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-1">
            <span ref={markerRef} dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
              01 // SHOPPING BAG &amp; STOCK CHECK
            </span>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              سبد خرید و بررسی موجودی انبار
            </h1>
            <p className="font-body text-body-sm text-light-secondary">
              موجودی سایزها و وضعیت سبد خرید به‌صورت مستقیم با پلاگین فروشگاهی جورچین همگام‌سازی می‌شود.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-label text-label-sm bg-light-surface-container-lowest ${
                cartSyncState.synced && !cartSyncState.needsMigration
                  ? 'border-light-outline-variant text-success'
                  : 'border-light-outline-variant text-light-secondary'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  cartSyncState.synced && !cartSyncState.needsMigration
                    ? 'bg-success'
                    : backendStatus.connected
                      ? 'bg-warning'
                      : 'bg-light-secondary'
                }`}
              />
              <span>
                {cartSyncState.loading
                  ? 'در حال همگام‌سازی سبد...'
                  : cartSyncState.needsMigration
                    ? 'محصولات در پلاگین فروشگاهی همگام نشده‌اند'
                    : cartSyncState.synced
                      ? 'متصل به سبد خرید جورچین'
                      : 'ذخیره محلی'}
              </span>
            </span>

            {items.length > 0 ? (
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-error hover:text-light-error bg-light-surface-container-lowest font-label text-label-sm text-light-secondary transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  delete_sweep
                </span>
                <span>خالی کردن سبد</span>
              </button>
            ) : null}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col gap-gutter-xl">
            <div className="cart-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <div className="w-16 h-16 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
                  shopping_bag
                </span>
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  سبد خرید شما هنوز خالی است
                </h2>
                <p className="font-body text-body-md text-light-secondary">
                  برای شروع، از کاتالوگ فیلتر سایز یا دراپ‌های هفتگی کیک‌لب مدل مورد نظر خود را انتخاب کنید.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-1">
                <Link
                  to="/category"
                  className="kl-press inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span>مشاهده کاتالوگ کتونی‌ها</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </Link>
                <Link
                  to="/drops"
                  className="inline-flex items-center gap-gutter-xs border border-light-outline-variant hover:border-light-on-surface bg-light-surface text-light-on-surface px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span>دراپ‌های ویژه هفته</span>
                </Link>
              </div>
            </div>

            {recommended.length > 0 ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
                      CURATED PICKS // IN STOCK
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      پیشنهادهای آماده ارسال از انبار تهران
                    </h3>
                  </div>
                  <Link
                    to="/category"
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    مشاهده همه
                  </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
                  {recommended.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface rounded-md overflow-hidden flex flex-col justify-between transition-colors duration-state-change ease-state-change"
                    >
                      <Link to={`/product/${prod.id}`} className="block bg-light-surface-container-low aspect-[4/3] overflow-hidden">
                        <img
                          src={prod.img}
                          alt={prod.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                        />
                      </Link>
                      <div className="p-gutter-md flex flex-col gap-2">
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right truncate">
                          {prod.brandRange}
                        </span>
                        <Link
                          to={`/product/${prod.id}`}
                          className="font-title text-title-md text-light-on-surface truncate hover:text-light-primary"
                        >
                          <bdi dir="ltr">{prod.title}</bdi>
                        </Link>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-label text-label-md text-light-on-surface tabular-nums">
                            {prod.price}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                id: prod.id,
                                _id: prod._id,
                                ecommerceId: prod.ecommerceId,
                                productId: prod._id || prod.id,
                                sku: prod.sku,
                                title: prod.title,
                                price: prod.price,
                                priceNumeric: prod.priceNumeric,
                                img: prod.img,
                                size: prod.sizes?.[0] || '42',
                              })
                            }
                            className="kl-press px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm"
                          >
                            افزودن
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Cart Items Column */}
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              {/* Free Shipping Threshold Banner */}
              {selectedShipping.cost > 0 ? (
                <div className="cart-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                        local_shipping
                      </span>
                      <span className="font-label text-label-md text-light-on-surface">
                        {remainingForFree === 0
                          ? 'ارسال این سفارش با پیک ویژه کیک‌لب رایگان است!'
                          : `تنها ${formatToman(remainingForFree)} تا ارسال رایگان با ${selectedShipping.title}`}
                      </span>
                    </div>
                    <span dir="ltr" className="font-mono text-mono-sm text-light-secondary tabular-nums">
                      {Math.round(freeProgress)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-light-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-light-primary transition-all duration-surface-enter ease-surface-enter"
                      style={{ width: `${freeProgress}%` }}
                    />
                  </div>
                </div>
              ) : null}

              {/* Item Cards */}
              <div className="flex flex-col gap-gutter-sm">
                {enrichedItems.map((item) => (
                  <article
                    key={item.key}
                    className={`cart-panel bg-light-surface-container-lowest border rounded-md p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row gap-gutter-md transition-colors duration-state-change ease-state-change ${
                      item.outOfStock || item.exceedsStock
                        ? 'border-light-error'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <Link
                      to={item.storeProd ? `/product/${item.storeProd.id}` : '/category'}
                      className="w-full sm:w-32 h-36 sm:h-32 rounded bg-light-surface-container-low border border-light-outline-variant overflow-hidden shrink-0"
                    >
                      <img
                        src={item.img || '/images/hero_jordan_bred.jpg'}
                        alt={item.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-gutter-sm">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.storeProd?.sku || item.sku ? (
                              <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                                SKU: {item.storeProd?.sku || item.sku}
                              </span>
                            ) : null}
                            {item.outOfStock ? (
                              <span className="font-label text-label-sm bg-light-error-container text-light-on-error-container px-2 py-0.5 rounded-sm">
                                ناموجود در سایز انتخابی
                              </span>
                            ) : item.maxStock !== null && item.maxStock <= 2 ? (
                              <span className="font-label text-label-sm bg-light-surface-container text-warning px-2 py-0.5 rounded-sm">
                                تنها {item.maxStock} جفت در انبار
                              </span>
                            ) : (
                              <span className="font-label text-label-sm bg-light-surface-container text-success px-2 py-0.5 rounded-sm">
                                آماده ارسال
                              </span>
                            )}
                          </div>

                          <Link
                            to={item.storeProd ? `/product/${item.storeProd.id}` : '/category'}
                            className="font-title text-title-lg text-light-on-surface hover:text-light-primary truncate"
                          >
                            <bdi dir="ltr">{item.title}</bdi>
                          </Link>

                          <span className="font-body text-body-sm text-light-secondary">
                            قیمت واحد: <span className="tabular-nums">{formatToman(item.unitPrice)}</span>
                          </span>
                        </div>

                        <div className="flex flex-col sm:items-end shrink-0">
                          <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                            {formatToman(item.lineTotal)}
                          </span>
                          <span className="font-body text-body-sm text-light-secondary">
                            {item.qty} جفت
                          </span>
                        </div>
                      </div>

                      {item.exceedsStock ? (
                        <p className="font-label text-label-sm text-light-error">
                          موجودی فعلی سایز <span dir="ltr" className="font-mono">EU {item.size}</span> تنها {item.maxStock} جفت است. لطفاً تعداد را کاهش دهید یا سایز دیگری انتخاب کنید.
                        </p>
                      ) : null}

                      {/* Controls Row: Size Selector + Qty Stepper + Remove */}
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <label className="inline-flex items-center gap-2 bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5">
                            <span className="font-label text-label-sm text-light-secondary">سایز:</span>
                            <select
                              value={item.size || '42'}
                              onChange={(e) => updateItemSize(item.key, e.target.value)}
                              aria-label={`انتخاب سایز برای ${item.title}`}
                              dir="ltr"
                              className="bg-transparent font-mono text-mono-sm text-light-on-surface focus:outline-none cursor-pointer"
                            >
                              {item.availableSizes.map((sz) => {
                                const szQty = item.sizeStock[sz];
                                const disabled = typeof szQty === 'number' && szQty === 0;
                                return (
                                  <option key={sz} value={sz} disabled={disabled}>
                                    EU {sz} {disabled ? '(ناموجود)' : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </label>

                          <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, -1)}
                              aria-label="کاهش تعداد"
                              className="w-8 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                            >
                              −
                            </button>
                            <span className="px-3 font-mono text-mono-md tabular-nums text-light-on-surface">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              disabled={item.maxStock !== null && item.qty >= item.maxStock}
                              onClick={() => updateQty(item.key, 1)}
                              aria-label="افزایش تعداد"
                              className="w-8 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:text-light-error transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            close
                          </span>
                          <span>حذف از سبد</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Shipping Method Preview Selector */}
              <div className="cart-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                  <div className="flex flex-col gap-0.5">
                    <span dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
                      DELIVERY PREVIEW
                    </span>
                    <h2 className="font-title text-title-lg text-light-on-surface">
                      انتخاب شیوه ارسال
                    </h2>
                  </div>
                  <span className="font-body text-body-sm text-light-secondary">
                    قابل تغییر در مرحله آدرس
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                  {availableShippingOptions.map((method) => {
                    const isSelected = selectedShipping.id === method.id;
                    const cost = computeShippingCost(method.id, totalPrice, serverShippingMethods);
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => updateCheckoutDraft({ shippingMethod: method.id })}
                        className={`text-right rounded-md p-gutter-md border flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                          isSelected
                            ? 'border-2 border-light-primary bg-light-surface'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface'
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                              {method.icon}
                            </span>
                            <span className="font-label text-label-md text-light-on-surface tabular-nums">
                              {cost === 0 ? 'رایگان' : formatToman(cost)}
                            </span>
                          </div>
                          <span className="font-title text-title-md text-light-on-surface">
                            {method.title}
                          </span>
                          <span className="font-body text-body-sm text-light-secondary">
                            {method.eta}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-md">
              <div className="cart-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="border-b border-light-outline-variant pb-gutter-sm flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface">خلاصه سبد خرید</h2>
                  <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                    {totalCount} ITEMS
                  </span>
                </div>

                {/* Coupon Code Box */}
                <form onSubmit={handleApplyCoupon} className="flex flex-col gap-1.5">
                  <label htmlFor="cart-coupon" className="font-label text-label-sm text-light-secondary">
                    کد تخفیف (جورچین)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cart-coupon"
                      type="text"
                      dir="ltr"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="KICKLAB10"
                      className="flex-1 text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-sm focus:outline-none focus:border-light-on-surface"
                    />
                    <button
                      type="submit"
                      disabled={couponStatus.loading}
                      className="bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary px-3 py-2 rounded font-label text-label-sm transition-colors disabled:opacity-50"
                    >
                      اعمال
                    </button>
                  </div>
                  {couponStatus.error ? (
                    <span className="font-label text-label-sm text-light-error">{couponStatus.error}</span>
                  ) : null}
                  {couponStatus.okMsg ? (
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-success">{couponStatus.okMsg}</span>
                      {discountNumeric > 0 ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          حذف کد
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </form>

                <div className="flex flex-col gap-gutter-sm text-body-md pt-1 border-t border-light-outline-variant">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-light-secondary">جمع کل کالاها ({totalCount} جفت)</span>
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                      {formatToman(totalPrice)}
                    </span>
                  </div>

                  {discountNumeric > 0 ? (
                    <div className="flex items-center justify-between">
                      <span className="font-body text-success">تخفیف اعمال‌شده</span>
                      <span className="font-label text-label-lg text-success tabular-nums">
                        − {formatToman(discountNumeric)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between">
                    <span className="font-body text-light-secondary">هزینه ارسال ({selectedShipping.title.split('(')[0].trim()})</span>
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                      {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-body text-light-secondary">پلمب اصالت و بسته‌بندی دابل‌باکس</span>
                    <span className="font-label text-label-md text-success">رایگان</span>
                  </div>
                </div>

                <div className="border-t border-light-outline-variant pt-gutter-md flex items-center justify-between">
                  <span className="font-title text-title-md text-light-on-surface">مبلغ قابل پرداخت</span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    {formatToman(payableTotal)}
                  </span>
                </div>

                {hasStockIssue ? (
                  <p role="alert" className="font-label text-label-sm bg-light-error-container text-light-on-error-container p-3 rounded">
                    برخی آیتم‌ها در سایز انتخابی با کمبود موجودی مواجه هستند. لطفاً تعداد یا سایز را اصلاح کنید.
                  </p>
                ) : null}

                <button
                  type="button"
                  disabled={hasStockIssue}
                  onClick={() => navigate('/order')}
                  className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3.5 px-gutter-lg rounded font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-50"
                >
                  <span>ادامه و تایید مشخصات و آدرس</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </button>

                <Link
                  to="/category"
                  className="w-full text-center border border-light-outline-variant hover:border-light-on-surface py-2.5 rounded font-label text-label-md text-light-on-surface transition-colors duration-state-change ease-state-change"
                >
                  افزودن مدل‌های بیشتر
                </Link>
              </div>

              {/* KICKLAB Guarantee Box */}
              <div className="cart-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    verified_user
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    تضمین اصالت کیک‌لب
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-secondary">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-light-primary shrink-0" />
                    <span>بررسی لیبل جعبه، دوخت و کد کارخانه‌ای SKU پیش از ارسال</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-light-primary shrink-0" />
                    <span>۷۲ ساعت مهلت تعویض سایز بدون قید و شرط (با پلمب سالم)</span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      {items.length > 0 ? (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-light-secondary">مبلغ نهایی</span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {formatToman(payableTotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={hasStockIssue}
            onClick={() => navigate('/order')}
            className="kl-press inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-gutter-lg py-3 rounded font-label text-label-md disabled:opacity-50"
          >
            <span>تکمیل اطلاعات ارسال</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
