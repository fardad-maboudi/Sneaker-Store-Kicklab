import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { ADMIN_DEMO_CREDENTIALS } from '@/lib/admin-auth-store';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function AdminLogin() {
  const { isAdminAuthenticated, loginAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [identifier, setIdentifier] = useState(ADMIN_DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(ADMIN_DEMO_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const pageRef = useRef(null);
  const cardRef = useRef(null);
  const tagRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(cardRef.current, {
          opacity: 0,
          y: 20,
          scale: 0.97,
          duration: 0.5,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        });
        return scrambleMonoElement(tagRef.current, 'ADMIN ACCESS // CONTROL TOWER', {
          duration: 0.48,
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = loginAdmin(identifier, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const fillDemo = () => {
    setIdentifier(ADMIN_DEMO_CREDENTIALS.email);
    setPassword(ADMIN_DEMO_CREDENTIALS.password);
    setError('');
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
            <span ref={tagRef} dir="ltr" className="font-mono text-mono-sm text-light-primary">
              ADMIN ACCESS // CONTROL TOWER
            </span>
            <span className="font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-2 py-0.5 rounded-sm">
              دسترسی مدیر
            </span>
          </div>
          <h1 className="font-display text-display-md-mobile lg:text-headline-lg text-light-on-surface">
            ورود به پنل مدیریت کیک‌لب
          </h1>
          <p className="font-body text-body-sm text-light-secondary text-pretty">
            برای مدیریت محصولات، رنگ‌بندی‌ها، موجودی سایزها، دسته‌بندی‌ها و کالکشن‌های کمیاب وارد شوید.
          </p>
        </div>

        {/* Demo Credentials Hint Box */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden="true">
                key
              </span>
              اطلاعات ورود دمو
            </span>
            <button
              type="button"
              onClick={fillDemo}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              تکمیل خودکار
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-mono-sm text-light-secondary" dir="ltr">
            <span>{ADMIN_DEMO_CREDENTIALS.email}</span>
            <span>{ADMIN_DEMO_CREDENTIALS.password}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="admin-identifier" className="font-label text-label-md text-light-on-surface">
              ایمیل یا نام کاربری مدیر
            </label>
            <input
              id="admin-identifier"
              type="text"
              dir="ltr"
              required
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError('');
              }}
              placeholder="admin@kicklab.ir"
              className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="admin-password" className="font-label text-label-md text-light-on-surface">
              رمز عبور مدیریت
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
                placeholder="••••••••••••"
                className="w-full text-left bg-light-surface border border-light-outline-variant rounded pl-gutter-md pr-10 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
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
              className="bg-light-error-container text-light-on-error-container px-3 py-2 rounded font-label text-label-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-title-sm shrink-0" aria-hidden="true">
                error
              </span>
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            className="kl-press w-full inline-flex items-center justify-center gap-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary py-3 rounded font-label text-label-lg transition-colors"
          >
            <span>ورود به کنسول مدیریت</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              admin_panel_settings
            </span>
          </button>
        </form>

        <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-light-secondary">
          <span className="font-body text-body-sm">نشست مجزا از حساب کاربری مشتریان</span>
          <Link to="/" className="font-label text-label-sm text-light-on-surface hover:text-light-primary">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </section>
  );
}
