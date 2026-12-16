import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import FaqAccordionItem from '@/components/FaqAccordionItem';
import { IMAGES } from '@/data/kicklab';
import { useStoreData } from '@/hooks/useStoreData';
import {
  animateNumericCounter,
  gsap,
  isReducedMotion,
  REDUCED_MOTION_QUERY,
  scrambleMonoElement,
} from '@/lib/motion';

const FAQ_FILTERS = [
  { id: 'all', labelDesktop: 'همه', labelMobile: 'همه' },
  { id: 'auth', labelDesktop: 'اصالت و پلمپ', labelMobile: 'اصالت' },
  { id: 'size', labelDesktop: 'سایز و تعویض', labelMobile: 'سایز و تعویض' },
  { id: 'ship', labelDesktop: 'ارسال و پرداخت', labelMobile: 'ارسال' },
];

/* MOCK DATA COMMENTED OUT FOR BACKEND TESTING
const FAQ_ITEMS = [
  {
    id: 'faq-original',
    cat: 'auth',
    defaultOpen: true,
    question: 'آیا تمامی کتونی‌های کیک‌لب ۱۰۰٪ اورجینال هستند؟',
    answerDesktop:
      'بله؛ تمامی محصولات کیک‌لب پیش از عرضه در آزمایشگاه اصالت‌سنجی ما از نظر کد SKU، دوخت داخلی، کفی و بسته‌بندی بررسی می‌شوند و همراه با تگ پلمپ QR و فاکتور رسمی ارسال می‌گردند.',
    answerMobile:
      'بله؛ تمامی محصولات پیش از عرضه در آزمایشگاه اصالت‌سنجی ما بررسی می‌شوند و همراه با تگ پلمپ QR ارسال می‌گردند.',
  },
  {
    id: 'faq-qr',
    cat: 'auth',
    question: 'چطور می‌توانم کد پلمپ QR روی کتونی را استعلام بگیرم؟',
    questionMobile: 'چطور کد پلمپ QR را استعلام بگیرم؟',
    answerDesktop:
      'با اسکن کد QR روی پلمپ اختصاصی کیک‌لب، مشخصات دقیق مدل، سایز، تاریخ کارشناسی و شماره سریال یکتای جفت خریداری‌شده برای شما نمایش داده می‌شود.',
    answerMobile:
      'با اسکن کد QR روی پلمپ اختصاصی کیک‌لب، مشخصات مدل، سایز و تاریخ کارشناسی جفت خریداری‌شده نمایش داده می‌شود.',
  },
  {
    id: 'faq-exchange',
    cat: 'size',
    question: 'اگر سایز کتونی مناسب نبود، امکان تعویض وجود دارد؟',
    questionMobile: 'شرایط تعویض سایز ۷۲ ساعته چیست؟',
    answerDesktop:
      'در صورت باز نشدن پلمپ اصالت و سالم بودن جعبه، تا ۷۲ ساعت پس از تحویل کالا امکان تعویض سایز بدون قیدوشرط وجود دارد. در صورت ناموجود بودن سایز جدید، مبلغ به‌صورت کامل عودت داده می‌شود.',
    answerMobile:
      'در صورت باز نشدن پلمپ اصالت و سالم بودن جعبه، تا ۷۲ ساعت پس از تحویل امکان تعویض سایز یا عودت کامل وجه وجود دارد.',
  },
  {
    id: 'faq-size-guide',
    cat: 'size',
    desktopOnly: true,
    question: 'چطور سایز دقیق EU خود را پیش از ثبت سفارش پیدا کنم؟',
    answerDesktop:
      'طول کف پای خود را بر حسب سانتی‌متر اندازه بگیرید و با جدول راهنمای سایز در صفحه هر محصول تطبیق دهید. همچنین کارشناسان ما پیش از ارسال برای تایید نهایی با شما تماس می‌گیرند.',
  },
  {
    id: 'faq-shipping',
    cat: 'ship',
    question: 'سفارش‌ها چطور و ظرف چند روز کاری ارسال می‌شوند؟',
    questionMobile: 'سفارش‌ها ظرف چند روز ارسال می‌شوند؟',
    answerDesktop:
      'سفارش‌های ثبت‌شده تا ساعت ۱۶ در تهران همان روز با پیک اختصاصی و بسته‌بندی دوجداره ارسال می‌شوند. سفارش‌های شهرستان با پست پیشتاز ویژه طی ۲ تا ۳ روز کاری تحویل داده می‌شوند.',
    answerMobile:
      'تهران ارسال همان‌روز با پیک اختصاصی و شهرستان‌ها طی ۲ تا ۳ روز کاری با پست پیشتاز ویژه.',
  },
  {
    id: 'faq-showroom',
    cat: 'ship',
    desktopOnly: true,
    question: 'آیا امکان مراجعه حضوری به شوروم تهران و تست سایز هست؟',
    answerDesktop:
      'بله؛ شوروم کیک‌لب در خیابان فرشته تهران از شنبه تا پنج‌شنبه (۱۱ تا ۲۱) میزبان شماست. برای مدل‌های کلکسیونی بخش Vault، هماهنگی تلفنی پیش از مراجعه الزامی است.',
  },
];
*/

