import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const EU_SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];

export default function Profile() {
  const { user, isAuthenticated, orders, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'orders' ? 'orders' : 'profile';

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [shoeSize, setShoeSize] = useState(user?.shoeSize || '42');
  const [address, setAddress] = useState(user?.address || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true, state: { from: '/profile' } });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      setShoeSize(user.shoeSize || '42');
      setAddress(user.address || '');
    }
  }, [user]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      email: email.trim() || user.email,
      shoeSize,
      address: address.trim() || user.address,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <section className="py-gutter-xl lg:py-section bg-light-surface-container-low min-h-[calc(100vh-16rem)]">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg">
        {/* Profile Header */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-light-inverse-surface text-light-inverse-on-surface flex items-center justify-center font-title text-title-lg shrink-0">
              {user.name.slice(0, 1)}
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                  {user.name}
                </h1>
                <span className="font-mono text-mono-sm bg-light-primary text-light-on-primary px-2 py-0.5 rounded-sm">
                  KICKLAB MEMBER
                </span>
              </div>
              <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right">
                {user.phone} • {user.email}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="self-start sm:self-auto inline-flex items-center gap-gutter-xs border border-light-outline-variant hover:border-light-error hover:text-light-error bg-light-surface px-gutter-md py-2 rounded font-label text-label-md text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              logout
            </span>
            <span>خروج از حساب</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={
              activeTab === 'profile'
                ? 'inline-flex items-center gap-gutter-xs bg-light-on-surface text-light-surface px-gutter-md py-2 rounded font-label text-label-md'
                : 'inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-2 rounded font-label text-label-md hover:border-light-on-surface'
            }
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              person
            </span>
            <span>اطلاعات پروفایل</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'orders' })}
            className={
              activeTab === 'orders'
                ? 'inline-flex items-center gap-gutter-xs bg-light-on-surface text-light-surface px-gutter-md py-2 rounded font-label text-label-md'
                : 'inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-2 rounded font-label text-label-md hover:border-light-on-surface'
            }
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              receipt_long
            </span>
            <span>سفارش‌های من ({orders.length})</span>
          </button>
        </div>

        {activeTab === 'profile' ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl">
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="prof-name" className="font-label text-label-md text-light-on-surface">
                  نام و نام خانوادگی
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="prof-phone" className="font-label text-label-md text-light-on-surface">
                  شماره موبایل
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="prof-email" className="font-label text-label-md text-light-on-surface">
                  ایمیل
                </label>
                <input
                  id="prof-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="prof-size" className="font-label text-label-md text-light-on-surface">
                  سایز پیش‌فرض کتونی (EU)
                </label>
                <select
                  id="prof-size"
                  value={shoeSize}
                  onChange={(e) => setShoeSize(e.target.value)}
                  className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {EU_SIZES.map((s) => (
                    <option key={s} value={s}>
                      EU {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                <label htmlFor="prof-address" className="font-label text-label-md text-light-on-surface">
                  آدرس ارسال
                </label>
                <input
                  id="prof-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
                {saved ? (
                  <span role="status" className="font-label text-label-md text-light-primary">
                    تغییرات پروفایل ذخیره شد.
                  </span>
                ) : null}
                <button
                  type="submit"
                  className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-xl py-2.5 rounded font-label text-label-lg mr-auto transition-colors duration-state-change ease-state-change"
                >
                  <span>ذخیره اطلاعات</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                  <div className="flex items-center gap-gutter-md">
                    <span dir="ltr" className="font-mono text-mono-md text-light-on-surface">
                      {order.id}
                    </span>
                    <span className="font-body text-body-sm text-light-secondary">{order.date}</span>
                  </div>
                  <span
                    className={
                      order.statusTone === 'success'
                        ? 'font-label text-label-sm bg-light-surface-container-low text-success border border-light-outline-variant px-2.5 py-1 rounded-sm'
                        : 'font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-sm'
                    }
                  >
                    {order.status}
                  </span>
                </div>

                {order.items.map((item) => (
                  <div key={item.title} className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <img
                        src={item.img}
                        alt={item.title}
                        className="w-16 h-16 rounded-sm object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {item.title}
                        </span>
                        <span dir="ltr" className="font-mono text-mono-sm text-light-secondary text-right">
                          EU {item.size} • QTY {item.qty}
                        </span>
                      </div>
                    </div>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums shrink-0">
                      {order.total}
                    </span>
                  </div>
                ))}
              </div>
            ))}

            <div className="pt-gutter-xs">
              <Link
                to="/category"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary hover:underline"
              >
                <span>مشاهده و خرید مدل‌های جدید</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
