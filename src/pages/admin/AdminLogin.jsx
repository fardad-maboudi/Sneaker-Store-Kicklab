import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { gsap, REDUCED_MOTION_QUERY } from '@/lib/motion';

export default function AdminLogin() {
  const {
    isAdminAuthenticated,
    requestStaffOtp,
    loginAdminWithOtp,
    loginAdminWithPassword,
    loginDemoAdmin,
  } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [mode, setMode] = useState('otp'); // 'otp' | 'password'
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');

  const pageRef = useRef(null);
  const cardRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(cardRef.current, {
          opacity: 0,
          y: 18,
          scale: 0.98,
          duration: 0.45,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        });
      });
      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set(cardRef.current, { opacity: 1, y: 0, scale: 1 });
      });
    },
    { scope: pageRef },
  );

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAdminAuthenticated, navigate, redirectTo]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError('لطفاً شماره موبایل مدیر را وارد کنید.');
      return;
    }
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    const res = await requestStaffOtp(phone.trim());
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setOtpSent(true);
    setInfoMsg('کد تایید به شماره موبایل شما ارسال شد.');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setError('لطفاً کد تایید ارسال‌شده را وارد کنید.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await loginAdminWithOtp(phone.trim(), otpCode.trim());
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) {
      setError('لطفاً شماره موبایل و رمز عبور را وارد کنید.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await loginAdminWithPassword(phone.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <section
      ref={pageRef}
      className="flex-1 flex items-center justify-center py-gutter-xl px-gutter-md lg:px-gutter-xl"
    >
      <div
        ref={cardRef}
        className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-0.5 rounded-sm">
              ورود مدیر فروشگاه
            </span>
            <span className="font-mono text-mono-sm text-light-secondary">JOORCHIN STAFF</span>
          </div>
          <h1 className="font-display text-display-md-mobile lg:text-headline-lg text-light-on-surface">
            ورود به پنل مدیریت کیک‌لب
          </h1>
          <p className="font-body text-body-sm text-light-secondary text-pretty">
            با شماره موبایل مدیر ثبت‌شده در جورچین (کد یک‌بارمصرف یا رمز عبور) وارد شوید.
          </p>
        </div>

        {/* Auth Method Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-light-surface-container-low rounded border border-light-outline-variant">
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setError('');
              setInfoMsg('');
            }}
            className={`py-2 rounded font-label text-label-sm transition-colors ${
              mode === 'otp'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-secondary hover:text-light-on-surface'
            }`}
          >
            ورود با کد پیامکی (OTP)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('password');
              setError('');
              setInfoMsg('');
            }}
            className={`py-2 rounded font-label text-label-sm transition-colors ${
              mode === 'password'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-secondary hover:text-light-on-surface'
            }`}
          >
            ورود با رمز عبور
          </button>
        </div>

        {mode === 'otp' ? (
          <form
            onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp}
            className="flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="admin-phone-otp" className="font-label text-label-md text-light-on-surface">
                شماره موبایل مدیر
              </label>
              <input
                id="admin-phone-otp"
                type="tel"
                dir="ltr"
                required
                disabled={otpSent}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError('');
                }}
                placeholder="09120000000"
                className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface disabled:opacity-60 focus:outline-none focus:border-light-primary"
              />
            </div>

            {otpSent ? (
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <label htmlFor="admin-otp-code" className="font-label text-label-md text-light-on-surface">
                    کد تایید پیامکی
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode('');
                      setInfoMsg('');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    تغییر شماره
                  </button>
                </div>
                <input
                  id="admin-otp-code"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  required
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="123456"
                  className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>
            ) : null}

            {infoMsg ? (
              <p className="font-label text-label-sm text-success">{infoMsg}</p>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="bg-light-error-container text-light-on-error-container px-3 py-2 rounded font-label text-label-sm"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary py-3 rounded font-label text-label-lg transition-colors disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'در حال ارتباط...'
                  : otpSent
                    ? 'تایید کد و ورود به پنل'
                    : 'ارسال کد تایید مدیر'}
              </span>
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="admin-phone-pass" className="font-label text-label-md text-light-on-surface">
                شماره موبایل مدیر
              </label>
              <input
                id="admin-phone-pass"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError('');
                }}
                placeholder="09120000000"
                className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="admin-password" className="font-label text-label-md text-light-on-surface">
                رمز عبور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full text-left bg-light-surface border border-light-outline-variant rounded pl-gutter-md pr-10 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-secondary hover:text-light-on-surface p-1"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="bg-light-error-container text-light-on-error-container px-3 py-2 rounded font-label text-label-sm"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary py-3 rounded font-label text-label-lg transition-colors disabled:opacity-60"
            >
              <span>{submitting ? 'در حال بررسی...' : 'ورود به پنل مدیریت'}</span>
            </button>
          </form>
        )}

        <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-light-secondary">
          <button
            type="button"
            onClick={() => {
              loginDemoAdmin();
              navigate(redirectTo, { replace: true });
            }}
            className="font-label text-label-sm text-light-secondary hover:text-light-primary"
          >
            پیش‌نمایش آفلاین پنل (بدون سرور)
          </button>
          <Link to="/" className="font-label text-label-sm text-light-on-surface hover:text-light-primary">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </section>
  );
}
