/**
 * Single source of truth for KICKLAB storefront identity and navigation.
 */
export const siteConfig = {
  name: 'KICKLAB',
  persianName: 'کیکزلب',
  mobileName: 'کیک‌لب',
  logoUrl: '/images/kicklab-logo.png',
  taglineDesktop: 'آرشیو و بوتیک کتونی',
  taglineMobile: 'بوتیک کتونی',
  description:
    'بوتیک تخصصی کتونی‌های اورجینال خیابانی، روزمره و ورزشی با ضمانت اصالت.',
  navLinks: [
    { href: '#catalog-matrix', label: 'دسته‌بندی محصولات' },
    { href: '#bento-drops', label: 'دراپ‌های ویژه' },
    { href: '#vault', label: 'کالکشن کمیاب‌ها' },
    { href: '#anatomy', label: 'متریال ساخت' },
    { href: '#journal', label: 'مجله کتونی' },
    { href: '#contact', label: 'درباره ما' },
  ],
  footerColumns: {
    categories: [
      { href: '#catalog-matrix', label: 'کتونی روزمره' },
      { href: '#catalog-matrix', label: 'رانینگ و پیاده‌روی', mobileLabel: 'رانینگ' },
      { href: '#catalog-matrix', label: 'بسکتبال و ورزشی' },
    ],
    brands: [
      { href: '#bento-drops', label: 'Nike & Air Jordan' },
      { href: '#bento-drops', label: 'Adidas Originals' },
      { href: '#bento-drops', label: 'New Balance & Asics' },
    ],
    support: [
      { href: '#anatomy', label: 'تضمین اصالت کالا', mobileLabel: 'تضمین اصالت' },
      { href: '#catalog-matrix', label: 'راهنمای انتخاب سایز', mobileHref: '#faq', mobileLabel: 'سوالات متداول' },
      { href: '#top', label: '۷۲ ساعت مهلت تعویض', mobileLabel: '۷۲ ساعت تعویض' },
      { href: '/contact', label: 'درباره ما و تماس با کیک‌لب', mobileLabel: 'تماس با ما' },
    ],
  },
};

export default siteConfig;
