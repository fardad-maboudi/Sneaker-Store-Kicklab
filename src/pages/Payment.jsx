import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import CheckoutStepper from '@/components/checkout/CheckoutStepper';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import {
  DESTINATION_BANK_INFO,
  ECOMMERCE_GATEWAYS,
  formatToman,
  submitGatewayRedirect,
} from '@/lib/joorchin-payment';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function Payment() {
  const { orderId: paramOrderId } = useParams();
  const [searchParams] = useSearchParams();
  const queryOrderId = searchParams.get('orderId');
  const requestedOrderId = paramOrderId || queryOrderId;

  const {
    user,
    orders,
    fetchOrderById,
    placeOrder,
    payExistingOrder,
    updateOrderStatus,
  } = useAuth();
  const {
    checkoutDraft,
    setActiveOrder,
    setLastPaymentResult,
    clearCart,
    syncCartWithServer,
  } = useCart();
  const navigate = useNavigate();

  const pageRef = useRef(null);
  const markerRef = useRef(null);

  const [order, setOrder] = useState(() => checkoutDraft.activeOrder || null);
  const [loadingOrder, setLoadingOrder] = useState(Boolean(requestedOrderId));

  const [selectedGatewayId, setSelectedGatewayId] = useState('cardtocard');

  const [trackingCode, setTrackingCode] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [copiedCard, setCopiedCard] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Load existing order from Joorchin plugins/ecommerce/orders/:id if orderId is in URL
  useEffect(() => {
    let cancelled = false;
    async function resolveOrder() {
      if (requestedOrderId) {
        setLoadingOrder(true);
        const fetched = await fetchOrderById(requestedOrderId);
        if (!cancelled) {
          if (fetched) {
            setOrder((prev) => ({
              ...(prev && (prev._id === fetched._id || prev.id === fetched.id) ? prev : {}),
              ...fetched,
              isDraftCheckout: false,
            }));
          }
          setLoadingOrder(false);
        }
        return;
      }

      if (!checkoutDraft.activeOrder && orders.length > 0) {
        const latestPending = orders.find((o) => o.statusCode === 'pending') || orders[0];
        if (!cancelled && latestPending) setOrder(latestPending);
      }
      if (!cancelled) setLoadingOrder(false);
    }

    resolveOrder();
    return () => {
      cancelled = true;
    };
  }, [requestedOrderId, checkoutDraft.activeOrder, fetchOrderById, orders]);

  const manualGateways = useMemo(
    () => ECOMMERCE_GATEWAYS.filter((g) => g.kind === 'manual'),
    [],
  );

  const onlineGateways = useMemo(
    () => ECOMMERCE_GATEWAYS.filter((g) => g.kind !== 'manual'),
    [],
  );

  const selectedGateway = useMemo(
    () => ECOMMERCE_GATEWAYS.find((g) => g.id === selectedGatewayId) || ECOMMERCE_GATEWAYS[0],
    [selectedGatewayId],
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.pay-panel', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(markerRef.current, '03 // SECURE CHECKOUT & GATEWAY', {
          duration: 0.48,
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.pay-panel', { opacity: 1, y: 0 });
      });
    },
    { scope: pageRef },
  );

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(DESTINATION_BANK_INFO.cardNumber.replace(/-/g, ''));
      setCopiedCard(true);
      window.setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePaySubmit = async (e) => {
    e?.preventDefault?.();
    if (!order) return;

    setPaymentError('');

    if (selectedGatewayId === 'cardtocard' && (!trackingCode.trim() || trackingCode.trim().length < 4)) {
      setPaymentError('لطفاً شماره پیگیری یا مرجع تراکنش کارت‌به‌کارت را (حداقل ۴ رقم) وارد کنید.');
      return;
    }

    setSubmitting(true);

    const isManual = selectedGatewayId === 'cardtocard' || selectedGatewayId === 'cod';
    const paymentMethod = isManual ? selectedGatewayId : 'online';
    const callbackUrl = `${window.location.origin}/payment/result?gateway=${encodeURIComponent(
      selectedGatewayId,
    )}&method=${encodeURIComponent(paymentMethod)}`;

    let res;
    if (order.isDraftCheckout) {
      await syncCartWithServer();
      const notesWithPayment = [
        order.notes,
        selectedGatewayId === 'cardtocard'
          ? `روش پرداخت: کارت به کارت | کد پیگیری: ${trackingCode.trim()}${
              cardLast4.trim() ? ` | ۴ رقم کارت: ${cardLast4.trim()}` : ''
            }`
          : selectedGatewayId === 'cod'
            ? 'روش پرداخت: پرداخت در محل'
            : `درگاه پرداخت: ${selectedGateway.nameFa}`,
      ]
        .filter(Boolean)
        .join(' | ');

      res = await placeOrder({
        shippingMethodId: order.shippingMethodId,
        pickupLocationId: order.pickupLocationId,
        addressSnapshot: order.addressSnapshot,
        shippingMethod: order.shippingMethod,
        paymentMethod,
        gateway: selectedGatewayId,
        callbackUrl,
        notes: notesWithPayment,
        trackingCode: trackingCode.trim(),
        cardLast4: cardLast4.trim(),
      });
    } else {
      const existingOrderKey = order._id || order.id;
      res = await payExistingOrder(existingOrderKey, {
        paymentMethod,
        gateway: selectedGatewayId,
        callbackUrl: `${callbackUrl}&orderId=${encodeURIComponent(existingOrderKey)}`,
        ...(trackingCode.trim() ? { trackingCode: trackingCode.trim() } : {}),
        ...(cardLast4.trim() ? { cardLast4: cardLast4.trim() } : {}),
      });
    }

    if (!res.ok) {
      setSubmitting(false);
      setPaymentError(
        res.error ||
          'ثبت پرداخت با خطا مواجه شد. لطفاً از فعال بودن حساب کاربری و موجودی محصول در پلاگین فروشگاهی اطمینان حاصل کنید.',
      );
      return;
    }

    const finalOrder = res.order || order;
    const orderKey = finalOrder._id || finalOrder.orderNumber || finalOrder.id;

    // Online gateway redirect (GET checkoutUrl or POST form)
    if (res.checkoutUrl || res.redirect) {
      setActiveOrder(finalOrder);
      setLastPaymentResult({
        outcome: 'pending',
        method: 'online',
        gatewayId: selectedGatewayId,
        gatewayNameFa: selectedGateway.nameFa,
        authority: res.payment?.authority || res.raw?.authority,
        amount: finalOrder.totalNumeric || order.totalNumeric,
        totalFormatted: finalOrder.total || order.total,
        order: finalOrder,
        timestamp: new Date().toISOString(),
      });

      const redirected = submitGatewayRedirect(res);
      if (!redirected) {
        setSubmitting(false);
        setPaymentError('نشانی انتقال به درگاه بانکی از سرور دریافت نشد.');
      }
      return;
    }

    // Immediate manual / confirmed checkout outcome
    const outcome =
      selectedGatewayId === 'cardtocard'
        ? 'awaiting_approval'
        : selectedGatewayId === 'cod'
          ? 'paid_cod'
          : 'paid';

    setActiveOrder(finalOrder);
    setLastPaymentResult({
      outcome,
      method: paymentMethod,
      gatewayId: selectedGatewayId,
      gatewayNameFa: selectedGateway.nameFa,
      trackingCode: trackingCode.trim() || res.payment?.trackingCode || res.payment?.refId,
      cardPan: cardLast4.trim() ? `****-****-****-${cardLast4.trim()}` : undefined,
      amount: finalOrder.totalNumeric || order.totalNumeric,
      totalFormatted: finalOrder.total || order.total || formatToman(order.totalNumeric),
      order: finalOrder,
      timestamp: new Date().toISOString(),
    });
    await clearCart();
    setSubmitting(false);
    navigate(
      `/payment/result?orderId=${encodeURIComponent(orderKey)}&method=${encodeURIComponent(
        selectedGatewayId,
      )}&status=${selectedGatewayId === 'cardtocard' ? 'pending' : 'OK'}`,
    );
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    const orderKey = order._id || order.orderNumber || order.id;
    setSubmitting(true);
    const updatedOrder = !order.isDraftCheckout
      ? await updateOrderStatus(orderKey, {
          status: 'cancelled',
          notes: [order.notes, 'لغو پرداخت توسط خریدار'].filter(Boolean).join(' | '),
        })
      : { ...order, statusCode: 'cancelled' };
    setLastPaymentResult({
      outcome: 'cancelled',
      method: selectedGatewayId,
      gatewayId: selectedGatewayId,
      gatewayNameFa: selectedGateway?.nameFa || 'درگاه پرداخت',
      amount: order.totalNumeric,
      totalFormatted: order.total || formatToman(order.totalNumeric),
      order: updatedOrder,
      timestamp: new Date().toISOString(),
    });
    setSubmitting(false);
    navigate(
      `/payment/result?orderId=${encodeURIComponent(orderKey)}&status=NOK&gateway=${encodeURIComponent(
        selectedGatewayId,
      )}`,
    );
  };

  if (loadingOrder) {
    return (
      <div className="bg-light-surface-container-low min-h-[calc(100vh-14rem)]">
        <CheckoutStepper currentStep={3} />
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-secondary">
            در حال دریافت اطلاعات سفارش از پلاگین فروشگاهی جورچین...
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-light-surface-container-low min-h-[calc(100vh-14rem)]">
        <CheckoutStepper currentStep={3} />
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
              receipt_long
            </span>
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              سفارش فعالی برای پرداخت یافت نشد
            </h1>
            <p className="font-body text-body-md text-light-secondary max-w-md">
              ابتدا از سبد خرید وارد صفحه مشخصات و آدرس شوید تا پیش‌فاکتور سفارش آماده پرداخت شود.
            </p>
            <div className="flex flex-wrap gap-gutter-sm">
              <Link
                to="/cart"
                className="border border-light-outline-variant hover:border-light-on-surface px-gutter-lg py-2.5 rounded font-label text-label-md"
              >
                رفتن به سبد خرید
              </Link>
              <Link
                to="/order"
                className="bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2.5 rounded font-label text-label-md"
              >
                تکمیل مشخصات سفارش
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const orderDisplayNumber = order.isDraftCheckout ? 'CHECKOUT // READY' : order.orderNumber || order.id;
  const orderAmountFormatted = order.total || formatToman(order.totalNumeric);
  const isManual = selectedGatewayId === 'cardtocard' || selectedGatewayId === 'cod';

  return (
    <div ref={pageRef} className="bg-light-surface-container-low min-h-[calc(100vh-14rem)] pb-24 lg:pb-section">
      <CheckoutStepper currentStep={3} />

      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-lg lg:pt-gutter-xl flex flex-col gap-gutter-lg">
        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-1">
            <span ref={markerRef} dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
              03 // SECURE CHECKOUT &amp; GATEWAY
            </span>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              انتخاب روش پرداخت و تسویه سفارش
            </h1>
            <p className="font-body text-body-sm text-light-secondary">
              پرداخت از طریق پلاگین فروشگاهی جورچین با اتصال مستقیم به سفارش ثبت می‌شود.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span dir="ltr" className="font-mono text-mono-md bg-light-inverse-surface text-light-inverse-on-surface px-3 py-1.5 rounded-sm">
              {orderDisplayNumber}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Payment Methods Column */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Direct / Manual Methods */}
            <section className="pay-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    account_balance_wallet
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    روش‌های پرداخت مستقیم و فوری
                  </h2>
                </div>
                <span className="font-label text-label-sm bg-light-surface-container text-success px-2 py-0.5 rounded-sm">
                  فعال در پلاگین فروشگاهی
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {manualGateways.map((gw) => {
                  const selected = selectedGatewayId === gw.id;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => {
                        setSelectedGatewayId(gw.id);
                        setPaymentError('');
                      }}
                      className={`text-right rounded-md p-gutter-md border flex items-start justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface'
                      }`}
                    >
                      <div className="flex items-start gap-gutter-sm">
                        <span className="material-symbols-outlined text-title-lg text-light-primary mt-0.5" aria-hidden="true">
                          {gw.id === 'cod' ? 'local_atm' : 'credit_card'}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-title text-title-md text-light-on-surface">
                            {gw.nameFa}
                          </span>
                          <span className="font-body text-body-sm text-light-secondary">
                            {gw.id === 'cod'
                              ? 'تسویه با کارتخوان سیار یا نقد هنگام تحویل بسته'
                              : 'انتقال مستقیم کارت‌به‌کارت و ثبت کد پیگیری تراکنش'}
                          </span>
                        </div>
                      </div>
                      <span className="font-label text-label-sm bg-light-surface-container text-success px-2 py-0.5 rounded-sm shrink-0">
                        فعال
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Card-to-card instructions & receipt fields */}
              {selectedGatewayId === 'cardtocard' ? (
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-label-sm text-light-secondary">
                        شماره کارت مقصد ({DESTINATION_BANK_INFO.bankName})
                      </span>
                      <span dir="ltr" className="font-mono text-title-lg text-light-on-surface tracking-wider">
                        {DESTINATION_BANK_INFO.cardNumber}
                      </span>
                      <span className="font-body text-body-sm text-light-secondary">
                        به نام: {DESTINATION_BANK_INFO.owner}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyCard}
                      className="self-start sm:self-center inline-flex items-center gap-1.5 border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest px-3 py-2 rounded font-label text-label-sm"
                    >
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        {copiedCard ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedCard ? 'کپی شد' : 'کپی شماره کارت'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <div className="flex flex-col gap-1">
                      <label htmlFor="pay-tracking" className="font-label text-label-sm text-light-on-surface">
                        کد پیگیری / شماره مرجع تراکنش (الزامی)
                      </label>
                      <input
                        id="pay-tracking"
                        type="text"
                        dir="ltr"
                        value={trackingCode}
                        onChange={(e) => setTrackingCode(e.target.value)}
                        placeholder="مثلاً 84920144"
                        className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="pay-card4" className="font-label text-label-sm text-light-on-surface">
                        ۴ رقم آخر کارت مبدا (اختیاری)
                      </label>
                      <input
                        id="pay-card4"
                        type="text"
                        maxLength={4}
                        inputMode="numeric"
                        dir="ltr"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="1234"
                        className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {selectedGatewayId === 'cod' ? (
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-lg text-light-primary mt-0.5" aria-hidden="true">
                    info
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface">
                    در روش پرداخت در محل، هزینه سفارش هم‌زمان با تحویل و بررسی فیزیکی پلمب جعبه توسط سفیر کیک‌لب دریافت می‌شود.
                  </p>
                </div>
              ) : null}
            </section>

            {/* Online Payment Gateways */}
            <section className="pay-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    public
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    درگاه‌های پرداخت آنلاین شتاب و اعتباری
                  </h2>
                </div>
                <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                  ECOMMERCE CHECKOUT GATEWAYS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
                {onlineGateways.map((gw) => {
                  const selected = selectedGatewayId === gw.id;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => {
                        setSelectedGatewayId(gw.id);
                        setPaymentError('');
                      }}
                      className={`text-right rounded-md p-gutter-md border flex flex-col justify-between gap-2 transition-colors duration-state-change ease-state-change ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          {gw.nameFa}
                        </span>
                        <span className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface">
                          آنلاین
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary uppercase">
                          {gw.id} • {gw.callbackMethod}
                        </span>
                        {gw.banks?.length > 0 ? (
                          <span className="font-body text-body-sm text-light-secondary truncate">
                            {gw.banks[0]}
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Sticky Order & Payment Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-md">
            <div className="pay-panel bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="border-b border-light-outline-variant pb-gutter-sm flex items-center justify-between">
                <h2 className="font-title text-title-lg text-light-on-surface">جزئیات فاکتور</h2>
                <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                  {orderDisplayNumber}
                </span>
              </div>

              {/* Customer & Address Summary */}
              <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-secondary">تحویل‌گیرنده:</span>
                  <span className="font-label text-label-md text-light-on-surface">
                    {order.addressSnapshot?.recipient || order.customerSnapshot?.name || user?.name || 'خریدار کیک‌لب'}
                  </span>
                </div>
                {order.addressSnapshot ? (
                  <p className="font-body text-body-sm text-light-secondary">
                    {order.addressSnapshot.city} — {order.addressSnapshot.addressLine}
                  </p>
                ) : order.notes ? (
                  <p className="font-body text-body-sm text-light-secondary line-clamp-2">
                    {order.notes}
                  </p>
                ) : null}
              </div>

              {/* Items */}
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {(order.items || []).map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="flex items-center justify-between gap-2 text-body-sm">
                    <span className="font-body text-light-on-surface truncate">
                      <bdi dir="ltr">{item.title}</bdi> ({item.qty || 1}×)
                    </span>
                    <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                      EU {item.size}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-light-outline-variant pt-gutter-sm flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface">مبلغ قابل پرداخت</span>
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  {orderAmountFormatted}
                </span>
              </div>

              {paymentError ? (
                <div role="alert" className="bg-light-error-container text-light-on-error-container p-3 rounded flex flex-col gap-2">
                  <p className="font-label text-label-sm">{paymentError}</p>
                  {!isManual ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGatewayId('cardtocard');
                        setPaymentError('');
                      }}
                      className="self-start font-label text-label-sm underline"
                    >
                      تغییر به پرداخت کارت‌به‌کارت
                    </button>
                  ) : null}
                </div>
              ) : null}

              <button
                type="button"
                disabled={submitting}
                onClick={handlePaySubmit}
                className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3.5 px-gutter-lg rounded font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'در حال ارتباط با سرور...'
                    : selectedGatewayId === 'cardtocard'
                      ? 'ثبت فیش کارت‌به‌کارت و نهایی‌سازی'
                      : selectedGatewayId === 'cod'
                        ? 'تایید سفارش با پرداخت در محل'
                        : `پرداخت آنلاین از طریق ${selectedGateway?.nameFa || 'درگاه'}`}
                </span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  lock
                </span>
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  to="/order"
                  className="font-label text-label-sm text-light-secondary hover:text-light-on-surface"
                >
                  ← ویرایش آدرس و ارسال
                </Link>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCancelOrder}
                  className="font-label text-label-sm text-light-error hover:underline"
                >
                  لغو پرداخت
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-light-secondary">قابل پرداخت</span>
          <span className="font-title text-title-md text-light-on-surface tabular-nums">
            {orderAmountFormatted}
          </span>
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={handlePaySubmit}
          className="kl-press inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-gutter-lg py-3 rounded font-label text-label-md disabled:opacity-60"
        >
          <span>{submitting ? 'لطفاً صبر کنید...' : 'تایید و پرداخت'}</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            lock
          </span>
        </button>
      </div>
    </div>
  );
}