export default function Contact() {
  const { faqItems, submitContactInquiry } = useStoreData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('پیگیری سفارش و ارسال');
  const [message, setMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [faqCat, setFaqCat] = useState('all');
  const [faqQuery, setFaqQuery] = useState('');

  const pageRef = useRef(null);
  const aboutTagRef = useRef(null);
  const kpiArchiveDesktopRef = useRef(null);
  const kpiAuthDesktopRef = useRef(null);
  const kpiExchangeDesktopRef = useRef(null);
  const kpiArchiveMobileRef = useRef(null);
  const kpiAuthMobileRef = useRef(null);
  const kpiExchangeMobileRef = useRef(null);
  const hasFaqFilteredRef = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        heroTl
          .from('.cnt-hero-copy', {
            opacity: 0,
            y: 16,
            duration: 0.48,
            stagger: 0.065,
            clearProps: 'transform,opacity',
          })
          .from(
            '.cnt-hero-media',
            {
              opacity: 0,
              scale: 0.97,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '.cnt-hero-img',
            {
              scale: 1.08,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0.08,
          );

        const stopTag = scrambleMonoElement(aboutTagRef.current, 'ABOUT KICKLAB // TEHRAN BOUTIQUE', {
          duration: 0.5,
        });

        animateNumericCounter(kpiArchiveDesktopRef.current, {
          end: 1200,
          prefix: '+',
          persian: true,
        });
        animateNumericCounter(kpiAuthDesktopRef.current, {
          end: 100,
          suffix: '٪',
          persian: true,
          useGrouping: false,
          delay: 0.08,
        });
        animateNumericCounter(kpiExchangeDesktopRef.current, {
          end: 72,
          suffix: 'h',
          persian: true,
          useGrouping: false,
          delay: 0.16,
        });

        animateNumericCounter(kpiArchiveMobileRef.current, {
          end: 1200,
          prefix: '+',
          persian: true,
        });
        animateNumericCounter(kpiAuthMobileRef.current, {
          end: 100,
          suffix: '٪',
          persian: true,
          useGrouping: false,
          delay: 0.08,
        });
        animateNumericCounter(kpiExchangeMobileRef.current, {
          end: 72,
          suffix: 'h',
          persian: true,
          useGrouping: false,
          delay: 0.16,
        });

        gsap.from('.cnt-channel-row', {
          opacity: 0,
          x: 18,
          duration: 0.42,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#contact-section', start: 'top 84%', once: true },
        });

        gsap.from('.cnt-form-card', {
          opacity: 0,
          y: 20,
          duration: 0.52,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#contact-section', start: 'top 84%', once: true },
        });

        return () => stopTag();
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        gsap.set('.cnt-hero-copy, .cnt-hero-media, .cnt-channel-row, .cnt-form-card', {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
        });
      });
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      if (!hasFaqFilteredRef.current) {
        hasFaqFilteredRef.current = true;
        return;
      }
      if (isReducedMotion()) return;
      const rows = pageRef.current?.querySelectorAll('.cnt-faq-row');
      if (!rows?.length) return;
      gsap.fromTo(
        rows,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.25,
          stagger: 0.035,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: pageRef, dependencies: [faqCat, faqQuery] },
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    await submitContactInquiry({
      fullName: name.trim(),
      phone: phone.trim(),
      topic,
      message: message.trim(),
    });
    setFormSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim();
    return faqItems
      .map((item) => ({
        ...item,
        id: item.id || item._id || item.questionDesktop,
        cat: item.category || 'general',
        question: item.questionDesktop || item.question,
      }))
      .filter((item) => {
        const catMatch = faqCat === 'all' || item.cat === faqCat;
        if (!catMatch) return false;
        if (!q) return true;
        const hay = `${item.question} ${item.questionMobile || ''} ${item.answerDesktop} ${item.answerMobile || ''}`;
        return hay.includes(q);
      });
  }, [faqCat, faqItems, faqQuery]);

  return (
    <div ref={pageRef}>
      {/* SECTION 1: ABOUT US (درباره کیک‌لب) */}
      <section className="bg-light-surface border-b border-light-outline-variant py-gutter-lg lg:py-section">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
          {/* Mobile Header + Image */}
          <div className="lg:hidden flex flex-col gap-gutter-md">
            <span dir="ltr" className="font-mono text-mono-sm text-light-primary">
              ABOUT KICKLAB // TEHRAN
            </span>
            <h1 className="font-display text-display-md-mobile text-light-on-surface text-balance">
              آرشیو تخصصی کتونی اورجینال در تهران
            </h1>
            <div className="aspect-[16/9] w-full rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <img
                src={IMAGES.lookbookSamba}
                alt="شوروم کیک‌لب"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="font-body text-body-md text-light-secondary text-pretty">
              کیک‌لب از سال ۱۴۰۰ با تست کارشناسی ۵ مرحله‌ای و پلمپ اختصاصی QR، کمیاب‌ترین اسنیکرهای اورجینال را بدون واسطه عرضه می‌کند.
            </p>
            <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span ref={kpiArchiveMobileRef} className="font-mono text-title-lg text-light-primary tabular-nums">+۱,۲۰۰</span>
                <span className="font-label text-label-sm text-light-secondary">مدل آرشیو</span>
              </div>
              <div className="flex flex-col">
                <span ref={kpiAuthMobileRef} className="font-mono text-title-lg text-light-on-surface tabular-nums">۱۰۰٪</span>
                <span className="font-label text-label-sm text-light-secondary">اصالت QR</span>
              </div>
              <div className="flex flex-col">
                <span ref={kpiExchangeMobileRef} className="font-mono text-title-lg text-light-on-surface tabular-nums">۷۲h</span>
                <span className="font-label text-label-sm text-light-secondary">تعویض سایز</span>
              </div>
            </div>
          </div>

          {/* Desktop Copy */}
          <div className="hidden lg:flex lg:col-span-7 flex-col gap-gutter-md">
            <div className="cnt-hero-copy flex items-center gap-gutter-xs text-light-secondary">
              <Link to="/" className="font-label text-label-md hover:text-light-on-surface">
                خانه
              </Link>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                chevron_left
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                درباره ما و تماس با کیک‌لب
              </span>
            </div>

            <span ref={aboutTagRef} dir="ltr" className="cnt-hero-copy font-mono text-mono-sm text-light-primary">
              ABOUT KICKLAB // TEHRAN BOUTIQUE
            </span>
            <h1 className="cnt-hero-copy font-display text-display-md text-light-on-surface text-balance">
              آرشیو تخصصی کتونی اورجینال؛ از آزمایشگاه اصالت تا استایل خیابانی
            </h1>
            <p className="cnt-hero-copy font-body text-body-lg text-light-secondary max-w-prose text-pretty">
              کیک‌لب (KICKLAB) از سال ۱۴۰۰ با هدف ایجاد یک مرجع شفاف و تخصصی برای کلکسیونرها و علاقه‌مندان به اسنیکرهای اورجینال در تهران تأسیس شد. ما بدون واسطه و با تست کارشناسی ۵ مرحله‌ای، تنها مدل‌هایی را عرضه می‌کنیم که از نظر متریال و اصالت ۱۰۰٪ تایید شده باشند.
            </p>

            <div className="cnt-hero-copy grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
              <div className="flex flex-col gap-1">
                <span ref={kpiArchiveDesktopRef} className="font-mono text-display-md text-light-primary tabular-nums">+۱,۲۰۰</span>
                <span className="font-label text-label-md text-light-secondary">
                  مدل آرشیو و تاییدشده
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span ref={kpiAuthDesktopRef} className="font-mono text-display-md text-light-on-surface tabular-nums">۱۰۰٪</span>
                <span className="font-label text-label-md text-light-secondary">
                  تضمین اصالت با پلمپ QR
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span ref={kpiExchangeDesktopRef} className="font-mono text-display-md text-light-on-surface tabular-nums">۷۲h</span>
                <span className="font-label text-label-md text-light-secondary">مهلت تعویض سایز</span>
              </div>
            </div>
          </div>

          {/* Desktop Image */}
          <div className="cnt-hero-media hidden lg:block lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden aspect-[4/3]">
            <img
              src={IMAGES.lookbookSamba}
              alt="شوروم و استایل خیابانی کیک‌لب"
              className="cnt-hero-img w-full h-full object-cover will-change-transform"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: CONTACT INFO CARDS & DIRECT MESSAGE FORM */}
      <section id="contact-section" className="py-gutter-xl lg:py-section bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-start">
          {/* Contact Channels & Showroom Address (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="hidden lg:inline font-mono text-mono-sm text-light-primary">
                01 // DIRECT CHANNELS
              </span>
              <h2 className="font-headline text-headline-sm lg:text-headline-lg text-light-on-surface">
                اطلاعات تماس و آدرس شوروم
              </h2>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
              <div className="cnt-channel-row p-gutter-md flex items-start gap-gutter-sm lg:gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-md lg:text-title-lg text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <div className="flex flex-col gap-1">
                  <span className="lg:hidden font-label text-label-md text-light-on-surface">
                    آدرس شوروم تهران
                  </span>
                  <span className="hidden lg:inline font-label text-label-lg text-light-on-surface">
                    آدرس شوروم و آزمایشگاه اصالت (تهران)
                  </span>
                  <p className="lg:hidden font-body text-body-sm text-light-secondary text-pretty">
                    خیابان فرشته (شهید فیاضی)، مجتمع نماد، طبقه ۲، واحد ۲۰۴
                  </p>
                  <p className="hidden lg:block font-body text-body-md text-light-secondary text-pretty">
                    تهران، خیابان فرشته (شهید فیاضی)، مجتمع تجاری اداری نماد، طبقه دوم، واحد ۲۰۴
                  </p>
                </div>
              </div>

              <div className="cnt-channel-row p-gutter-md flex items-start gap-gutter-sm lg:gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-md lg:text-title-lg text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  call
                </span>
                <div className="flex flex-col gap-1">
                  <span className="lg:hidden font-label text-label-md text-light-on-surface">
                    تلفن و واتساپ
                  </span>
                  <span className="hidden lg:inline font-label text-label-lg text-light-on-surface">
                    تلفن تماس و واتساپ پشتیبانی
                  </span>
                  <span dir="ltr" className="font-mono text-mono-sm lg:text-mono-md text-light-on-surface tabular-nums">
                    021-26204810 • 0912-4802210
                  </span>
                  <span className="hidden lg:inline font-body text-body-sm text-light-secondary">
                    پاسخگویی سریع سفارش‌ها و مشاوره سایز
                  </span>
                </div>
              </div>

              <div className="cnt-channel-row p-gutter-md flex items-start gap-gutter-sm lg:gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-md lg:text-title-lg text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <div className="flex flex-col gap-1">
                  <span className="lg:hidden font-label text-label-md text-light-on-surface">
                    ساعات کاری
                  </span>
                  <span className="hidden lg:inline font-label text-label-lg text-light-on-surface">
                    ساعات کاری شوروم
                  </span>
                  <span className="font-body text-body-sm lg:text-body-md text-light-secondary">
                    شنبه تا پنج‌شنبه • ۱۱:۰۰ تا ۲۱:۰۰
                  </span>
                  <span className="hidden lg:inline font-body text-body-sm text-light-secondary">
                    جمعه‌ها با هماهنگی قبلی
                  </span>
                </div>
              </div>

              <div className="cnt-channel-row p-gutter-md flex items-start gap-gutter-sm lg:gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-md lg:text-title-lg text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  mail
                </span>
                <div className="flex flex-col gap-1">
                  <span className="lg:hidden font-label text-label-md text-light-on-surface">
                    ایمیل و اینستاگرام
                  </span>
                  <span className="hidden lg:inline font-label text-label-lg text-light-on-surface">
                    ایمیل رسمی و شبکه‌های اجتماعی
                  </span>
                  <span dir="ltr" className="font-mono text-mono-sm text-light-on-surface">
                    hello@kicklab.ir • @kicklab.tehran
                  </span>
                </div>
              </div>
            </div>

            {/* Dark Location Card (Desktop) */}
            <div className="cnt-channel-row hidden lg:flex bg-light-inverse-surface text-light-inverse-on-surface rounded-md p-gutter-md items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="kl-beacon-ring absolute inline-flex h-full w-full rounded-full bg-light-primary" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-light-primary" />
                  </span>
                  <span dir="ltr" className="font-mono text-mono-sm text-light-inverse-primary">
                    GPS // 35.7925° N, 51.4258° E
                  </span>
                </div>
                <span className="font-body text-body-sm text-dark-secondary">
                  دسترسی آسان از ایستگاه مترو تجریش + پارکینگ اختصاصی مجتمع
                </span>
              </div>
              <span className="material-symbols-outlined text-headline-md text-light-inverse-primary shrink-0" aria-hidden="true">
                map
              </span>
            </div>
          </div>

          {/* Direct Message & Sourcing Request Form (7 cols) */}
          <div className="cnt-form-card lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="hidden lg:inline font-mono text-mono-sm text-light-primary">
                02 // SEND A MESSAGE
              </span>
              <h2 className="lg:hidden font-title text-title-lg text-light-on-surface">
                ارسال پیام مستقیم
              </h2>
              <h2 className="hidden lg:block font-headline text-headline-lg text-light-on-surface">
                ارسال پیام یا درخواست تأمین مدل خاص
              </h2>
              <p className="hidden lg:block font-body text-body-md text-light-secondary text-pretty">
                برای پیگیری سفارش، مشاوره سایزبندی یا سفارش اختصاصی مدل‌های کمیاب فرم زیر را تکمیل کنید.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="contact-name" className="hidden lg:block font-label text-label-md text-light-on-surface">
                  نام و نام خانوادگی
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="نام و نام خانوادگی"
                  aria-label="نام و نام خانوادگی"
                  className="w-full bg-light-surface border border-light-outline-variant rounded px-3 lg:px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="contact-phone" className="hidden lg:block font-label text-label-md text-light-on-surface">
                  شماره تماس یا ایمیل
                </label>
                <input
                  id="contact-phone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="شماره تماس یا ایمیل"
                  aria-label="شماره تماس یا ایمیل"
                  className="w-full bg-light-surface border border-light-outline-variant rounded px-3 lg:px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="hidden lg:flex md:col-span-2 flex-col gap-gutter-xs">
                <label htmlFor="contact-topic" className="font-label text-label-md text-light-on-surface">
                  موضوع پیام
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-light-surface border border-light-outline-variant rounded px-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option>پیگیری سفارش و ارسال</option>
                  <option>مشاوره دقیق انتخاب سایز</option>
                  <option>درخواست تأمین مدل کمیاب (Sourcing)</option>
                  <option>هماهنگی بازدید حضوری از شوروم</option>
                </select>
              </div>

              <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                <label htmlFor="contact-msg" className="hidden lg:block font-label text-label-md text-light-on-surface">
                  متن پیام شما
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="نام مدل، سایز مورد نظر یا شماره سفارش خود را بنویسید..."
                  aria-label="متن پیام"
                  className="w-full bg-light-surface border border-light-outline-variant rounded px-3 lg:px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-secondary focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md pt-gutter-xs">
                {formSubmitted ? (
                  <span role="status" className="kl-modal-enter font-label text-label-sm lg:text-label-md text-light-primary">
                    پیام شما با موفقیت ثبت شد؛ همکاران ما به‌زودی تماس می‌گیرند.
                  </span>
                ) : null}
                <button
                  type="submit"
                  className="kl-press w-full lg:w-auto inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-xl py-2.5 lg:py-3 rounded font-label text-label-lg lg:mr-auto"
                >
                  <span>ارسال پیام</span>
                  <span className="hidden lg:inline material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* SECTION 3: MERGED FAQ SECTION */}
      <section id="faq-section" className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span dir="ltr" className="hidden lg:inline font-mono text-mono-sm text-light-primary">
                03 // FAQ &amp; HELP CENTER
              </span>
              <span dir="ltr" className="lg:hidden font-mono text-mono-sm text-light-primary">
                03 // FAQ &amp; SUPPORT
              </span>
              <h2 className="font-headline text-headline-sm lg:text-headline-lg text-light-on-surface text-balance">
                سوالات متداول خریداران
              </h2>
              <p className="font-body text-body-sm lg:text-body-md text-light-secondary max-w-prose text-pretty">
                پاسخ شفاف به پرسش‌های رایج درباره تضمین اصالت کالا، نحوه استعلام پلمپ، ارسال فوری و تعویض سایز ۷۲ ساعته.
              </p>
            </div>

            {/* Desktop Filter Chips */}
            <div className="hidden lg:flex flex-wrap items-center gap-gutter-xs">
              {FAQ_FILTERS.map((filter) => {
                const isSelected = faqCat === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setFaqCat(filter.id)}
                    aria-pressed={isSelected}
                    className={
                      isSelected
                        ? 'bg-light-on-surface text-light-surface px-gutter-md py-2 rounded font-label text-label-md border border-light-on-surface transition-colors duration-state-change ease-state-change'
                        : 'bg-light-surface-container-low text-light-on-surface px-gutter-md py-2 rounded font-label text-label-md border border-light-outline-variant transition-colors duration-state-change ease-state-change'
                    }
                  >
                    {filter.labelDesktop}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <span
              className="material-symbols-outlined text-title-md text-light-secondary absolute right-3 lg:right-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="جستجو در سوالات (مثلاً: اصالت، تعویض سایز، ارسال تهران)..."
              aria-label="جستجو در سوالات متداول"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-secondary rounded pr-10 lg:pr-11 pl-3 lg:pl-gutter-md py-2.5 lg:py-3 font-body text-body-md focus:outline-none focus:border-light-on-surface focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>

          {/* Mobile Filter Chips */}
          <div className="flex lg:hidden items-center gap-gutter-xs overflow-x-auto pb-1">
            {FAQ_FILTERS.map((filter) => {
              const isSelected = faqCat === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setFaqCat(filter.id)}
                  aria-pressed={isSelected}
                  className={
                    isSelected
                      ? 'shrink-0 bg-light-on-surface text-light-surface px-3 py-1.5 rounded font-label text-label-md border border-light-on-surface'
                      : 'shrink-0 bg-light-surface-container-low text-light-on-surface px-3 py-1.5 rounded font-label text-label-md border border-light-outline-variant'
                  }
                >
                  {filter.labelMobile}
                </button>
              );
            })}
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {filteredFaqs.length === 0 ? (
              <div className="p-gutter-lg text-center font-body text-body-md text-light-secondary">
                سوالی با این عبارت پیدا نشد.
              </div>
            ) : (
              filteredFaqs.map((item) => (
                <FaqAccordionItem
                  key={item.id}
                  defaultOpen={item.defaultOpen}
                  className={`cnt-faq-row ${item.desktopOnly ? 'hidden lg:block p-gutter-lg' : 'p-gutter-md lg:p-gutter-lg'}`}
                  summaryClassName="font-title text-title-md lg:text-title-lg text-light-on-surface"
                  question={
                    <>
                      <span className="lg:hidden">{item.questionMobile || item.question}</span>
                      <span className="hidden lg:inline">{item.question}</span>
                    </>
                  }
                >
                  <p className="lg:hidden font-body text-body-sm text-light-secondary pt-gutter-sm text-pretty">
                    {item.answerMobile || item.answerDesktop}
                  </p>
                  <p className="hidden lg:block font-body text-body-md text-light-secondary pt-gutter-sm text-pretty max-w-prose">
                    {item.answerDesktop}
                  </p>
                </FaqAccordionItem>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
