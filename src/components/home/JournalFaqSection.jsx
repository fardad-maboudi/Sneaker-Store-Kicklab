import { useState } from 'react';
import { FAQ_ITEMS, JOURNAL_ARTICLES } from '@/data/kicklab';

export default function JournalFaqSection() {
  const [selectedArticle, setSelectedArticle] = useState(null);

  return (
    <>
      {/* Desktop: Asymmetric Editorial Split (Journal + Boxed FAQ) */}
      <section
        id="journal-faq"
        className="hidden lg:block py-section bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-xl grid grid-cols-12 gap-gutter-xl items-start">
          {/* Start 7 Cols: Sneaker Journal */}
          <div id="journal" className="col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                  07 // SNEAKER JOURNAL
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  مجله تخصصی و راهنمای خرید
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(JOURNAL_ARTICLES[0])}
                className="font-label text-label-md text-light-on-surface hover:text-light-primary flex items-center gap-gutter-xs shrink-0"
              >
                <span>همه مقالات</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            </div>

            <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
              {JOURNAL_ARTICLES.map((article) => (
                <article
                  key={article.num}
                  className="py-gutter-lg flex flex-row items-start justify-between gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-md">
                    <span className="font-mono text-display-md text-light-primary shrink-0 leading-none">
                      {article.num}
                    </span>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        {article.metaDesktop}
                      </span>
                      <h3 className="font-headline text-headline-sm text-light-on-surface">
                        {article.title}
                      </h3>
                      <p className="font-body text-body-md text-light-secondary text-pretty">
                        {article.summaryDesktop}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(article)}
                    className="font-label text-label-md text-light-primary hover:text-light-primary-container inline-flex items-center gap-1 shrink-0 pt-1"
                  >
                    <span>مطالعه</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_back
                    </span>
                  </button>
                </article>
              ))}
            </div>
          </div>

          {/* End 5 Cols: Compact Hairline FAQ Accordion */}
          <div
            id="faq"
            className="col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">08 // FAQ</span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                سوالات متداول خریداران
              </h2>
              <p className="font-body text-body-sm text-light-secondary text-pretty">
                پاسخ شفاف به مهم‌ترین پرسش‌ها درباره اصالت کالا، نحوه ارسال و تعویض سایز.
              </p>
            </div>

            <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
              {FAQ_ITEMS.map((item) => (
                <details key={item.questionDesktop} open={item.defaultOpen} className="py-gutter-md">
                  <summary className="flex items-center justify-between gap-gutter-sm cursor-pointer list-none font-title text-title-md text-light-on-surface">
                    <span>{item.questionDesktop}</span>
                    <span
                      className={`material-symbols-outlined kl-faq-chevron shrink-0 ${
                        item.defaultOpen ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </summary>
                  <p className="font-body text-body-sm text-light-secondary mt-gutter-sm text-pretty">
                    {item.answerDesktop}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile: Separate Journal & FAQ Sections */}
      <section className="lg:hidden py-gutter-xl bg-light-surface border-b border-light-outline-variant">
        <div className="px-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">07 // SNEAKER JOURNAL</span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              مجله تخصصی و راهنمای خرید
            </h2>
          </div>

          <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            {JOURNAL_ARTICLES.map((article) => (
              <article
                key={article.num}
                onClick={() => setSelectedArticle(article)}
                className="py-gutter-md flex items-start gap-gutter-md cursor-pointer"
              >
                <span className="font-mono text-headline-md text-light-primary shrink-0 leading-none">
                  {article.num}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-mono-sm text-light-secondary">
                    {article.metaMobile}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {article.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-secondary">
                    {article.summaryMobile}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lg:hidden py-gutter-xl bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="px-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">08 // FAQ</span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              سوالات متداول
            </h2>
          </div>

          <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            {FAQ_ITEMS.map((item) => (
              <details key={item.questionMobile} open={item.defaultOpen} className="py-gutter-md">
                <summary className="flex items-center justify-between gap-gutter-sm cursor-pointer list-none font-title text-title-md text-light-on-surface">
                  <span>{item.questionMobile}</span>
                  <span
                    className={`material-symbols-outlined kl-faq-chevron shrink-0 ${
                      item.defaultOpen ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="font-body text-body-sm text-light-secondary mt-gutter-sm">
                  {item.answerMobile}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Article Reader Dialog */}
      {selectedArticle ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/50"
          role="dialog"
          aria-modal="true"
          aria-label={selectedArticle.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedArticle(null);
          }}
        >
          <div className="w-full max-w-lg bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-light-primary">
                  {selectedArticle.num} // {selectedArticle.metaDesktop}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {selectedArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label="بستن مقاله"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-secondary leading-relaxed">
              {selectedArticle.summaryDesktop} در آزمایشگاه کنترل اصالت کیکزلب، تمام جفت‌های ورودی پیش از ورود به ویترین از نظر کد سریال زبانه (SKU)، تراکم دوخت زیره میانی، بوی چرم طبیعی و هولوگرام جعبه اصلی بررسی می‌شوند تا خریدار با اطمینان کامل سفارش خود را ثبت کند.
            </p>
            <div className="flex justify-end pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-2 rounded font-label text-label-md"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
