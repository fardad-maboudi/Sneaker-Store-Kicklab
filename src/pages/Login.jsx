import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/profile';

  const [name, setName] = useState('آرمان کریمی');
  const [phoneOrEmail, setPhoneOrEmail] = useState('09124802210');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!phoneOrEmail.trim()) {
      setError('لطفاً شماره موبایل یا ایمیل خود را وارد کنید.');
      return;
    }
    const isEmail = phoneOrEmail.includes('@');
    login({
      name: name.trim() || 'آرمان کریمی',
      phone: isEmail ? '09124802210' : phoneOrEmail.trim(),
      email: isEmail ? phoneOrEmail.trim() : 'arman@kicklab.ir',
    });
    navigate(redirectTo, { replace: true });
  };

  return (
    <section className="py-gutter-xl lg:py-section bg-light-surface-container-low min-h-[calc(100vh-16rem)] flex items-center">
      <div className="max-w-[1360px] w-full mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="max-w-md mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              MEMBER ACCESS // KICKLAB ID
            </span>
            <h1 className="font-display text-display-md-mobile lg:text-headline-lg text-light-on-surface">
              ورود به حساب کاربری
            </h1>
            <p className="font-body text-body-sm text-light-secondary text-pretty">
              برای مشاهده پروفایل، پیگیری سفارش‌ها و دسترسی به دراپ‌های ویژه وارد شوید.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-name" className="font-label text-label-md text-light-on-surface">
                نام و نام خانوادگی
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

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-phone" className="font-label text-label-md text-light-on-surface">
                شماره موبایل یا ایمیل
              </label>
              <input
                id="login-phone"
                type="text"
                required
                dir="ltr"
                value={phoneOrEmail}
                onChange={(e) => {
                  setPhoneOrEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="09124802210"
                className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                رمز عبور
              </label>
              <input
                id="login-password"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            {error ? (
              <p role="alert" className="font-label text-label-sm text-light-error">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              <span>ورود به کیک‌لب</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                login
              </span>
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-light-secondary">
            <span className="font-body text-body-sm">عضویت جدید با اولین ورود فعال می‌شود</span>
            <Link to="/" className="font-label text-label-sm text-light-on-surface hover:text-light-primary">
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
