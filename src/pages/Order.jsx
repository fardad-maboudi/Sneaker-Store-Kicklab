import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import CheckoutStepper from '@/components/checkout/CheckoutStepper';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useStoreData } from '@/hooks/useStoreData';
import { getRecordId } from '@/lib/joorchin';
import {
  computeShippingCost,
  formatToman,
  getShippingMethod,
  SHIPPING_METHODS,
} from '@/lib/joorchin-payment';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

const EMPTY_ADDRESS_FORM = {
  title: 'منزل',
  recipient: '',
  phone: '',
  city: 'تهران',
  addressLine: '',
  postalCode: '',
  isDefault: false,
};

export default function Order() {
  const {
    user,
    isAuthenticated,
    addresses,
    requestCustomerOtp,
    loginWithOtp,
    loginWithPassword,
    login,
    updateProfile,
    refreshCustomerData,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useAuth();
  const {
    items,
    totalCount,
    totalPrice,
    serverCart,
    checkoutDraft,
    updateCheckoutDraft,
    setActiveOrder,
    syncCartWithServer,
  } = useCart();
  const { products, storefrontConfig } = useStoreData();
  const navigate = useNavigate();

  const pageRef = useRef(null);
  const markerRef = useRef(null);

  // Auth inline state when user isn't signed in yet
  const [authMode, setAuthMode] = useState('otp');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginName, setLoginName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authInfo, setAuthInfo] = useState('');
  const [authError, setAuthError] = useState('');

  // Profile inline edit
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Address CRUD inline state
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS_FORM);
  const [addrSaving, setAddrSaving] = useState(false);

  // Order submission state
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      refreshCustomerData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Resolve selected address ID cleanly
  const selectedAddress = useMemo(() => {
    if (addresses.length === 0) return null;
    if (checkoutDraft.selectedAddressId) {
      const found = addresses.find(
        (a) => a.id === checkoutDraft.selectedAddressId || a._id === checkoutDraft.selectedAddressId,
      );
      if (found) return found;
    }
    return addresses.find((a) => a.isDefault) || addresses[0];
  }, [addresses, checkoutDraft.selectedAddressId]);

  // Enrich items with Joorchin _id if available
  const orderItems = useMemo(
    () =>
      items.map((item) => {
        const rawId = String(item.productId || item.id || '');
        const match = products.find(
          (p) =>
            String(p._id) === rawId ||
            String(p.id) === rawId ||
            rawId.startsWith(`${p.id}-`) ||
            p.title === item.title,
        );
        return {
          ...item,
          _id: match?._id || item._id,
          ecommerceId: match?.ecommerceId || item.ecommerceId,
          productId: match?._id || item.productId || item.id,
          sku: match?.sku || item.sku || '',
          priceNumeric: match?.priceNumeric ?? item.priceNumeric ?? 0,
        };
      }),
    [items, products],
  );

  const itemsSubtotal = useMemo(
    () => orderItems.reduce((sum, i) => sum + (i.priceNumeric || 0) * (i.qty || 1), 0) || totalPrice,
    [orderItems, totalPrice],
  );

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
    Math.max(0, itemsSubtotal - discountNumeric),
    serverShippingMethods,
  );
  const payableTotal = Math.max(0, itemsSubtotal - discountNumeric) + shippingCost;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.order-card', {
          opacity: 0,
          y: 16,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(markerRef.current, '02 // CUSTOMER INFO & DELIVERY', {
          duration: 0.48,
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.order-card', { opacity: 1, y: 0 });
      });
    },
    { scope: pageRef },
  );

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!loginPhone.trim()) {
      setAuthError('لطفاً شماره موبایل خود را وارد کنید.');
      return;
    }
    setAuthError('');
    setAuthInfo('');
    setAuthSubmitting(true);
    const res = await requestCustomerOtp(loginPhone.trim());
    setAuthSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error);
      return;
    }
    setOtpSent(true);
    setAuthInfo('کد تایید به شماره موبایل شما ارسال شد.');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setAuthError('کد تایید پیامکی را وارد کنید.');
      return;
    }
    setAuthError('');
    setAuthSubmitting(true);
    const res = await loginWithOtp({
      phone: loginPhone.trim(),
      otpCode: otpCode.trim(),
      fullName: loginName.trim(),
    });
    setAuthSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!loginPhone.trim() || !loginPassword.trim()) {
      setAuthError('شماره موبایل و رمز عبور را وارد کنید.');
      return;
    }
    setAuthError('');
    setAuthSubmitting(true);
    const res = await loginWithPassword({
      phone: loginPhone.trim(),
      password: loginPassword,
    });
    setAuthSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    await updateProfile({
      name: profileName.trim() || user?.name,
      phone: profilePhone.trim() || user?.phone,
      email: profileEmail.trim() || user?.email,
    });
    setProfileSaving(false);
    setEditingProfile(false);
    setProfileSavedMsg('اطلاعات کاربری در جورچین بروزرسانی شد.');
    window.setTimeout(() => setProfileSavedMsg(''), 3000);
  };

  const openNewAddressForm = () => {
    setEditingAddrId(null);
    setAddrForm({
      ...EMPTY_ADDRESS_FORM,
      recipient: user?.name || '',
      phone: user?.phone || '',
      isDefault: addresses.length === 0,
    });
    setAddrFormOpen(true);
  };

  const openEditAddressForm = (addr) => {
    setEditingAddrId(addr.id);
    setAddrForm({
      title: addr.title || 'منزل',
      recipient: addr.recipient || '',
      phone: addr.phone || '',
      city: addr.city || 'تهران',
      addressLine: addr.addressLine || '',
      postalCode: addr.postalCode || '',
      isDefault: Boolean(addr.isDefault),
    });
    setAddrFormOpen(true);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!addrForm.title.trim() || !addrForm.addressLine.trim() || !addrForm.recipient.trim()) {
      return;
    }
    setAddrSaving(true);
    if (editingAddrId) {
      await updateAddress(editingAddrId, addrForm);
      updateCheckoutDraft({ selectedAddressId: editingAddrId });
    } else {
      const created = await addAddress(addrForm);
      if (created?.id || created?._id) {
        updateCheckoutDraft({ selectedAddressId: created._id || created.id });
      }
    }
    setAddrSaving(false);
    setAddrFormOpen(false);
    setEditingAddrId(null);
    setAddrForm(EMPTY_ADDRESS_FORM);
  };

  const handleProceedToPayment = async () => {
    setSubmitError('');

    if (!isAuthenticated || !user) {
      setSubmitError('لطفاً ابتدا با شماره موبایل خود وارد شوید تا سفارش در حساب جورچین ثبت شود.');
      return;
    }

    if (!user.isServerSession) {
      setSubmitError(
        'برای ثبت نهایی سفارش در سرور جورچین و انتقال به پرداخت، لطفاً با کد پیامکی (OTP) یا رمز عبور وارد حساب کاربری شوید.',
      );
      return;
    }

    const isPickup = selectedShipping.kind === 'pickup' || selectedShipping.id === 'pickup';
    if (!isPickup && !selectedAddress) {
      setSubmitError('لطفاً یک آدرس تحویل انتخاب یا ثبت کنید.');
      setAddrFormOpen(true);
      return;
    }

    setSubmittingOrder(true);

    const syncRes = await syncCartWithServer();
    if (!syncRes.ok) {
      setSubmittingOrder(false);
      setSubmitError(
        syncRes.missingCount > 0
          ? 'برخی از محصولات سبد خرید هنوز به کاتالوگ پلاگین فروشگاهی (ecommerce) منتقل نشده‌اند. ابتدا از پنل مدیریت یا migrate.mjs محصولات را همگام‌سازی کنید.'
          : syncRes.error || 'همگام‌سازی سبد خرید با سرور جورچین انجام نشد.',
      );
      return;
    }

    const addressSnapshot = isPickup
      ? {
          title: 'شوروم کیک‌لب',
          city: 'تهران',
          addressLine: 'تهران، خیابان فرشته، شوروم تخصصی کیک‌لب',
          recipient: user.name,
          phone: user.phone,
        }
      : selectedAddress;

    const addressSummaryText = isPickup
      ? 'تحویل حضوری از شوروم تهران (خیابان فرشته)'
      : `${selectedAddress.city} — ${selectedAddress.addressLine} | گیرنده: ${selectedAddress.recipient} (${selectedAddress.phone})${
          selectedAddress.postalCode ? ` | کد پستی: ${selectedAddress.postalCode}` : ''
        }`;

    const combinedNotes = [
      `شیوه ارسال: ${selectedShipping.title}`,
      `نشانی تحویل: ${addressSummaryText}`,
      checkoutDraft.notes?.trim() ? `توضیحات خریدار: ${checkoutDraft.notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const pendingCheckout = {
      id: 'NEW-CHECKOUT',
      orderNumber: 'در انتظار انتخاب روش پرداخت',
      items: orderItems,
      subtotalNumeric: itemsSubtotal,
      discountNumeric,
      shippingCostNumeric: shippingCost,
      totalNumeric: payableTotal,
      total: formatToman(payableTotal),
      shippingMethod: selectedShipping.id,
      shippingMethodId: selectedShipping.isServerMethod ? selectedShipping.id : undefined,
      pickupLocationId: selectedShipping.pickupLocationId || undefined,
      shippingTitle: selectedShipping.title,
      customerSnapshot: {
        id: user.id,
        customerId: user.customerId,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
      addressSnapshot,
      notes: combinedNotes,
      userNotes: checkoutDraft.notes?.trim() || '',
      isDraftCheckout: true,
    };

    setActiveOrder(pendingCheckout);
    setSubmittingOrder(false);
    navigate('/payment');
  };

  if (items.length === 0) {
    return (
      <div className="bg-light-surface-container-low min-h-[calc(100vh-14rem)]">
        <CheckoutStepper currentStep={2} />
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
              shopping_bag
            </span>
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              سبد خرید شما خالی است
            </h1>
            <p className="font-body text-body-md text-light-secondary max-w-md">
              برای تکمیل اطلاعات ارسال و ثبت سفارش، ابتدا حداقل یک کتونی به سبد خرید خود اضافه کنید.
            </p>
            <div className="flex flex-wrap gap-gutter-sm">
              <Link
                to="/cart"
                className="border border-light-outline-variant hover:border-light-on-surface px-gutter-lg py-2.5 rounded font-label text-label-md text-light-on-surface"
              >
                بازگشت به سبد خرید
              </Link>
              <Link
                to="/category"
                className="bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2.5 rounded font-label text-label-md"
              >
                مشاهده محصولات
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="bg-light-surface-container-low min-h-[calc(100vh-14rem)] pb-24 lg:pb-section">
      <CheckoutStepper currentStep={2} />

      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-lg lg:pt-gutter-xl flex flex-col gap-gutter-lg">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-1">
            <span ref={markerRef} dir="ltr" className="font-mono text-mono-sm text-light-primary text-right">
              02 // CUSTOMER INFO &amp; DELIVERY
            </span>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              اطلاعات خریدار و آدرس تحویل سفارش
            </h1>
            <p className="font-body text-body-sm text-light-secondary">
              مشخصات حساب کاربری و نشانی ثبت‌شده شما مستقیماً به پروفایل جورچین متصل است.
            </p>
          </div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface hover:text-light-primary shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              arrow_forward
            </span>
            <span>بازگشت به سبد خرید</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Main Column: User Info + Addresses + Shipping */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* 1. CUSTOMER IDENTITY SECTION */}
            <section className="order-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    badge
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    ۱. اطلاعات خریدار
                  </h2>
                </div>
                {isAuthenticated && user ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!editingProfile) {
                        setProfileName(user.name || '');
                        setProfilePhone(user.phone || '');
                        setProfileEmail(user.email || '');
                      }
                      setEditingProfile((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      {editingProfile ? 'close' : 'edit'}
                    </span>
                    <span>{editingProfile ? 'انصراف' : 'ویرایش مشخصات'}</span>
                  </button>
                ) : null}
              </div>

              {!isAuthenticated || !user ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="font-body text-body-sm text-light-on-surface">
                      برای نمایش اطلاعات حساب و آدرس‌های ذخیره‌شده از سرور جورچین، شماره موبایل خود را تایید کنید.
                    </p>
                    <Link
                      to="/login"
                      state={{ from: '/order' }}
                      className="font-label text-label-sm text-light-primary hover:underline shrink-0"
                    >
                      صفحه ورود کامل ←
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-light-surface-container-low rounded border border-light-outline-variant max-w-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('otp');
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className={`py-2 rounded font-label text-label-sm ${
                        authMode === 'otp'
                          ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                          : 'text-light-secondary'
                      }`}
                    >
                      کد پیامکی (OTP)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('password');
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className={`py-2 rounded font-label text-label-sm ${
                        authMode === 'password'
                          ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                          : 'text-light-secondary'
                      }`}
                    >
                      رمز عبور
                    </button>
                  </div>

                  {authMode === 'otp' ? (
                    <form
                      onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
                    >
                      <div className="flex flex-col gap-1">
                        <label htmlFor="ord-login-phone" className="font-label text-label-sm text-light-on-surface">
                          شماره موبایل
                        </label>
                        <input
                          id="ord-login-phone"
                          type="tel"
                          dir="ltr"
                          required
                          disabled={otpSent}
                          value={loginPhone}
                          onChange={(e) => setLoginPhone(e.target.value)}
                          placeholder="09124802210"
                          className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md disabled:opacity-60 focus:outline-none focus:border-light-on-surface"
                        />
                      </div>

                      {otpSent ? (
                        <>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <label htmlFor="ord-login-otp" className="font-label text-label-sm text-light-on-surface">
                                کد تایید پیامکی
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setOtpSent(false);
                                  setOtpCode('');
                                }}
                                className="font-label text-label-sm text-light-primary hover:underline"
                              >
                                تغییر شماره
                              </button>
                            </div>
                            <input
                              id="ord-login-otp"
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              required
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value)}
                              placeholder="123456"
                              className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                            />
                          </div>
                          <div className="sm:col-span-2 flex flex-col gap-1">
                            <label htmlFor="ord-login-name" className="font-label text-label-sm text-light-on-surface">
                              نام و نام خانوادگی
                            </label>
                            <input
                              id="ord-login-name"
                              type="text"
                              value={loginName}
                              onChange={(e) => setLoginName(e.target.value)}
                              placeholder="نام تحویل‌گیرنده سفارش"
                              className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                            />
                          </div>
                        </>
                      ) : null}

                      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm">
                        <button
                          type="submit"
                          disabled={authSubmitting}
                          className="kl-press bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2.5 rounded font-label text-label-md disabled:opacity-60"
                        >
                          {authSubmitting
                            ? 'لطفاً صبر کنید...'
                            : otpSent
                              ? 'تایید کد و ادامه'
                              : 'ارسال کد تایید'}
                        </button>
                        <button
                          type="button"
                          onClick={() => login({ name: 'آرمان کریمی', phone: '09124802210' })}
                          className="font-label text-label-sm text-light-secondary hover:text-light-primary"
                        >
                          ورود سریع مهمان (دمو)
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handlePasswordLogin} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div className="flex flex-col gap-1">
                        <label htmlFor="ord-pw-phone" className="font-label text-label-sm text-light-on-surface">
                          شماره موبایل
                        </label>
                        <input
                          id="ord-pw-phone"
                          type="tel"
                          dir="ltr"
                          required
                          value={loginPhone}
                          onChange={(e) => setLoginPhone(e.target.value)}
                          placeholder="09124802210"
                          className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor="ord-pw-pass" className="font-label text-label-sm text-light-on-surface">
                          رمز عبور
                        </label>
                        <input
                          id="ord-pw-pass"
                          type="password"
                          dir="ltr"
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm">
                        <button
                          type="submit"
                          disabled={authSubmitting}
                          className="kl-press bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2.5 rounded font-label text-label-md disabled:opacity-60"
                        >
                          {authSubmitting ? 'در حال ورود...' : 'ورود به حساب کاربری'}
                        </button>
                        <button
                          type="button"
                          onClick={() => login({ name: 'آرمان کریمی', phone: '09124802210' })}
                          className="font-label text-label-sm text-light-secondary hover:text-light-primary"
                        >
                          ورود سریع مهمان (دمو)
                        </button>
                      </div>
                    </form>
                  )}

                  {authInfo ? <p className="font-label text-label-sm text-success">{authInfo}</p> : null}
                  {authError ? <p role="alert" className="font-label text-label-sm text-light-error">{authError}</p> : null}
                </div>
              ) : editingProfile ? (
                <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-prof-name" className="font-label text-label-sm text-light-on-surface">
                      نام و نام خانوادگی
                    </label>
                    <input
                      id="ord-prof-name"
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-prof-phone" className="font-label text-label-sm text-light-on-surface">
                      شماره موبایل
                    </label>
                    <input
                      id="ord-prof-phone"
                      type="text"
                      dir="ltr"
                      required
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-prof-email" className="font-label text-label-sm text-light-on-surface">
                      ایمیل
                    </label>
                    <input
                      id="ord-prof-email"
                      type="email"
                      dir="ltr"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>
                  <div className="md:col-span-3 flex justify-end gap-2">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="kl-press bg-light-primary text-light-on-primary px-gutter-lg py-2 rounded font-label text-label-md"
                    >
                      {profileSaving ? 'در حال ذخیره...' : 'ذخیره اطلاعات'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md bg-light-surface border border-light-outline-variant rounded p-gutter-md">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-secondary">نام خریدار</span>
                    <span className="font-title text-title-md text-light-on-surface">{user.name}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-secondary">شماره تماس</span>
                    <span dir="ltr" className="font-mono text-mono-md text-light-on-surface text-right">
                      {user.phone || '—'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-secondary">ایمیل / وضعیت عضویت</span>
                    <span dir="ltr" className="font-mono text-mono-sm text-light-on-surface text-right truncate">
                      {user.email || (user.isServerSession ? 'VERIFIED JOORCHIN ID' : 'GUEST SESSION')}
                    </span>
                  </div>
                </div>
              )}

              {profileSavedMsg ? (
                <p role="status" className="font-label text-label-sm text-success">
                  {profileSavedMsg}
                </p>
              ) : null}
            </section>

            {/* 2. DELIVERY ADDRESS SECTION */}
            <section className="order-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    location_on
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    ۲. آدرس تحویل سفارش ({addresses.length})
                  </h2>
                </div>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={openNewAddressForm}
                    className="inline-flex items-center gap-1 bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change ease-state-change"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      add
                    </span>
                    <span>افزودن آدرس جدید</span>
                  </button>
                ) : null}
              </div>

              {addrFormOpen ? (
                <form
                  onSubmit={handleAddressSubmit}
                  className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
                >
                  <div className="md:col-span-2 flex items-center justify-between">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {editingAddrId ? 'ویرایش آدرس انتخابی' : 'ثبت آدرس تحویل جدید'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setAddrFormOpen(false);
                        setEditingAddrId(null);
                      }}
                      className="font-label text-label-sm text-light-secondary hover:text-light-on-surface"
                    >
                      بستن
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-addr-title" className="font-label text-label-sm text-light-on-surface">
                      عنوان آدرس
                    </label>
                    <input
                      id="ord-addr-title"
                      type="text"
                      required
                      value={addrForm.title}
                      onChange={(e) => setAddrForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="مثلاً: منزل یا محل کار"
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-addr-city" className="font-label text-label-sm text-light-on-surface">
                      شهر مقصد
                    </label>
                    <input
                      id="ord-addr-city"
                      type="text"
                      required
                      value={addrForm.city}
                      onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-addr-recipient" className="font-label text-label-sm text-light-on-surface">
                      نام تحویل‌گیرنده
                    </label>
                    <input
                      id="ord-addr-recipient"
                      type="text"
                      required
                      value={addrForm.recipient}
                      onChange={(e) => setAddrForm((p) => ({ ...p, recipient: e.target.value }))}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-addr-phone" className="font-label text-label-sm text-light-on-surface">
                      شماره تماس تحویل‌گیرنده
                    </label>
                    <input
                      id="ord-addr-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={addrForm.phone}
                      onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                      className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="md:col-span-2 flex flex-col gap-1">
                    <label htmlFor="ord-addr-line" className="font-label text-label-sm text-light-on-surface">
                      نشانی کامل پستی
                    </label>
                    <input
                      id="ord-addr-line"
                      type="text"
                      required
                      value={addrForm.addressLine}
                      onChange={(e) => setAddrForm((p) => ({ ...p, addressLine: e.target.value }))}
                      placeholder="خیابان، کوچه، پلاک، طبقه، واحد"
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ord-addr-postal" className="font-label text-label-sm text-light-on-surface">
                      کد پستی (۱۰ رقمی)
                    </label>
                    <input
                      id="ord-addr-postal"
                      type="text"
                      dir="ltr"
                      value={addrForm.postalCode}
                      onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))}
                      placeholder="1965813411"
                      className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-md focus:outline-none focus:border-light-on-surface"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-md text-light-on-surface">
                      <input
                        type="checkbox"
                        checked={addrForm.isDefault}
                        onChange={(e) => setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))}
                        className="w-4 h-4 accent-light-primary"
                      />
                      <span>ثبت به‌عنوان آدرس پیش‌فرض</span>
                    </label>
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAddrFormOpen(false);
                        setEditingAddrId(null);
                      }}
                      className="border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 rounded font-label text-label-md"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      disabled={addrSaving}
                      className="kl-press bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2 rounded font-label text-label-md disabled:opacity-60"
                    >
                      {addrSaving ? 'در حال ثبت...' : editingAddrId ? 'ذخیره تغییرات آدرس' : 'ثبت آدرس و انتخاب'}
                    </button>
                  </div>
                </form>
              ) : null}

              {addresses.length === 0 ? (
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
                    add_location_alt
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">
                    هنوز آدرسی در پروفایل شما ثبت نشده است
                  </p>
                  <p className="font-body text-body-sm text-light-secondary">
                    برای ادامه ارسال سفارش، یک آدرس جدید ثبت کنید یا تحویل حضوری شوروم را انتخاب نمایید.
                  </p>
                  {isAuthenticated && !addrFormOpen ? (
                    <button
                      type="button"
                      onClick={openNewAddressForm}
                      className="mt-1 kl-press bg-light-primary text-light-on-primary px-gutter-lg py-2.5 rounded font-label text-label-md"
                    >
                      ثبت اولین آدرس تحویل
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddress?.id === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => updateCheckoutDraft({ selectedAddressId: addr.id })}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            updateCheckoutDraft({ selectedAddressId: addr.id });
                          }
                        }}
                        className={`cursor-pointer rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                          isSelected
                            ? 'bg-light-surface border-2 border-light-primary'
                            : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface'
                        }`}
                      >
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  isSelected
                                    ? 'border-light-primary bg-light-primary'
                                    : 'border-light-outline bg-light-surface'
                                }`}
                              >
                                {isSelected ? <span className="w-1.5 h-1.5 rounded-full bg-light-on-primary" /> : null}
                              </span>
                              <span className="font-title text-title-md text-light-on-surface">
                                {addr.title}
                              </span>
                              <span className="font-mono text-mono-sm text-light-secondary">
                                • {addr.city}
                              </span>
                            </div>

                            {addr.isDefault ? (
                              <span className="font-label text-label-sm bg-light-surface-container text-light-on-surface px-2 py-0.5 rounded-sm">
                                پیش‌فرض
                              </span>
                            ) : null}
                          </div>

                          <p className="font-body text-body-md text-light-on-surface text-pretty">
                            {addr.addressLine}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 text-light-secondary pt-1">
                            <span className="font-body text-body-sm">گیرنده: {addr.recipient}</span>
                            <span dir="ltr" className="font-mono text-mono-sm">
                              {addr.phone}
                            </span>
                            {addr.postalCode ? (
                              <span dir="ltr" className="font-mono text-mono-sm">
                                {addr.postalCode}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditAddressForm(addr)}
                              className="font-label text-label-sm text-light-on-surface hover:text-light-primary"
                            >
                              ویرایش
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              className="font-label text-label-sm text-light-secondary hover:text-light-error"
                            >
                              حذف
                            </button>
                          </div>
                          {!addr.isDefault ? (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(addr.id)}
                              className="font-label text-label-sm text-light-primary hover:underline"
                            >
                              انتخاب به‌عنوان پیش‌فرض
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 3. SHIPPING METHOD & ORDER NOTES */}
            <section className="order-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                  local_shipping
                </span>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  ۳. روش ارسال و توضیحات سفارش
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {availableShippingOptions.map((method) => {
                  const isSelected = selectedShipping.id === method.id;
                  const cost = computeShippingCost(
                    method.id,
                    Math.max(0, itemsSubtotal - discountNumeric),
                    serverShippingMethods,
                  );
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => updateCheckoutDraft({ shippingMethod: method.id })}
                      className={`text-right rounded-md p-gutter-md border flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                        isSelected
                          ? 'border-2 border-light-primary bg-light-surface'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface'
                      }`}
                    >
                      <div className="flex items-start gap-gutter-sm">
                        <span className="material-symbols-outlined text-title-lg text-light-primary mt-0.5" aria-hidden="true">
                          {method.icon}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-title text-title-md text-light-on-surface">
                              {method.title}
                            </span>
                            <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                              {method.code}
                            </span>
                          </div>
                          <span className="font-body text-body-sm text-light-secondary">
                            {method.eta} — {method.description}
                          </span>
                        </div>
                      </div>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums shrink-0">
                        {cost === 0 ? 'رایگان' : formatToman(cost)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1 pt-gutter-xs">
                <label htmlFor="ord-notes" className="font-label text-label-md text-light-on-surface">
                  یادداشت برای تیم ارسال و کارشناسی (اختیاری)
                </label>
                <textarea
                  id="ord-notes"
                  rows={2}
                  value={checkoutDraft.notes || ''}
                  onChange={(e) => updateCheckoutDraft({ notes: e.target.value })}
                  placeholder="مثلاً: ارسال بین ساعت ۱۶ تا ۲۰، بسته هدیه شود..."
                  className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface"
                />
              </div>
            </section>
          </div>

          {/* Sticky Order Review Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-md">
            <div className="order-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="border-b border-light-outline-variant pb-gutter-sm flex items-center justify-between">
                <h2 className="font-title text-title-lg text-light-on-surface">بررسی نهایی سفارش</h2>
                <span dir="ltr" className="font-mono text-mono-sm text-light-secondary">
                  {totalCount} PAIRS
                </span>
              </div>

              {/* Compact Items List */}
              <div className="flex flex-col gap-gutter-sm max-h-64 overflow-y-auto pl-1">
                {orderItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <img
                        src={item.img || '/images/hero_jordan_bred.jpg'}
                        alt={item.title}
                        className="w-12 h-12 rounded-sm object-cover bg-light-surface-container-low border border-light-outline-variant shrink-0"
                      />
                      <div className="min-w-0 flex flex-col">
                        <span className="font-label text-label-md text-light-on-surface truncate">
                          <bdi dir="ltr">{item.title}</bdi>
                        </span>
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right">
                          EU {item.size} × {item.qty}
                        </span>
                      </div>
                    </div>
                    <span className="font-label text-label-md text-light-on-surface tabular-nums shrink-0">
                      {formatToman((item.priceNumeric || 0) * (item.qty || 1))}
                    </span>
                  </div>
                ))}
              </div>

              {/* Selected Address Preview */}
              <div className="bg-light-surface border border-light-outline-variant rounded p-3 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary">خلاصه مقصد تحویل:</span>
                {selectedShipping.id === 'pickup' ? (
                  <span className="font-body text-body-sm text-light-on-surface">
                    تحویل حضوری از شوروم تهران (خیابان فرشته)
                  </span>
                ) : selectedAddress ? (
                  <>
                    <span className="font-label text-label-md text-light-on-surface">
                      {selectedAddress.title} • {selectedAddress.city}
                    </span>
                    <span className="font-body text-body-sm text-light-secondary">
                      {selectedAddress.addressLine}
                    </span>
                  </>
                ) : (
                  <span className="font-body text-body-sm text-warning">
                    آدرسی هنوز انتخاب نشده است
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-gutter-xs border-t border-light-outline-variant">
                <div className="flex items-center justify-between font-body text-body-md">
                  <span className="text-light-secondary">جمع کالاها</span>
                  <span className="tabular-nums text-light-on-surface">{formatToman(itemsSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between font-body text-body-md">
                  <span className="text-light-secondary">هزینه ارسال</span>
                  <span className="tabular-nums text-light-on-surface">
                    {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-title text-title-md text-light-on-surface">مبلغ قابل پرداخت</span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    {formatToman(payableTotal)}
                  </span>
                </div>
              </div>

              {submitError ? (
                <p role="alert" className="font-label text-label-sm bg-light-error-container text-light-on-error-container p-3 rounded">
                  {submitError}
                </p>
              ) : null}

              <button
                type="button"
                disabled={submittingOrder}
                onClick={handleProceedToPayment}
                className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3.5 px-gutter-lg rounded font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-60"
              >
                <span>
                  {submittingOrder ? 'در حال ثبت سفارش در جورچین...' : 'ثبت سفارش و انتخاب درگاه پرداخت'}
                </span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-light-secondary">قابل پرداخت</span>
          <span className="font-title text-title-md text-light-on-surface tabular-nums">
            {formatToman(payableTotal)}
          </span>
        </div>
        <button
          type="button"
          disabled={submittingOrder}
          onClick={handleProceedToPayment}
          className="kl-press inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-gutter-lg py-3 rounded font-label text-label-md disabled:opacity-60"
        >
          <span>{submittingOrder ? 'در حال ثبت...' : 'ادامه به پرداخت'}</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
      </div>
    </div>
  );
}
