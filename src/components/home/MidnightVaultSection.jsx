import { useEffect, useState } from 'react';
import { IMAGES } from '@/data/kicklab';
import { useCart } from '@/hooks/useCart';

function formatCountdown(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
}

export default function MidnightVaultSection() {
  const { addToCart } = useCart();
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60 + 32);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60 + 32));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const timerText = formatCountdown(secondsLeft);

  return (
    <section
      id="vault"
      className="bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xl lg:py-section"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Vault Header with Live Countdown */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm lg:gap-gutter-lg border-b border-dark-outline-variant pb-gutter-md lg:pb-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
              03 // THE MIDNIGHT VAULT
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-inverse-on-surface">
              کلکسیون کمیاب و بسکتبال
            </h2>
          </div>

          <div className="flex items-center justify-between md:justify-start gap-gutter-md bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md lg:px-gutter-lg py-2.5 lg:py-3 rounded-md">
            <span className="md:hidden font-label text-label-sm text-dark-secondary">
              زمان تا دراپ بعدی:
            </span>
            <span className="hidden md:inline font-label text-label-md text-dark-secondary">
              زمان باقی‌مانده تا دراپ بعدی:
            </span>
            <span
              id="vault-timer"
              dir="ltr"
              className="font-mono text-mono-md text-light-inverse-primary tabular-nums"
            >
              {timerText}
            </span>
          </div>
        </div>

        {/* Vault Hero Feature */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-7">
            <div className="aspect-video w-full rounded-md overflow-hidden border border-dark-outline-variant">
              <img
                src={IMAGES.vaultBasketballPro}
                alt="کتونی بسکتبال مشکی و قرمز نسخه محدود"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start gap-gutter-md lg:gap-gutter-lg">
            <span className="font-label text-label-sm bg-light-primary-container text-light-on-primary-container px-2.5 lg:px-3 py-1 rounded-sm">
              تعداد محدود • فقط ۲ جفت
            </span>

            <h3 className="font-headline text-headline-sm lg:text-headline-lg text-light-inverse-on-surface">
              نسخه‌های پرفورمنس و سالن برای بازی بی‌نقص
            </h3>

            <p className="lg:hidden font-body text-body-md text-dark-secondary text-pretty">
              طراحی‌شده برای شتاب ناگهانی و حمایت کامل از مچ پا در زمین بسکتبال.
            </p>
            <p className="hidden lg:block font-body text-body-lg text-dark-secondary text-pretty">
              طراحی‌شده برای شتاب ناگهانی، حمایت کامل از مچ پا و کنترل کامل در تغییر جهت‌های سریع زمین بسکتبال.
            </p>

            <div className="w-full lg:w-auto flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    id: 'vault-basketball-pro',
                    title: 'Vault Basketball Pro',
                    price: '۳۴,۵۰۰,۰۰۰ تومان',
                    priceNumeric: 34500000,
                    img: IMAGES.vaultBasketballPro,
                    size: '43',
                  })
                }
                className="w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm bg-light-primary-container text-light-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <span>رزرو و خرید فوری</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
