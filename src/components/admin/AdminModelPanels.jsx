import { useState } from 'react';
import ImageUploadField from '@/components/admin/ImageUploadField';
import { IMAGES } from '@/data/kicklab';
import { useStoreData } from '@/hooks/useStoreData';
import { formatTomanString } from '@/lib/store-context-ref';

/* -------------------------------------------------------------------------- */
/* 1. CATEGORIES PANEL (SIMPLE)                                               */
/* -------------------------------------------------------------------------- */
export function CategoriesPanel() {
  const { categories, products, createCategory, updateCategory, deleteCategory } = useStoreData();
  const [editingSlug, setEditingSlug] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showForm, setShowForm] = useState(false);

  const openCreate = () => {
    setEditingSlug(null);
    setTitle('');
    setDescription('');
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditingSlug(cat.slug);
    setTitle(cat.titleDesktop);
    setDescription(cat.description || '');
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    if (editingSlug) {
      updateCategory(editingSlug, {
        titleDesktop: cleanTitle,
        titleMobile: cleanTitle,
        description: description.trim(),
      });
    } else {
      const slug = `cat-${Date.now().toString(36)}`;
      const num = String(categories.length + 1).padStart(2, '0');
      createCategory({
        num,
        slug,
        titleDesktop: cleanTitle,
        titleMobile: cleanTitle,
        monoDesktop: `${cleanTitle} • جدید`,
        countMobile: 'جدید',
        description: description.trim(),
      });
    }
    setShowForm(false);
    setEditingSlug(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">دسته‌بندی‌ها</h2>
          <p className="font-body text-body-sm text-light-secondary">
            دسته‌بندی‌های فروشگاه را اضافه یا ویرایش کنید
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="kl-press inline-flex items-center gap-1.5 bg-light-primary text-light-on-primary hover:bg-light-primary-container px-4 py-2 rounded font-label text-label-md"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>دسته‌بندی جدید</span>
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h3 className="font-title text-title-md text-light-on-surface">
            {editingSlug ? 'ویرایش دسته‌بندی' : 'ساخت دسته‌بندی جدید'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-light-on-surface">
                نام دسته‌بندی
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: اسکیت و خیابانی"
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-light-on-surface">
                توضیح کوتاه (اختیاری)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="مدل‌های مناسب پیاده‌روی و استفاده روزانه"
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="kl-press px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              {editingSlug ? 'ذخیره تغییرات' : 'افزودن'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {categories.map((cat) => {
          const linkedCount = products.filter((p) => p.categories?.includes(cat.slug)).length;
          return (
            <div
              key={cat.slug}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-headline-sm text-light-primary">{cat.num}</span>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {cat.titleDesktop}
                    </h3>
                    <span className="font-body text-body-sm text-light-secondary">
                      {linkedCount} محصول در این دسته
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm"
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.slug)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant text-light-error hover:border-light-error font-label text-label-sm"
                  >
                    حذف
                  </button>
                </div>
              </div>
              {cat.description ? (
                <p className="font-body text-body-sm text-light-secondary">{cat.description}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. RARE COLLECTIONS / VAULT PANEL (SIMPLE)                                 */
/* -------------------------------------------------------------------------- */
const EMPTY_VAULT_FORM = {
  title: '',
  cat: 'collab',
  priceNumeric: 48000000,
  stockBadge: 'فقط ۱ جفت موجود',
  size: '42',
  img: IMAGES.bentoJordanBredToe,
  descDesktop: '',
};

export function VaultPanel() {
  const { vaultItems, createVaultItem, updateVaultItem, deleteVaultItem } = useStoreData();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_VAULT_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_VAULT_FORM);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      cat: item.cat,
      priceNumeric: item.priceNumeric,
      stockBadge: item.stockBadge,
      size: item.size,
      img: item.img,
      descDesktop: item.descDesktop || '',
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const num = vaultItems.length + 1;
    const codeBadge = `KL-V0${num}`;
    const payload = {
      ...form,
      alt: form.title,
      codeBadge,
      stockBadgeMobile: form.stockBadge,
      metaDesktop: `${form.cat === 'collab' ? 'COLLAB' : 'BASKETBALL'} • EU ${form.size}`,
      metaMobile: `${codeBadge} • EU ${form.size}`,
      descMobile: form.descDesktop,
      mobileVisible: true,
    };

    if (editingId) {
      updateVaultItem(editingId, payload);
    } else {
      createVaultItem(payload);
    }
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            کالکشن کمیاب‌ها (نسخه‌های ویژه)
          </h2>
          <p className="font-body text-body-sm text-light-secondary">
            مدل‌های کلکسیونی و تک‌جفت‌های کمیاب را مدیریت کنید
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="kl-press inline-flex items-center gap-1.5 bg-light-primary text-light-on-primary hover:bg-light-primary-container px-4 py-2 rounded font-label text-label-md"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>افزودن مدل کمیاب</span>
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h3 className="font-title text-title-md text-light-on-surface">
            {editingId ? 'ویرایش مدل کمیاب' : 'ثبت مدل کمیاب جدید'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label className="font-label text-label-sm">نام کتونی</label>
              <input
                type="text"
                required
                dir="ltr"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Air Jordan 1 High 'Travis Mocha'"
                className="text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm">دسته</label>
              <select
                value={form.cat}
                onChange={(e) => setForm({ ...form, cat: e.target.value })}
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              >
                <option value="collab">همکاری کلکسیونی</option>
                <option value="performance">بسکتبال و پرفورمنس</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm">قیمت (تومان)</label>
              <input
                type="number"
                step="10000"
                dir="ltr"
                value={form.priceNumeric}
                onChange={(e) => setForm({ ...form, priceNumeric: Number(e.target.value) })}
                className="text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-sm"
              />
              <span className="font-body text-body-sm text-light-primary">
                {formatTomanString(form.priceNumeric)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm">وضعیت موجودی</label>
              <input
                type="text"
                value={form.stockBadge}
                onChange={(e) => setForm({ ...form, stockBadge: e.target.value })}
                placeholder="فقط ۱ جفت موجود"
                className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm">سایز (EU)</label>
              <input
                type="text"
                dir="ltr"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <ImageUploadField
                label="عکس مدل کمیاب"
                value={form.img}
                onChange={(img) => setForm({ ...form, img })}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm">توضیح کوتاه</label>
            <textarea
              rows={2}
              value={form.descDesktop}
              onChange={(e) => setForm({ ...form, descDesktop: e.target.value })}
              className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="kl-press px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              {editingId ? 'ذخیره تغییرات' : 'ثبت مدل'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {vaultItems.map((item) => (
          <div
            key={item.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col sm:flex-row"
          >
            <img
              src={item.img}
              alt={item.alt || item.title}
              className="w-full sm:w-36 h-40 sm:h-auto object-cover shrink-0 bg-light-surface-container-low"
            />
            <div className="p-gutter-md flex flex-col justify-between gap-2 flex-1 min-w-0">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary">
                    {item.cat === 'collab' ? 'همکاری کلکسیونی' : 'بسکتبال'}
                  </span>
                  <span className="font-label text-label-sm bg-light-inverse-surface text-light-inverse-on-surface px-2 py-0.5 rounded-sm">
                    {item.stockBadge}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface truncate" dir="ltr">
                  {item.title}
                </h3>
                <span className="font-body text-body-sm text-light-secondary">
                  سایز {item.size}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-label text-label-md text-light-on-surface tabular-nums">
                  {item.price}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="px-3 py-1 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm"
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteVaultItem(item.id)}
                    className="px-3 py-1 rounded border border-light-outline-variant text-light-error hover:border-light-error font-label text-label-sm"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. SHOWCASE & BRANDS PANEL (SIMPLE)                                        */
/* -------------------------------------------------------------------------- */
export function ShowcasePanel() {
  const {
    heroModels,
    lookbookItems,
    brands,
    products,
    updateHeroModel,
    updateLookbookItem,
    addBrand,
    removeBrand,
  } = useStoreData();

  const [newBrand, setNewBrand] = useState('');

  const handleAddBrand = (e) => {
    e.preventDefault();
    if (!newBrand.trim()) return;
    addBrand(newBrand);
    setNewBrand('');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Brands */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            برندهای فروشگاه
          </h2>
          <p className="font-body text-body-sm text-light-secondary">
            برندهایی که در فروشگاه و فیلترها نمایش داده می‌شوند
          </p>
        </div>
        <form onSubmit={handleAddBrand} className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="text"
            dir="ltr"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            placeholder="نام برند جدید (مثلاً SALOMON)"
            className="flex-1 text-left bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
          />
          <button
            type="submit"
            className="kl-press px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
          >
            + افزودن برند
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <span
              key={b}
              className="inline-flex items-center gap-2 bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-1.5 font-mono text-mono-sm text-light-on-surface"
            >
              <span>{b}</span>
              <button
                type="button"
                onClick={() => removeBrand(b)}
                aria-label={`حذف برند ${b}`}
                className="text-light-secondary hover:text-light-error font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Hero Showcase */}
      <div className="flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            مدل‌های بالای صفحه اصلی
          </h2>
          <p className="font-body text-body-sm text-light-secondary">
            عنوان و قیمت مدل‌هایی که در ابتدای صفحه اصلی دیده می‌شوند را تغییر دهید
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {heroModels.map((model) => (
            <div
              key={model.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col"
            >
              <img src={model.img} alt={model.alt} className="w-full aspect-[16/9] object-cover" />
              <div className="p-gutter-md flex flex-col gap-2">
                <ImageUploadField
                  compact
                  label="عکس ویترین"
                  value={model.img}
                  onChange={(img) => updateHeroModel(model.id, { img })}
                />
                <label className="font-label text-label-sm text-light-secondary">نام مدل</label>
                <input
                  type="text"
                  dir="ltr"
                  value={model.title}
                  onChange={(e) => updateHeroModel(model.id, { title: e.target.value })}
                  className="text-left bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5 font-title text-title-md"
                />
                <label className="font-label text-label-sm text-light-secondary">قیمت (تومان)</label>
                <input
                  type="number"
                  step="10000"
                  dir="ltr"
                  value={model.priceNumeric}
                  onChange={(e) =>
                    updateHeroModel(model.id, { priceNumeric: Number(e.target.value) })
                  }
                  className="text-left bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5 font-mono text-mono-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lookbook */}
      <div className="flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            کارت‌های استایل خیابانی (لوک‌بوک)
          </h2>
          <p className="font-body text-body-sm text-light-secondary">
            تغییر عنوان، توضیح استایل و محصول متصل به هر کارت
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {lookbookItems.map((item) => (
            <div
              key={item.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col"
            >
              <img src={item.img} alt={item.alt} className="w-full aspect-[4/3] object-cover" />
              <div className="p-gutter-md flex flex-col gap-2">
                <ImageUploadField
                  compact
                  label="عکس استایل"
                  value={item.img}
                  onChange={(img) => updateLookbookItem(item.id, { img })}
                />
                <input
                  type="text"
                  dir="ltr"
                  value={item.title}
                  onChange={(e) => updateLookbookItem(item.id, { title: e.target.value })}
                  className="text-left bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5 font-title text-title-md"
                />
                <input
                  type="text"
                  value={item.subtitleDesktop}
                  onChange={(e) =>
                    updateLookbookItem(item.id, {
                      subtitleDesktop: e.target.value,
                      subtitleMobile: e.target.value,
                    })
                  }
                  className="bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5 font-body text-body-sm"
                />
                <select
                  value={item.productId || ''}
                  onChange={(e) => updateLookbookItem(item.id, { productId: e.target.value })}
                  className="bg-light-surface border border-light-outline-variant rounded px-2.5 py-1.5 font-body text-body-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      لینک به: {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. EDITORIAL & SETTINGS PANEL (SIMPLE)                                     */
/* -------------------------------------------------------------------------- */
export function EditorialSettingsPanel() {
  const {
    journalArticles,
    faqItems,
    backendStatus,
    syncFromBackend,
    seedBackendDefaults,
    createJournalArticle,
    updateJournalArticle,
    deleteJournalArticle,
    createFaqItem,
    deleteFaqItem,
    resetAllStoreData,
  } = useStoreData();

  const [articleFormOpen, setArticleFormOpen] = useState(false);
  const [editingArticleCover, setEditingArticleCover] = useState(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'استایل خیابانی',
    summaryDesktop: '',
    coverImg: IMAGES.heroJordanBred,
  });
  const [faqForm, setFaqForm] = useState({ questionDesktop: '', answerDesktop: '' });
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAddArticle = (e) => {
    e.preventDefault();
    if (!articleForm.title.trim()) return;
    createJournalArticle({
      ...articleForm,
      categoryCode: 'JOURNAL',
      readTime: '۴ دقیقه مطالعه',
      date: '۱۴۰۵/۰۹/۲۵',
      author: 'تحریریه کیک‌لب',
      coverImg: articleForm.coverImg || IMAGES.heroJordanBred,
    });
    setArticleForm({
      title: '',
      category: 'استایل خیابانی',
      summaryDesktop: '',
      coverImg: IMAGES.heroJordanBred,
    });
    setArticleFormOpen(false);
  };

  const handleAddFaq = (e) => {
    e.preventDefault();
    if (!faqForm.questionDesktop.trim() || !faqForm.answerDesktop.trim()) return;
    createFaqItem(faqForm);
    setFaqForm({ questionDesktop: '', answerDesktop: '' });
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Journal Articles */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              مقالات مجله ({journalArticles.length})
            </h2>
            <p className="font-body text-body-sm text-light-secondary">
              مطالب راهنمای خرید و نگهداری کتونی
            </p>
          </div>
          <button
            type="button"
            onClick={() => setArticleFormOpen((p) => !p)}
            className="kl-press px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
          >
            + مقاله جدید
          </button>
        </div>

        {articleFormOpen ? (
          <form
            onSubmit={handleAddArticle}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
          >
            <input
              type="text"
              required
              value={articleForm.title}
              onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
              placeholder="عنوان مقاله"
              className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
            />
            <textarea
              rows={2}
              value={articleForm.summaryDesktop}
              onChange={(e) => setArticleForm({ ...articleForm, summaryDesktop: e.target.value })}
              placeholder="متن کوتاه مقاله..."
              className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
            />
            <ImageUploadField
              compact
              label="عکس کاور مقاله"
              value={articleForm.coverImg}
              onChange={(coverImg) => setArticleForm({ ...articleForm, coverImg })}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                انتشار مقاله
              </button>
            </div>
          </form>
        ) : null}

        <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md bg-light-surface-container-lowest">
          {journalArticles.map((art) => (
            <div key={art.slug} className="p-gutter-md flex flex-col gap-3">
              <div className="flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={art.coverImg || IMAGES.heroJordanBred}
                    alt={art.title}
                    className="w-14 h-12 rounded object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {art.title}
                    </h3>
                    <span className="font-body text-body-sm text-light-secondary">{art.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingArticleCover(editingArticleCover === art.slug ? null : art.slug)
                    }
                    className="font-label text-label-sm px-3 py-1 rounded border border-light-outline-variant hover:border-light-on-surface"
                  >
                    تغییر عکس
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteJournalArticle(art.slug)}
                    className="font-label text-label-sm text-light-error px-3 py-1 rounded border border-light-outline-variant hover:border-light-error"
                  >
                    حذف
                  </button>
                </div>
              </div>
              {editingArticleCover === art.slug ? (
                <ImageUploadField
                  compact
                  label="عکس جدید مقاله"
                  value={art.coverImg}
                  onChange={(coverImg) => {
                    updateJournalArticle(art.slug, { coverImg });
                    setEditingArticleCover(null);
                  }}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Management */}
      <div className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          سوالات متداول ({faqItems.length})
        </h2>
        <form
          onSubmit={handleAddFaq}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2"
        >
          <input
            type="text"
            required
            value={faqForm.questionDesktop}
            onChange={(e) => setFaqForm({ ...faqForm, questionDesktop: e.target.value })}
            placeholder="پرسش جدید..."
            className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
          />
          <textarea
            rows={2}
            required
            value={faqForm.answerDesktop}
            onChange={(e) => setFaqForm({ ...faqForm, answerDesktop: e.target.value })}
            placeholder="پاسخ..."
            className="bg-light-surface border border-light-outline-variant rounded px-3 py-2 font-body text-body-sm"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="kl-press px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm"
            >
              + افزودن پرسش
            </button>
          </div>
        </form>

        <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md bg-light-surface-container-lowest">
          {faqItems.map((faq, idx) => (
            <div
              key={faq.id || idx}
              className="p-gutter-md flex items-start justify-between gap-gutter-md"
            >
              <div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  {faq.questionDesktop}
                </h4>
                <p className="font-body text-body-sm text-light-secondary">{faq.answerDesktop}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteFaqItem(faq.id)}
                className="font-label text-label-sm text-light-error shrink-0"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Joorchin Server Sync */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h3 className="font-title text-title-md text-light-on-surface">
            همگام‌سازی با سرور جورچین
          </h3>
          <p className="font-body text-body-sm text-light-secondary">
            {backendStatus.connected
              ? `متصل به سرور • آخرین بروزرسانی: ${backendStatus.lastSyncedAt || 'هم‌اکنون'}`
              : 'در حال استفاده از حافظه محلی مرورگر'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={backendStatus.syncing}
            onClick={syncFromBackend}
            className="px-4 py-2 rounded border border-light-outline-variant hover:border-light-on-surface font-label text-label-sm disabled:opacity-50"
          >
            دریافت از سرور
          </button>
          <button
            type="button"
            disabled={backendStatus.syncing}
            onClick={seedBackendDefaults}
            className="kl-press px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-sm disabled:opacity-50"
          >
            ارسال داده‌های اولیه به سرور
          </button>
        </div>
      </div>

      {/* Factory Reset */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h3 className="font-title text-title-md text-light-on-surface">
            بازگردانی اطلاعات به حالت اولیه
          </h3>
          <p className="font-body text-body-sm text-light-secondary">
            اگر می‌خواهید همه محصولات و دسته‌ها به حالت پیش‌فرض فروشگاه برگردند از این گزینه استفاده کنید.
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                resetAllStoreData();
                setConfirmReset(false);
              }}
              className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-sm"
            >
              تایید بازنشانی
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm"
            >
              لغو
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 rounded border border-light-error text-light-error hover:bg-light-error-container font-label text-label-sm shrink-0"
          >
            بازنشانی فروشگاه
          </button>
        )}
      </div>
    </div>
  );
}
