import { useState } from 'react';
import { ANATOMY_TABS, IMAGES } from '@/data/kicklab';

export default function AnatomySection() {
  const [activeTab, setActiveTab] = useState(0);
  const activeSpec = ANATOMY_TABS[activeTab] || ANATOMY_TABS[0];

  return (
    <section
      id="anatomy"
      className="bg-light-surface-container-low py-gutter-xl lg:py-section border-b border-light-outline-variant"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          {/* Mobile Section Heading */}
          <div className="flex flex-col gap-gutter-xs lg:hidden">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              02 // MATERIAL &amp; CRAFT
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              کالبدشکافی کیفیت و متریال
            </h2>
          </div>

          {/* Macro Photography (7 cols on desktop) */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="aspect-video w-full overflow-hidden">
              <img
                src={IMAGES.anatomyMacro}
                alt="نمای نزدیک متریال، دوخت و کفی کتونی اورجینال"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-gutter-md lg:px-gutter-lg py-2.5 lg:py-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="lg:hidden font-mono text-mono-sm text-light-secondary">
                LAB VERIFIED
              </span>
              <span className="hidden lg:inline font-mono text-mono-sm text-light-secondary">
                {activeSpec.specBadge}
              </span>

              <span className="lg:hidden font-label text-label-sm text-light-primary">
                بررسی دقیق پیش از ارسال
              </span>
              <span className="hidden lg:inline font-label text-label-md text-light-primary">
                بررسی دقیق متریال و دوخت پیش از ارسال
              </span>
            </div>
          </div>

          {/* Interactive Material Spec Tabs (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="hidden lg:flex flex-col gap-gutter-xs">
              <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
                02 // MATERIAL &amp; CRAFT
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                کالبدشکافی کیفیت و متریال
              </h2>
              <p className="font-body text-body-md text-light-secondary">
                هر کتونی در کیکزلب بر اساس کیفیت رویه، فناوری کفی میانی و اصالت دوخت انتخاب می‌شود.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm" id="anatomy-tabs">
              {ANATOMY_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isSelected}
                    className={
                      isSelected
                        ? 'text-right p-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-primary flex flex-col gap-gutter-xs transition-colors duration-state-change ease-state-change'
                        : 'text-right p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-on-surface flex flex-col gap-gutter-xs transition-colors duration-state-change ease-state-change'
                    }
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-title text-title-md text-light-on-surface">
                        {tab.title}
                      </span>
                      <span
                        className={
                          isSelected
                            ? 'material-symbols-outlined text-light-primary'
                            : 'material-symbols-outlined text-light-secondary'
                        }
                        aria-hidden="true"
                      >
                        {tab.icon}
                      </span>
                    </div>
                    <p className="lg:hidden font-body text-body-sm text-light-secondary">
                      {tab.descriptionMobile}
                    </p>
                    <p className="hidden lg:block font-body text-body-sm text-light-secondary">
                      {tab.descriptionDesktop}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
