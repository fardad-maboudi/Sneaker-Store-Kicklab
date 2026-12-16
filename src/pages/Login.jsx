import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useAuth } from '@/hooks/useAuth';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function Login() {
  const { isAuthenticated, requestCustomerOtp, loginWithOtp, loginWithPassword, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/profile';

  const [mode, setMode] = useState('otp'); // 'otp' | 'password'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');
  const pageRef = useRef(null);
  const tagRef = useRef(null);
  const cardRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(cardRef.current, {
          opacity: 0,
          y: 22,
          scale: 0.97,
          duration: 0.54,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        });
        gsap.from('.login-field', {
          opacity: 0,
          y: 12,
          duration: 0.4,
          stagger: 0.06,
          delay: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(tagRef.current, 'MEMBER ACCESS // KICKLAB ID', {
          duration: 0.5,
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set([cardRef.current, '.login-field'], { opacity: 1, y: 0, scale: 1 });
      });
    },
    { scope: pageRef },
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError('لطفاً شماره موبایل خود را وارد کنید.');
      return;
    }
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    const res = await requestCustomerOtp(phone.trim());
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setOtpSent(true);
    setInfoMsg('کد تایید پیامکی ارسال شد.');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setError('لطفاً کد تایید را وارد کنید.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await loginWithOtp({
      phone: phone.trim(),
      otpCode: otpCode.trim(),
      fullName: name.trim(),
    });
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
    const res = await loginWithPassword({ phone: phone.trim(), password });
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
      className="py-gutter-xl lg:py-section bg-light-surface-container-low min-h-[calc(100vh-16rem)] flex items-center"
    >
      <div className="max-w-[1360px] w-full mx-auto px-gutter-md lg:px-gutter-xl">
        <div
          ref={cardRef}
          className="max-w-md mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              MEMBER ACCESS // KICKLAB ID
            </span>
            <h1 className="font-display text-display-md-mobile lg:text-headline-lg text-light-on-surface">
              ورود به حساب کاربری
            </h1>
            <p className="font-body text-body-sm text-light-secondary text-pretty">
              برای مشاهده پروفایل، پیگیری سفارش‌ها و دسترسی به دراپ‌های ویژه وارد شوید.
            </p>
          </div>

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
              کد یک‌بارمصرف (OTP)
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
              شماره و رمز عبور
            </button>
          </div>

          {mode === 'otp' ? (
            <form
              onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp}
              className="flex flex-col gap-gutter-md"
            >
              <div className="login-field flex flex-col gap-gutter-xs">
                <label htmlFor="login-phone" className="font-label text-label-md text-light-on-surface">
                  شماره موبایل
                </label>
                <input
                  id="login-phone"
                  type="tel"
                  required
                  dir="ltr"
                  disabled={otpSent}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="09124802210"
                  className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface disabled:opacity-60 focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              {otpSent ? (
                <>
                  <div className="login-field flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-otp" className="font-label text-label-md text-light-on-surface">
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
                      id="login-otp"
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
                      className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="login-field flex flex-col gap-gutter-xs">
                    <label htmlFor="login-name" className="font-label text-label-md text-light-on-surface">
                      نام و نام خانوادگی (اختیاری)
                    </label>
                    <input
                      id="login-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثلاً: آرمان کریمی"
                      className="w-full bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>
                </>
              ) : null}

              {infoMsg ? (
                <p className="font-label text-label-sm text-success">{infoMsg}</p>
              ) : null}

              {error ? (
                <p role="alert" className="kl-shake font-label text-label-sm text-light-error">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="login-field kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3 rounded font-label text-label-lg disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'لطفاً صبر کنید...'
                    : otpSent
                      ? 'تایید و ورود به کیک‌لب'
                      : 'ارسال کد تایید'}
                </span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  login
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-gutter-md">
              <div className="login-field flex flex-col gap-gutter-xs">
                <label htmlFor="login-phone-pw" className="font-label text-label-md text-light-on-surface">
                  شماره موبایل
                </label>
                <input
                  id="login-phone-pw"
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="09124802210"
                  className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="login-field flex flex-col gap-gutter-xs">
                <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                  رمز عبور
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              {error ? (
                <p role="alert" className="kl-shake font-label text-label-sm text-light-error">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="login-field kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3 rounded font-label text-label-lg disabled:opacity-60"
              >
                <span>{submitting ? 'در حال ورود...' : 'ورود به کیک‌لب'}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  login
                </span>
              </button>
            </form>
          )}

          <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-light-secondary">
            <button
              type="button"
              onClick={() => {
                login({ name: 'آرمان کریمی', phone: '09124802210' });
                navigate(redirectTo, { replace: true });
              }}
              className="font-label text-label-sm text-light-secondary hover:text-light-primary"
            >
              ورود مهمان (دمو)
            </button>
            <Link to="/" className="font-label text-label-sm text-light-on-surface hover:text-light-primary">
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
