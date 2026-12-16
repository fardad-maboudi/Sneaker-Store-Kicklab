import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import CheckoutStepper from '@/components/checkout/CheckoutStepper';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatToman, verifyAppPayment } from '@/lib/joorchin-payment';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

const OUTCOME_UI = {
  verifying: {
    code: 'VERIFYING // JOORCHIN GATEWAY',
    title: 'در حال استعلام و تایید تراکنش...',
    subtitle: 'لطفاً چند لحظه صبر کنید تا تاییدیه نهایی از سرور پرداخت جورچین دریافت شود.',
    icon: 'sync',
    toneClass: 'text-light-primary border-light-outline-variant bg-light-surface-container-low',
    badgeClass: 'bg-light-surface-container text-light-on-surface',
    badgeLabel: 'در حال بررسی',
  },
  paid: {
    code: 'TRANSACTION VERIFIED // PAID',
    title: 'پرداخت با موفقیت انجام و تایید شد',
    subtitle: 'سفارش شما به واحد کارشناسی اصالت و ارسال سریع کیک‌لب ارجاع داده شد.',
    icon: 'verified',
    toneClass: 'text-success border-success bg-light-surface-container-low',
    badgeClass: 'bg-success text-on-success',
    badgeLabel: 'پرداخت موفق',
  },
  paid_cod: {
    code: 'ORDER CONFIRMED // CASH ON DELIVERY',
    title: 'سفارش شما با روش پرداخت در محل ثبت شد',
    subtitle: 'همکاران ما پیش از ارسال جهت هماهنگی زمان تحویل و دستگاه کارتخوان سیار با شما تماس می‌گیرند.',
    icon: 'local_shipping',
    toneClass: 'text-success border-success bg-light-surface-container-low',
    badgeClass: 'bg-success text-on-success',
    badgeLabel: 'تاییدشده (پرداخت در محل)',
  },
  awaiting_approval: {
    code: 'RECEIPT LOGGED // AWAITING APPROVAL',
    title: 'فیش کارت‌به‌کارت با موفقیت ثبت شد',
    subtitle: 'کد پیگیری تراکنش در پرونده سفارش شما در جورچین ثبت شد و پس از تطبیق مالی بلافاصله ارسال می‌شود.',
    icon: 'receipt_long',
    toneClass: 'text-warning border-warning bg-light-surface-container-low',
    badgeClass: 'bg-warning text-on-warning',
    badgeLabel: 'در انتظار تایید مالی',
  },
  pending: {
    code: 'PAYMENT PENDING // PROCESSING',
    title: 'تراکنش در انتظار تایید نهایی است',
    subtitle: 'وضعیت پرداخت شما در سرور جورچین ثبت شده و نتیجه نهایی در بخش سفارش‌های پروفایل بروزرسانی می‌شود.',
    icon: 'hourglass_top',
    toneClass: 'text-warning border-warning bg-light-surface-container-low',
    badgeClass: 'bg-warning text-on-warning',
    badgeLabel: 'در حال پردازش',
  },
  cancelled: {
    code: 'PAYMENT CANCELLED // ORDER SAVED',
    title: 'پرداخت توسط شما لغو شد',
    subtitle: 'هیچ مبلغی کسر نشده است. در صورت تمایل می‌توانید روش پرداخت دیگری انتخاب و مجدداً اقدام کنید.',
    icon: 'cancel',
    toneClass: 'text-light-error border-light-error bg-light-error-container',
    badgeClass: 'bg-light-error text-light-on-error',
    badgeLabel: 'لغو شده',
  },
  failed: {
    code: 'PAYMENT FAILED // RETRY AVAILABLE',
    title: 'تراکنش بانکی ناموفق بود',
    subtitle: 'در صورت کسر وجه از حساب، مبلغ ظرف ۷۲ ساعت به‌صورت خودکار توسط بانک بازگردانده می‌شود.',
    icon: 'error',
    toneClass: 'text-light-error border-light-error bg-light-error-container',
    badgeClass: 'bg-light-error text-light-on-error',
    badgeLabel: 'پرداخت ناموفق',
  },
};

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const { user, fetchOrderById, updateOrderStatus } = useAuth();
  const { checkoutDraft, setLastPaymentResult, clearCart } = useCart();

  const pageRef = useRef(null);
  const markerRef = useRef(null);

  const authority =
    searchParams.get('Authority') ||
    searchParams.get('authority') ||
    searchParams.get('trackId') ||
    searchParams.get('id') ||
    searchParams.get('token') ||
    '';
  const queryStatus = searchParams.get('Status') || searchParams.get('status') || '';
  const queryOrderId =
    searchParams.get('orderId') ||
    searchParams.get('order_id') ||
    searchParams.get('orderNumber') ||
    '';
  const queryMethod = searchParams.get('method') || '';
  const queryGateway = searchParams.get('gateway') || '';

  const needsGatewayVerification = Boolean(authority);

  const [state, setState] = useState(() => {
    const draftResult = checkoutDraft.lastPaymentResult;
    if (needsGatewayVerification) {
      return {
        outcome: 'verifying',
        method: 'online',
        gatewayId: queryGateway || draftResult?.gatewayId || 'online',
        gatewayNameFa: draftResult?.gatewayNameFa || queryGateway || 'درگاه پرداخت آنلاین',
        authority,
        order: draftResult?.order || checkoutDraft.activeOrder || null,
      };
    }

    if (queryStatus.toUpperCase() === 'NOK' || queryStatus === 'cancelled') {
      return {
        ...(draftResult || {}),
        outcome: 'cancelled',
        order: draftResult?.order || checkoutDraft.activeOrder || null,
      };
    }

    if (queryMethod === 'cod' || draftResult?.outcome === 'paid_cod') {
      return {
        ...(draftResult || {}),
        outcome: 'paid_cod',
        gatewayNameFa: draftResult?.gatewayNameFa || 'پرداخت در محل',
        order: draftResult?.order || checkoutDraft.activeOrder || null,
      };
    }

    if (queryMethod === 'cardtocard' || draftResult?.outcome === 'awaiting_approval') {
      return {
        ...(draftResult || {}),
        outcome: 'awaiting_approval',
        gatewayNameFa: draftResult?.gatewayNameFa || 'کارت به کارت بانکی',
        order: draftResult?.order || checkoutDraft.activeOrder || null,
      };
    }

    if (draftResult) {
      return draftResult;
    }

    return {
      outcome: checkoutDraft.activeOrder ? 'pending' : 'failed',
      order: checkoutDraft.activeOrder || null,
    };
  });

  useEffect(() => {
    let cancelled = false;

    async function verifyAndHydrate() {
      const targetOrderKey =
        queryOrderId ||
        checkoutDraft.lastPaymentResult?.order?._id ||
        checkoutDraft.lastPaymentResult?.order?.id ||
        checkoutDraft.activeOrder?._id ||
        checkoutDraft.activeOrder?.id;

      let resolvedOrder = targetOrderKey ? await fetchOrderById(targetOrderKey) : null;
      if (!resolvedOrder) {
        resolvedOrder = checkoutDraft.lastPaymentResult?.order || checkoutDraft.activeOrder || null;
      }

      if (needsGatewayVerification) {
        const verifyRes = await verifyAppPayment({
          authority: searchParams.get('Authority') || searchParams.get('authority') || undefined,
          trackId: searchParams.get('trackId') || undefined,
          id: searchParams.get('id') || undefined,
          token: searchParams.get('token') || undefined,
          status: queryStatus || undefined,
          orderId: targetOrderKey || undefined,
        });

        if (cancelled) return;

        const outcome =
          verifyRes.outcome === 'paid' || verifyRes.ok
            ? 'paid'
            : verifyRes.outcome === 'cancelled' || queryStatus.toUpperCase() === 'NOK'
              ? 'cancelled'
              : verifyRes.outcome === 'pending'
                ? 'pending'
                : 'failed';

        if (resolvedOrder && (outcome === 'paid' || outcome === 'failed' || outcome === 'cancelled')) {
          const orderKey = resolvedOrder._id || resolvedOrder.orderNumber || resolvedOrder.id;
          const nextStatus = outcome === 'paid' ? 'inspecting' : outcome === 'cancelled' ? 'cancelled' : 'pending';
          const refNote = verifyRes.refId || verifyRes.trackingCode
            ? `کد مرجع پرداخت: ${verifyRes.refId || verifyRes.trackingCode}`
            : `وضعیت تراکنش: ${outcome}`;
          const updated = await updateOrderStatus(orderKey, {
            status: nextStatus,
            notes: [resolvedOrder.notes, refNote].filter(Boolean).join(' | '),
          });
          if (updated) resolvedOrder = updated;
        }

        if (outcome === 'paid') {
          clearCart();
        }

        const nextState = {
          outcome,
          method: 'online',
          gatewayId: queryGateway || 'online',
          gatewayNameFa:
            checkoutDraft.lastPaymentResult?.gatewayNameFa || queryGateway || 'درگاه پرداخت آنلاین',
          authority,
          refId: verifyRes.refId,
          trackingCode: verifyRes.trackingCode,
          cardPan: verifyRes.cardPan,
          message: verifyRes.message || verifyRes.error,
          amount: resolvedOrder?.totalNumeric || checkoutDraft.lastPaymentResult?.amount,
          totalFormatted:
            resolvedOrder?.total ||
            checkoutDraft.lastPaymentResult?.totalFormatted ||
            formatToman(resolvedOrder?.totalNumeric || 0),
          order: resolvedOrder,
          timestamp: new Date().toISOString(),
        };

        if (!cancelled) {
          setState(nextState);
          setLastPaymentResult(nextState);
        }
        return;
      }

      if (!cancelled && resolvedOrder) {
        setState((prev) => ({
          ...prev,
          order: {
            ...(prev.order || {}),
            ...resolvedOrder,
          },
        }));
      }
    }

    verifyAndHydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authority, queryOrderId, queryStatus]);

  const ui = useMemo(() => OUTCOME_UI[state.outcome] || OUTCOME_UI.failed, [state.outcome]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.res-card', {
          opacity: 0,
          y: 18,
          duration: 0.44,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(markerRef.current, ui.code, {
          duration: 0.5,
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.res-card', { opacity: 1, y: 0 });
      });
    },
    { scope: pageRef, dependencies: [ui.code] },
  );

  const order = state.order;
  const orderKey = order?._id || order?.orderNumber || order?.id || queryOrderId;
  const isSuccessFlow =
    state.outcome === 'paid' ||
    state.outcome === 'paid_cod' ||
    state.outcome === 'awaiting_approval' ||
    state.outcome === 'pending';

  return (
    <div ref={pageRef} className="bg-light-surface-container-low min-h-[calc(100vh-14rem)] pb-section">
      <CheckoutStepper currentStep={4} canNavigateBack={false} />

      <div className="max-w-[960px] mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-lg lg:pt-gutter-xl flex flex-col gap-gutter-lg">
        {/* Main Status Hero Card */}
        <div className="res-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
            <div className="flex items-start gap-gutter-md">
              <div
                className={`w-14 h-14 rounded-md border flex items-center justify-center shrink-0 ${ui.toneClass}`}
              >
                <span
                  className={`material-symbols-outlined text-display-md ${
                    state.outcome === 'verifying' ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                >
                  {ui.icon}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span ref={markerRef} dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
                  {ui.code}
                </span>
                <h1 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                  {ui.title}
                </h1>
                <p className="font-body text-body-md text-light-secondary text-pretty">
                  {state.message && !isSuccessFlow ? state.message : ui.subtitle}
                </p>
              </div>
            </div>

            <span className={`self-start font-label text-label-sm px-3 py-1 rounded-sm shrink-0 ${ui.badgeClass}`}>
              {ui.badgeLabel}
            </span>
          </div>

          {/* Transaction Telemetry Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
            <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary">شماره سفارش</span>
              <span dir="ltr" className="font-mono text-mono-md text-light-on-surface text-right">
                {order?.orderNumber || order?.id || queryOrderId || '—'}
              </span>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary">کد رهگیری / مرجع</span>
              <span dir="ltr" className="font-mono text-mono-md text-light-on-surface text-right truncate">
                {state.refId || state.trackingCode || state.authority || 'ثبت سیستمی'}
              </span>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary">روش پرداخت</span>
              <span className="font-title text-title-md text-light-on-surface">
                {state.gatewayNameFa || 'پرداخت آنلاین'}
              </span>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary">مبلغ سفارش</span>
              <span className="font-title text-title-md text-light-primary tabular-nums">
                {state.totalFormatted || order?.total || formatToman(state.amount || order?.totalNumeric || 0)}
              </span>
            </div>
          </div>

          {state.cardPan ? (
            <div className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 flex items-center justify-between">
              <span className="font-label text-label-sm text-light-secondary">شماره کارت پرداخت‌کننده</span>
              <span dir="ltr" className="font-mono text-mono-md text-light-on-surface">
                {state.cardPan}
              </span>
            </div>
          ) : null}
        </div>

        {/* Order Details & Delivery Info */}
        {order ? (
          <div className="res-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-light-on-surface">
                خلاصه فاکتور و مشخصات ارسال
              </h2>
              <span className="font-body text-body-sm text-light-secondary">
                تاریخ: {order.date || 'امروز'}
              </span>
            </div>

            {/* Recipient & Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md bg-light-surface border border-light-outline-variant rounded p-gutter-md">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary">خریدار و تحویل‌گیرنده</span>
                <span className="font-title text-title-md text-light-on-surface">
                  {order.addressSnapshot?.recipient || order.customerSnapshot?.name || user?.name || 'مشتری کیک‌لب'}
                </span>
                <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right">
                  {order.addressSnapshot?.phone || order.customerSnapshot?.phone || user?.phone || ''}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary">نشانی مقصد و شیوه ارسال</span>
                {order.addressSnapshot ? (
                  <p className="font-body text-body-sm text-light-on-surface">
                    {order.addressSnapshot.city} — {order.addressSnapshot.addressLine}
                  </p>
                ) : (
                  <p className="font-body text-body-sm text-light-on-surface">
                    {order.notes || 'ثبت‌شده در سیستم سفارش‌های جورچین'}
                  </p>
                )}
              </div>
            </div>

            {/* Items */}
            {Array.isArray(order.items) && order.items.length > 0 ? (
              <div className="flex flex-col divide-y divide-light-outline-variant">
                {order.items.map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="py-3 flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <img
                        src={item.img || '/images/hero_jordan_bred.jpg'}
                        alt={item.title}
                        className="w-14 h-14 rounded-sm object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                      />
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          <bdi dir="ltr">{item.title}</bdi>
                        </span>
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right">
                          EU {item.size} • QTY {item.qty || 1}
                        </span>
                      </div>
                    </div>
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums shrink-0">
                      {formatToman((item.priceNumeric || 0) * (item.qty || 1))}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Actions Footer */}
        <div className="res-card flex flex-wrap items-center justify-between gap-gutter-sm">
          {isSuccessFlow ? (
            <>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  to="/profile?tab=orders"
                  className="kl-press inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    receipt_long
                  </span>
                  <span>پیگیری سفارش در پروفایل</span>
                </Link>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-gutter-xs border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest px-gutter-lg py-3 rounded font-label text-label-md text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    print
                  </span>
                  <span>چاپ رسید سفارش</span>
                </button>
              </div>
              <Link
                to="/"
                className="font-label text-label-md text-light-on-surface hover:text-light-primary"
              >
                بازگشت به صفحه اصلی کیک‌لب ←
              </Link>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  to={orderKey ? `/payment/${encodeURIComponent(orderKey)}` : '/payment'}
                  className="kl-press inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    refresh
                  </span>
                  <span>تلاش مجدد و انتخاب روش پرداخت</span>
                </Link>
                <Link
                  to="/order"
                  className="inline-flex items-center gap-gutter-xs border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest px-gutter-lg py-3 rounded font-label text-label-md text-light-on-surface"
                >
                  <span>بازگشت به صفحه سفارش</span>
                </Link>
              </div>
              <Link
                to="/cart"
                className="font-label text-label-md text-light-on-surface hover:text-light-primary"
              >
                مشاهده سبد خرید ←
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
