import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const EMPTY_ADDRESS_FORM = {
  title: '',
  recipient: '',
  phone: '',
  city: 'تهران',
  addressLine: '',
  postalCode: '',
  isDefault: false,
};

export default function Profile() {
  const {
    user,
    isAuthenticated,
    orders,
    addresses,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'orders' ? 'orders' : tabParam === 'addresses' ? 'addresses' : 'profile';

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saved, setSaved] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS_FORM);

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
    }
  }, [user]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      email: email.trim() || user.email,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const openNewAddressForm = () => {
    setEditingId(null);
    setAddrForm({
      ...EMPTY_ADDRESS_FORM,
      recipient: user.name,
      phone: user.phone,
      isDefault: addresses.length === 0,
    });
    setFormOpen(true);
  };

  const openEditAddressForm = (addr) => {
    setEditingId(addr.id);
    setAddrForm({
      title: addr.title,
      recipient: addr.recipient,
      phone: addr.phone,
      city: addr.city,
      addressLine: addr.addressLine,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault,
    });
    setFormOpen(true);
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!addrForm.title.trim() || !addrForm.addressLine.trim()) return;
    if (editingId) {
      updateAddress(editingId, addrForm);
    } else {
      addAddress(addrForm);
    }
    setFormOpen(false);
    setEditingId(null);
    setAddrForm(EMPTY_ADDRESS_FORM);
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
        <div className="flex flex-wrap items-center gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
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
            onClick={() => setSearchParams({ tab: 'addresses' })}
            className={
              activeTab === 'addresses'
                ? 'inline-flex items-center gap-gutter-xs bg-light-on-surface text-light-surface px-gutter-md py-2 rounded font-label text-label-md'
                : 'inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-2 rounded font-label text-label-md hover:border-light-on-surface'
            }
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              location_on
            </span>
            <span>آدرس‌های من ({addresses.length})</span>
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

        {/* TAB 1: PROFILE INFO */}
        {activeTab === 'profile' ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl">
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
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

              <div className="md:col-span-2 flex flex-col gap-gutter-xs">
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
        ) : null}

        {/* TAB 2: ADDRESSES CRUD */}
        {activeTab === 'addresses' ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <h2 className="font-title text-title-lg text-light-on-surface">
                مدیریت آدرس‌های ارسال
              </h2>
              <button
                type="button"
                onClick={openNewAddressForm}
                className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-2 rounded font-label text-label-md transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  add
                </span>
                <span>افزودن آدرس جدید</span>
              </button>
            </div>

            {formOpen ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg">
                <h3 className="font-title text-title-md text-light-on-surface mb-gutter-md">
                  {editingId ? 'ویرایش آدرس' : 'ثبت آدرس جدید'}
                </h3>
                <form
                  onSubmit={handleAddressSubmit}
                  className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-title" className="font-label text-label-md text-light-on-surface">
                      عنوان آدرس
                    </label>
                    <input
                      id="addr-title"
                      type="text"
                      required
                      value={addrForm.title}
                      onChange={(e) => setAddrForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="مثلاً: منزل یا محل کار"
                      className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-city" className="font-label text-label-md text-light-on-surface">
                      شهر
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      required
                      value={addrForm.city}
                      onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                      className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-recipient" className="font-label text-label-md text-light-on-surface">
                      نام تحویل‌گیرنده
                    </label>
                    <input
                      id="addr-recipient"
                      type="text"
                      required
                      value={addrForm.recipient}
                      onChange={(e) => setAddrForm((p) => ({ ...p, recipient: e.target.value }))}
                      className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-phone" className="font-label text-label-md text-light-on-surface">
                      شماره تماس تحویل‌گیرنده
                    </label>
                    <input
                      id="addr-phone"
                      type="text"
                      dir="ltr"
                      required
                      value={addrForm.phone}
                      onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                      className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-line" className="font-label text-label-md text-light-on-surface">
                      نشانی کامل پستی
                    </label>
                    <input
                      id="addr-line"
                      type="text"
                      required
                      value={addrForm.addressLine}
                      onChange={(e) => setAddrForm((p) => ({ ...p, addressLine: e.target.value }))}
                      placeholder="خیابان، کوچه، پلاک، واحد..."
                      className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="addr-postal" className="font-label text-label-md text-light-on-surface">
                      کد پستی (۱۰ رقمی)
                    </label>
                    <input
                      id="addr-postal"
                      type="text"
                      dir="ltr"
                      value={addrForm.postalCode}
                      onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))}
                      placeholder="1965813411"
                      className="text-left bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md text-light-on-surface">
                      <input
                        type="checkbox"
                        checked={addrForm.isDefault}
                        onChange={(e) => setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))}
                        className="w-4 h-4 accent-light-primary"
                      />
                      <span>تنظیم به‌عنوان آدرس پیش‌فرض</span>
                    </label>
                  </div>

                  <div className="md:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setFormOpen(false);
                        setEditingId(null);
                      }}
                      className="border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-2 rounded font-label text-label-md hover:border-light-on-surface"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-2 rounded font-label text-label-md"
                    >
                      {editingId ? 'ذخیره تغییرات' : 'ثبت آدرس'}
                    </button>
                  </div>
                </form>
              </div>
            ) : null}

            {addresses.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-display-md text-light-secondary" aria-hidden="true">
                  location_off
                </span>
                <p className="font-title text-title-md text-light-on-surface">
                  هنوز آدرسی ثبت نشده است
                </p>
                <p className="font-body text-body-sm text-light-secondary">
                  برای ارسال سریع‌تر سفارش‌ها، یک آدرس جدید اضافه کنید.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={
                      addr.isDefault
                        ? 'bg-light-surface-container-lowest border-2 border-light-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md'
                    }
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <div className="flex items-center gap-gutter-xs">
                          <span className="font-title text-title-md text-light-on-surface">
                            {addr.title}
                          </span>
                          <span className="font-mono text-mono-sm text-light-secondary">
                            • {addr.city}
                          </span>
                        </div>
                        {addr.isDefault ? (
                          <span className="font-label text-label-sm bg-light-primary text-light-on-primary px-2 py-0.5 rounded-sm">
                            پیش‌فرض
                          </span>
                        ) : null}
                      </div>

                      <p className="font-body text-body-md text-light-on-surface text-pretty">
                        {addr.addressLine}
                      </p>

                      <div className="flex flex-wrap items-center gap-gutter-md text-light-secondary pt-1">
                        <span className="font-body text-body-sm">تحویل‌گیرنده: {addr.recipient}</span>
                        <span dir="ltr" className="font-mono text-mono-sm">
                          {addr.phone}
                        </span>
                        {addr.postalCode ? (
                          <span dir="ltr" className="font-mono text-mono-sm">
                            کد پستی: {addr.postalCode}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => openEditAddressForm(addr)}
                          className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface hover:text-light-primary"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            edit
                          </span>
                          <span>ویرایش</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:text-light-error"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            delete
                          </span>
                          <span>حذف</span>
                        </button>
                      </div>

                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          تنظیم به‌عنوان پیش‌فرض
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* TAB 3: ORDERS */}
        {activeTab === 'orders' ? (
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
        ) : null}
      </div>
    </section>
  );
}
