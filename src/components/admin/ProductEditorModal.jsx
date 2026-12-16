import { useState } from 'react';
import { ALL_EU_SIZES, SWATCH_OPTIONS } from '@/components/admin/adminConstants';
import ImageUploadField from '@/components/admin/ImageUploadField';
import { IMAGES } from '@/data/kicklab';
import { formatTomanString } from '@/lib/store-context-ref';

const SIMPLE_TABS = [
  { id: 'basic', label: '۱. اطلاعات اصلی', icon: 'sell' },
  { id: 'variants', label: '۲. رنگ‌ها و موجودی سایز', icon: 'palette' },
  { id: 'details', label: '۳. توضیحات بیشتر', icon: 'description' },
];

function createEmptyForm(categories, brands) {
  const defaultSizes = ['40', '41', '42', '43', '44'];
  return {
    id: '',
    title: '',
    brand: brands[0] || 'NIKE',
    sku: `KL-${Math.floor(1000 + Math.random() * 9000)}`,
    categories: categories[0]?.slug ? [categories[0].slug] : ['casual'],
    gender: ['men'],
    priceNumeric: 24900000,
    description: 'چرم طبیعی و مش تنفس‌پذیر • تضمین اصالت کالا',
    badge: 'جدید',
    badgeMobile: 'جدید',
    badgeVariant: 'primary',
    inStock: true,
    isExtra: false,
    img: IMAGES.heroJordanBred,
    sizes: defaultSizes,
    sizeStock: { '40': 2, '41': 2, '42': 3, '43': 2, '44': 1 },
    colorways: [
      {
        id: 'default',
        label: 'مشکی و قرمز',
        shortLabel: 'مشکی / قرمز',
        swatchClass: SWATCH_OPTIONS[0].value,
      },
    ],
    highlights: [
      { label: 'جنس رویه', value: 'چرم طبیعی و مش تنفس‌پذیر' },
      { label: 'جنس زیره', value: 'لاستیک مقاوم + فوم ضربه‌گیر' },
    ],
    specs: [
      { label: 'نوع کاربری', value: 'روزمره و استایل خیابانی', isMono: false },
      { label: 'نحوه بسته شدن', value: 'بندی', isMono: false },
    ],
  };
}

