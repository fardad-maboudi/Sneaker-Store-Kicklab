import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { useStoreData } from '@/hooks/useStoreData';
import { gsap, REDUCED_MOTION_QUERY, scrambleMonoElement } from '@/lib/motion';

export default function DropClubSection() {
  const { submitDropAlert } = useStoreData();
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const sectionRef = useRef(null);
  const tagRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.drop-club-item', {
          opacity: 0,
          y: 18,
          duration: 0.48,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 94%',
            once: true,
            onEnter: () =>
              scrambleMonoElement(tagRef.current, '09 // DROP ALERTS & SOURCING', { duration: 0.45 }),
          },
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.drop-club-item', { opacity: 1, y: 0 });
      });
    },
    { scope: sectionRef },
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!contact.trim()) return;
    await submitDropAlert({ contact: contact.trim(), subscriptionType: 'drop_club' });
    setSubmitted(true);
    setContact('');
  }

  return (
    <section
      ref={sectionRef}
      id="drop-club"
      className="bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xl lg:py-section"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
        <div className="drop-club-item lg:col-span-7 flex flex-col gap-gutter-sm">
          <span dir="ltr" className="lg:hidden font-mono text-mono-sm text-light-inverse-primary">
            09 // DROP ALERTS
          </span>
          <span
            ref={tagRef}
            dir="ltr"
            className="hidden lg:inline font-mono text-mono-sm text-light-inverse-primary"
          >
            09 // DROP ALERTS &amp; SOURCING
          </span>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-inverse-on-surface text-balance">
            اولین نفر از دراپ‌های کمیاب باخبر شو
          </h2>
          <p className="lg:hidden font-body text-body-md text-dark-secondary">
            شماره موبایل یا ایمیل خود را ثبت کنید تا به محض شارژ مجدد اطلاع‌رسانی دریافت کنید.
          </p>
          <p className="hidden lg:block font-body text-body-lg text-dark-secondary max-w-prose text-pretty">
            شماره موبایل یا ایمیل خود را ثبت کنید تا به محض شارژ مجدد سایزهای کمیاب یا ورود کالکشن جدید، اطلاع‌رسانی فوری دریافت کنید.
          </p>
        </div>

        <div className="drop-club-item lg:col-span-5 flex flex-col gap-gutter-sm">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-gutter-sm">
            <input
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (submitted) setSubmitted(false);
              }}
              placeholder="شماره موبایل یا ایمیل شما..."
              aria-label="شماره موبایل یا ایمیل"
              className="flex-1 bg-dark-surface-container-low border border-dark-outline-variant text-light-inverse-on-surface placeholder:text-dark-secondary rounded px-gutter-md py-3 font-body text-body-md focus:outline-none focus:border-light-inverse-primary focus-visible:ring-2 focus-visible:ring-light-inverse-primary"
            />
            <button
              type="submit"
              className="kl-press inline-flex items-center justify-center gap-gutter-xs bg-light-primary-container text-light-on-primary-container hover:bg-light-primary px-gutter-lg py-3 rounded font-label text-label-lg shrink-0"
            >
              <span>عضویت در باشگاه دراپ</span>
            </button>
          </form>
          {submitted ? (
            <p role="status" className="kl-modal-enter font-label text-label-sm text-light-inverse-primary">
              عضویت شما با موفقیت ثبت شد؛ پیش از انتشار هر دراپ جدید اطلاع‌رسانی می‌شوید.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
