import { Link, useNavigate } from 'react-router-dom';
import { siteConfig } from '@/config/site';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminLayout({ children }) {
  const { admin, isAdminAuthenticated, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-surface"
      dir="rtl"
      lang="fa"
    >
      {/* Dedicated Simple Admin Header */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1440px] mx-auto px-gutter-md lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <Link
            to={isAdminAuthenticated ? '/admin' : '/admin/login'}
            className="flex items-center gap-gutter-sm shrink-0"
          >
            <img
              src={siteConfig.logoUrl}
              alt={siteConfig.name}
              className="w-9 h-9 rounded object-cover border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-title text-title-md text-light-on-surface leading-tight">
                مدیریت {siteConfig.persianName}
              </span>
              <span className="font-body text-body-sm text-light-secondary">
                پنل ساده کنترل فروشگاه
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm shrink-0">
            <Link
              to="/"
              className="kl-press inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant hover:border-light-on-surface bg-light-surface-container-lowest font-label text-label-md text-light-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                storefront
              </span>
              <span>مشاهده فروشگاه</span>
            </Link>

            {isAdminAuthenticated && admin ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface">
                  <span className="w-2 h-2 rounded-full bg-success shrink-0" aria-hidden="true" />
                  {admin.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="kl-press inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-md transition-colors"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    logout
                  </span>
                  <span>خروج</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      {/* Admin Page Body */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Dedicated Simple Admin Footer */}
      <footer className="bg-light-surface border-t border-light-outline-variant py-4">
        <div className="max-w-[1440px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-2 text-light-secondary">
          <span className="font-body text-body-sm">
            پنل مدیریت فروشگاه {siteConfig.persianName}
          </span>
          <Link
            to="/"
            className="font-label text-label-sm text-light-on-surface hover:text-light-primary"
          >
            بازگشت به صفحه اصلی فروشگاه
          </Link>
        </div>
      </footer>
    </div>
  );
}