export default function ProductEditorModal({
  product,
  categories,
  brands,
  euCmMap,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(product);
  const [tab, setTab] = useState('basic');
  const [form, setForm] = useState(() =>
    product
      ? {
          ...product,
          categories: [...(product.categories || [])],
          gender: [...(product.gender || ['men'])],
          sizes: [...(product.sizes || [])],
          sizeStock: { ...(product.sizeStock || {}) },
          colorways: (product.colorways || []).map((c) => ({ ...c })),
          gallery: (product.gallery || []).map((g) => ({ ...g })),
          highlights: (product.highlights || []).map((h) => ({ ...h })),
          specs: (product.specs || []).map((s) => ({ ...s })),
        }
      : { ...createEmptyForm(categories, brands), gallery: [] },
  );

  const [newColorName, setNewColorName] = useState('');
  const [newColorSwatch, setNewColorSwatch] = useState(SWATCH_OPTIONS[0].value);
  const [newSpec, setNewSpec] = useState({ label: '', value: '' });
  const [extraAngleImg, setExtraAngleImg] = useState('');

  const totalUnits = form.sizes.reduce((sum, sz) => sum + Number(form.sizeStock?.[sz] || 0), 0);

  const toggleCategory = (slug) => {
    setForm((prev) => {
      const exists = prev.categories.includes(slug);
      const next = exists
        ? prev.categories.filter((c) => c !== slug)
        : [...prev.categories, slug];
      return { ...prev, categories: next.length ? next : [slug] };
    });
  };

  const toggleGender = (g) => {
    setForm((prev) => {
      const exists = prev.gender.includes(g);
      const next = exists ? prev.gender.filter((x) => x !== g) : [...prev.gender, g];
      return { ...prev, gender: next.length ? next : [g] };
    });
  };

  const toggleSize = (sz) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(sz);
      const nextSizes = exists
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz].sort((a, b) => Number(a) - Number(b));
      const nextStock = { ...(prev.sizeStock || {}) };
      if (!exists && nextStock[sz] === undefined) {
        nextStock[sz] = 2;
      }
      if (exists) {
        delete nextStock[sz];
      }
      const nextTotal = nextSizes.reduce((s, item) => s + Number(nextStock[item] || 0), 0);
      return {
        ...prev,
        sizes: nextSizes.length ? nextSizes : [sz],
        sizeStock: nextStock,
        inStock: nextTotal > 0,
      };
    });
  };

  const setSizeQty = (sz, qty) => {
    const clean = Math.max(0, Math.round(Number(qty) || 0));
    setForm((prev) => {
      const nextStock = { ...(prev.sizeStock || {}), [sz]: clean };
      const nextTotal = prev.sizes.reduce((s, item) => s + Number(nextStock[item] || 0), 0);
      return {
        ...prev,
        sizeStock: nextStock,
        inStock: nextTotal > 0,
      };
    });
  };

  const restockAllSizes = (delta) => {
    setForm((prev) => {
      const nextStock = { ...(prev.sizeStock || {}) };
      prev.sizes.forEach((sz) => {
        nextStock[sz] = Math.max(0, Number(nextStock[sz] || 0) + delta);
      });
      const nextTotal = prev.sizes.reduce((s, item) => s + Number(nextStock[item] || 0), 0);
      return { ...prev, sizeStock: nextStock, inStock: nextTotal > 0 };
    });
  };

  const addColorway = () => {
    const name = newColorName.trim();
    if (!name) return;
    const item = {
      id: `cw-${Date.now().toString(36)}`,
      label: name,
      shortLabel: name,
      swatchClass: newColorSwatch,
    };
    setForm((prev) => ({ ...prev, colorways: [...prev.colorways, item] }));
    setNewColorName('');
  };

  const removeColorway = (id) => {
    setForm((prev) => ({
      ...prev,
      colorways: prev.colorways.length > 1 ? prev.colorways.filter((c) => c.id !== id) : prev.colorways,
    }));
  };

  const addSpec = () => {
    if (!newSpec.label.trim() || !newSpec.value.trim()) return;
    setForm((prev) => ({
      ...prev,
      specs: [...prev.specs, { label: newSpec.label.trim(), value: newSpec.value.trim(), isMono: false }],
    }));
    setNewSpec({ label: '', value: '' });
  };

  const removeSpec = (idx) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setTab('basic');
      return;
    }
    onSave({
      ...form,
      title: form.title.trim(),
      brand: (form.brand || 'KICKLAB').trim().toUpperCase(),
      sku: (form.sku || `KL-${Date.now().toString().slice(-4)}`).trim().toUpperCase(),
      priceNumeric: Number(form.priceNumeric) || 0,
      price: formatTomanString(form.priceNumeric),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-sm lg:p-gutter-lg bg-light-inverse-surface/60 kl-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? `ویرایش ${product.title}` : 'افزودن محصول جدید'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] bg-light-surface border border-light-outline-variant rounded-md overflow-hidden flex flex-col kl-modal-enter">
        {/* Clean Modal Header */}
        <div className="px-gutter-md lg:px-gutter-lg py-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="min-w-0">
            <h2 className="font-headline text-headline-sm text-light-on-surface truncate">
              {isEditing ? `ویرایش: ${product.title}` : 'افزودن کتونی جدید'}
            </h2>
            <span className="font-body text-body-sm text-light-secondary">
              مشخصات، رنگ‌بندی و تعداد موجودی هر سایز را تنظیم کنید
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-light-outline-variant hover:border-light-on-surface text-light-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Simple 3-Step Tabs */}
        <div className="px-gutter-md lg:px-gutter-lg bg-light-surface-container-low border-b border-light-outline-variant flex items-center gap-gutter-sm overflow-x-auto">
          {SIMPLE_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-3 px-2 border-b-2 inline-flex items-center gap-1.5 font-label text-label-md shrink-0 transition-colors ${
                  active
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent text-light-secondary hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {t.icon}
                </span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md flex-1">
            {tab === 'basic' ? (
              <>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-md text-light-on-surface">
                    نام کتونی
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مثلاً: Air Jordan 1 Low 'Chicago'"
                    className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-md text-light-on-surface">برند</label>
                    <select
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                    >
                      {brands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      {!brands.includes(form.brand) && form.brand ? (
                        <option value={form.brand}>{form.brand}</option>
                      ) : null}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-md text-light-on-surface">
                      قیمت فروش (تومان)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      required
                      dir="ltr"
                      value={form.priceNumeric}
                      onChange={(e) => setForm({ ...form, priceNumeric: Number(e.target.value) })}
                      className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-primary">
                      {formatTomanString(form.priceNumeric)}
                    </span>
                  </div>
                </div>

                {/* Photo Upload & Visual Chooser */}
                <ImageUploadField
                  label="عکس اصلی محصول"
                  value={form.img || IMAGES.heroJordanBred}
                  onChange={(img) => setForm((prev) => ({ ...prev, img }))}
                />

                {/* Categories & Status */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface">
                    در کدام دسته‌بندی‌ها نمایش داده شود؟
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const checked = form.categories.includes(cat.slug);
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => toggleCategory(cat.slug)}
                          className={`px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                            checked
                              ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                          }`}
                        >
                          {cat.titleDesktop}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                  <div className="flex items-center gap-2">
                    <span className="font-label text-label-sm text-light-secondary">مناسب برای:</span>
                    {[
                      { id: 'men', label: 'مردانه' },
                      { id: 'women', label: 'زنانه' },
                    ].map((g) => {
                      const checked = form.gender.includes(g.id);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => toggleGender(g.id)}
                          className={`px-3 py-1.5 rounded font-label text-label-sm border ${
                            checked
                              ? 'bg-light-primary text-light-on-primary border-light-primary'
                              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                          }`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, inStock: !form.inStock })}
                    className={`px-3 py-1.5 rounded font-label text-label-sm border ${
                      form.inStock
                        ? 'bg-success text-on-success border-success'
                        : 'bg-light-error-container text-light-on-error-container border-light-error'
                    }`}
                  >
                    {form.inStock ? 'وضعیت: موجود' : 'وضعیت: ناموجود'}
                  </button>
                </div>
              </>
            ) : null}

            {tab === 'variants' ? (
              <div className="flex flex-col gap-gutter-lg">
                {/* Colorways Section */}
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    رنگ‌بندی‌های این کتونی
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {form.colorways.map((cw) => (
                      <span
                        key={cw.id}
                        className="inline-flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3 py-1.5"
                      >
                        <span className={`w-3.5 h-3.5 rounded-full ${cw.swatchClass}`} />
                        <span className="font-label text-label-sm text-light-on-surface">
                          {cw.shortLabel}
                        </span>
                        {form.colorways.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeColorway(cw.id)}
                            aria-label={`حذف رنگ ${cw.shortLabel}`}
                            className="text-light-secondary hover:text-light-error font-bold"
                          >
                            ×
                          </button>
                        ) : null}
                      </span>
                    ))}
                  </div>

                  <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 flex flex-col gap-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="نام رنگ جدید (مثلاً: سفید و سبز)"
                        className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
                      />
                      <button
                        type="button"
                        onClick={addColorway}
                        className="kl-press px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm shrink-0"
                      >
                        + افزودن رنگ
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-body text-body-sm text-light-secondary">انتخاب رنگ دایره:</span>
                      {SWATCH_OPTIONS.map((sw) => (
                        <button
                          key={sw.label}
                          type="button"
                          title={sw.label}
                          onClick={() => setNewColorSwatch(sw.value)}
                          className={`w-6 h-6 rounded-full ${sw.swatchClass} ${
                            newColorSwatch === sw.value ? 'ring-2 ring-light-primary ring-offset-2' : ''
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sizes & Per-Size Stock */}
                <div className="flex flex-col gap-3 pt-gutter-md border-t border-light-outline-variant">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        سایزها و تعداد موجودی (مجموع: {totalUnits} جفت)
                      </h3>
                      <span className="font-body text-body-sm text-light-secondary">
                        روی هر سایز کلیک کنید تا فعال یا غیرفعال شود، سپس تعداد آن را تغییر دهید.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => restockAllSizes(2)}
                      className="kl-press px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      +۲ به همه سایزها
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ALL_EU_SIZES.map((sz) => {
                      const active = form.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`min-w-[44px] h-9 px-2.5 rounded font-mono text-mono-sm border transition-colors ${
                            active
                              ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
                              : 'bg-light-surface-container-lowest text-light-secondary border-light-outline-variant'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {form.sizes.map((sz) => {
                      const qty = Number(form.sizeStock?.[sz] || 0);
                      const cm = euCmMap[sz]?.cm || '—';
                      return (
                        <div
                          key={sz}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex flex-col">
                            <span className="font-label text-label-md text-light-on-surface">
                              سایز {sz}
                            </span>
                            <span className="font-body text-body-sm text-light-secondary">
                              {cm} سانتی‌متر
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSizeQty(sz, qty - 1)}
                              className="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low font-mono text-mono-md"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="0"
                              dir="ltr"
                              value={qty}
                              onChange={(e) => setSizeQty(sz, e.target.value)}
                              className="w-12 h-8 text-center bg-light-surface border border-light-outline-variant rounded font-mono text-mono-sm tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => setSizeQty(sz, qty + 1)}
                              className="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low font-mono text-mono-md"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {tab === 'details' ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-md text-light-on-surface">
                      برچسب روی کارت (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={form.badge || ''}
                      onChange={(e) =>
                        setForm({ ...form, badge: e.target.value, badgeMobile: e.target.value })
                      }
                      placeholder="مثلاً: پرفروش یا جدید"
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-md text-light-on-surface">
                      کد محصول (خودکار / اختیاری)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-md text-light-on-surface">
                    توضیح کوتاه محصول
                  </label>
                  <textarea
                    rows={2}
                    value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
                  />
                </div>

                {/* Gallery Angle Photos Upload */}
                <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      عکس‌های بیشتر محصول (زوایای دیگر)
                    </h3>
                    <span className="font-body text-body-sm text-light-secondary">
                      {form.gallery?.length || 0} عکس اضافه
                    </span>
                  </div>

                  {form.gallery?.length ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {form.gallery.map((item, idx) => (
                        <div
                          key={`${item.img}-${idx}`}
                          className="relative rounded border border-light-outline-variant overflow-hidden bg-light-surface-container-lowest"
                        >
                          <img
                            src={item.img}
                            alt={item.alt || `زاویه ${idx + 1}`}
                            className="w-full aspect-[4/3] object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                gallery: prev.gallery.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="حذف عکس"
                            className="absolute top-1 left-1 w-6 h-6 rounded-full bg-light-inverse-surface/80 text-light-inverse-on-surface text-xs flex items-center justify-center hover:bg-light-error"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <ImageUploadField
                    compact
                    label="افزودن عکس زاویه جدید"
                    value={extraAngleImg}
                    onChange={(url) => {
                      if (!url) return;
                      setForm((prev) => ({
                        ...prev,
                        gallery: [
                          ...(prev.gallery?.length
                            ? prev.gallery
                            : [
                                {
                                  img: prev.img || IMAGES.heroJordanBred,
                                  alt: `${prev.title || 'محصول'} — نمای اصلی`,
                                  altMobile: 'نمای اصلی',
                                },
                              ]),
                          {
                            img: url,
                            alt: `${prev.title || 'محصول'} — زاویه اضافه`,
                            altMobile: 'نمای اضافه',
                          },
                        ],
                      }));
                      setExtraAngleImg('');
                    }}
                  />
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    مشخصات فنی (جنس رویه، زیره و...)
                  </h3>
                  <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded bg-light-surface-container-lowest">
                    {form.specs.map((row, i) => (
                      <div key={`${row.label}-${i}`} className="p-2.5 flex items-center gap-2">
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) => {
                            const next = [...form.specs];
                            next[i] = { ...row, label: e.target.value };
                            setForm({ ...form, specs: next });
                          }}
                          className="w-1/3 bg-light-surface border border-light-outline-variant rounded px-2 py-1.5 font-label text-label-sm"
                        />
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) => {
                            const next = [...form.specs];
                            next[i] = { ...row, value: e.target.value };
                            setForm({ ...form, specs: next });
                          }}
                          className="flex-1 bg-light-surface border border-light-outline-variant rounded px-2 py-1.5 font-body text-body-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpec(i)}
                          className="text-light-error font-label text-label-sm px-2"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newSpec.label}
                      onChange={(e) => setNewSpec({ ...newSpec, label: e.target.value })}
                      placeholder="نام ویژگی (مثلاً: وزن)"
                      className="sm:w-1/3 bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      value={newSpec.value}
                      onChange={(e) => setNewSpec({ ...newSpec, value: e.target.value })}
                      placeholder="مقدار (مثلاً: ۳۱۰ گرم)"
                      className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
                    />
                    <button
                      type="button"
                      onClick={addSpec}
                      className="px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm"
                    >
                      افزودن
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Modal Footer */}
          <div className="px-gutter-md lg:px-gutter-lg py-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-secondary">
              {form.colorways.length} رنگ • {totalUnits} جفت موجود
            </span>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-2 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-md text-light-on-surface"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="kl-press px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
              >
                {isEditing ? 'ذخیره تغییرات' : 'ثبت محصول'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
