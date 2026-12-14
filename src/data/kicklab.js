export const IMAGES = {
  logo: '/images/kicklab-logo.png',
  heroJordanBred: '/images/hero_jordan_bred.jpg',
  nb9060: '/images/sneaker_nb_9060.jpg',
  sambaWhite: '/images/sneaker_samba_white.jpg',
  asicsGelNyc: '/images/sneaker_asics_gel_nyc.jpg',
  killshot2: '/images/sneaker_nike_killshot_2.jpg',
  bentoJordanBredToe: '/images/bento_jordan_bred_toe.jpg',
  anatomyMacro: '/images/anatomy_macro.jpg',
  vaultBasketballPro: '/images/vault_basketball_pro.jpg',
  lookbookNb9060: '/images/lookbook_nb_9060.jpg',
  lookbookSamba: '/images/lookbook_samba_og.jpg',
  lookbookAsics: '/images/lookbook_asics_gel.jpg',
};

export const HERO_MODELS = [
  {
    id: 'aj1-reversed-bred',
    shortName: 'AJ1 Low',
    shortPrice: '۲۹.۹M',
    brand: 'NIKE // AIR JORDAN',
    sku: 'SKU: 553558-606',
    stockDesktop: 'موجود در انبار تهران • ۶ جفت',
    stockMobile: 'موجود • ۶ جفت',
    img: IMAGES.heroJordanBred,
    alt: 'Air Jordan 1 Low Reversed Bred',
    thumbAlt: 'Jordan 1 Low',
    title: "Air Jordan 1 Low 'Reversed Bred'",
    materialDesktop: 'چرم طبیعی دانه کامل • کفی Air-Sole • سایزبندی EU 40–45',
    materialMobile: 'چرم طبیعی دانه کامل • کفی Air-Sole • EU 40–45',
    price: '۲۹,۹۹۰,۰۰۰ تومان',
    priceNumeric: 29990000,
    sizes: ['40', '41', '42', '43', '44', '45'],
  },
  {
    id: 'nb-9060-grey-matter',
    shortName: 'NB 9060',
    shortPrice: '۲۸.۹M',
    brand: 'NEW BALANCE // LIFESTYLE',
    sku: 'SKU: U9060ZGD',
    stockDesktop: 'موجود در انبار تهران • ۴ جفت',
    stockMobile: 'موجود • ۴ جفت',
    img: IMAGES.nb9060,
    alt: 'New Balance 9060 Grey Matter',
    thumbAlt: 'NB 9060',
    title: 'New Balance 9060 — Grey Matter',
    materialDesktop: 'جیر طبیعی و مش تنفس‌پذیر • کفی دوگانه ABZORB • EU 40–45',
    materialMobile: 'جیر طبیعی و مش تنفس‌پذیر • EU 40–45',
    price: '۲۸,۹۹۰,۰۰۰ تومان',
    priceNumeric: 28990000,
    sizes: ['40', '41', '42', '43', '44', '45'],
  },
  {
    id: 'adidas-samba-og',
    shortName: 'Samba OG',
    shortPrice: '۱۹.۹M',
    brand: 'ADIDAS ORIGINALS // CLASSIC',
    sku: 'SKU: B75806',
    stockDesktop: 'موجود در انبار تهران • ۹ جفت',
    stockMobile: 'موجود • ۹ جفت',
    img: IMAGES.sambaWhite,
    alt: 'Adidas Samba OG Cloud White',
    thumbAlt: 'Samba OG',
    title: 'Adidas Samba OG — Cloud White',
    materialDesktop: 'چرم کامل و زیره گام طبیعی • مردانه و زنانه • EU 36–44',
    materialMobile: 'چرم کامل و زیره گام طبیعی • EU 36–44',
    price: '۱۹,۹۹۰,۰۰۰ تومان',
    priceNumeric: 19990000,
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
  },
];

export const CATEGORIES = [
  {
    num: '01',
    slug: 'casual',
    monoDesktop: 'LIFESTYLE • ۵۴ مدل',
    countMobile: '۵۴ مدل',
    titleDesktop: 'کتونی روزمره',
    titleMobile: 'کتونی روزمره',
    description: 'مدل‌های کلاسیک، رترو و اسنیکرهای خیابانی',
  },
  {
    num: '02',
    slug: 'running',
    monoDesktop: 'RUNNING • ۳۲ مدل',
    countMobile: '۳۲ مدل',
    titleDesktop: 'رانینگ و پیاده‌روی',
    titleMobile: 'رانینگ',
    description: 'کفی‌های سبک با جذب ضربه بالا',
  },
  {
    num: '03',
    slug: 'basketball',
    monoDesktop: 'BASKETBALL • ۱۸ مدل',
    countMobile: '۱۸ مدل',
    titleDesktop: 'بسکتبال و سالن',
    titleMobile: 'بسکتبال و سالن',
    description: 'حمایت مچ و چسبندگی حرفه‌ای',
  },
  {
    num: '04',
    slug: 'all',
    monoDesktop: 'TRAINING • ۲۶ مدل',
    countMobile: '۲۶ مدل',
    titleDesktop: 'ورزشی و کراسفیت',
    titleMobile: 'ورزشی و کراسفیت',
    description: 'ثبات بالا برای تمرینات قدرتی و باشگاه',
  },
];

export const ANATOMY_TABS = [
  {
    id: 0,
    icon: 'layers',
    title: '۰۱. رویه جیر طبیعی و مش تنفس‌پذیر',
    descriptionDesktop:
      'استفاده از چرم نوبوک و مش صنعتی برای گردش هوا و فرم‌گیری دقیق روی پا بدون تغییر شکل.',
    descriptionMobile:
      'استفاده از چرم نوبوک و مش صنعتی برای گردش هوا و فرم‌گیری دقیق روی پا.',
    specBadge: 'UPPER // NUBUCK & ENGINEERED MESH',
  },
  {
    id: 1,
    icon: 'compress',
    title: '۰۲. کفی میانی GEL و فوم واکنش‌گرا',
    descriptionDesktop:
      'جذب ضربه در پاشنه و پنجه برای پیاده‌روی طولانی و دویدن شهری با کمترین فشار به زانو.',
    descriptionMobile:
      'جذب ضربه در پاشنه و پنجه برای پیاده‌روی طولانی و دویدن شهری.',
    specBadge: 'MIDSOLE // DUAL-DENSITY GEL CUSHION',
  },
  {
    id: 2,
    icon: 'texture',
    title: '۰۳. زیره رابر و گام ضدلغزش',
    descriptionDesktop:
      'آج‌بندی مهندسی‌شده برای چسبندگی بالا روی آسفالت خیس و کفپوش سالن بسکتبال.',
    descriptionMobile:
      'آج‌بندی مهندسی‌شده برای چسبندگی بالا روی آسفالت و کفپوش سالن.',
    specBadge: 'OUTSOLE // HIGH-TRACTION NATURAL GUM',
  },
];

export const CATALOG_PRODUCTS = [
  {
    id: 'nb-9060',
    title: 'New Balance 9060',
    brand: 'NEW BALANCE',
    brandRange: 'NEW BALANCE • EU 40–45',
    categories: ['casual'],
    sizes: ['40', '41', '42', '43', '44', '45'],
    price: '۲۸,۹۹۰,۰۰۰ تومان',
    priceNumeric: 28990000,
    img: IMAGES.nb9060,
    alt: 'New Balance 9060',
  },
  {
    id: 'adidas-samba',
    title: 'Adidas Samba OG',
    brand: 'ADIDAS',
    brandRange: 'ADIDAS • EU 36–44',
    categories: ['casual'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
    price: '۱۹,۹۹۰,۰۰۰ تومان',
    priceNumeric: 19990000,
    img: IMAGES.sambaWhite,
    alt: 'Adidas Samba OG',
  },
  {
    id: 'asics-gel-nyc',
    title: 'Asics GEL-NYC',
    brand: 'ASICS',
    brandRange: 'ASICS • EU 39–45',
    categories: ['running'],
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    price: '۲۶,۵۹۰,۰۰۰ تومان',
    priceNumeric: 26590000,
    img: IMAGES.asicsGelNyc,
    alt: 'Asics GEL-NYC',
  },
  {
    id: 'nike-killshot-2',
    title: 'Nike Killshot 2',
    brand: 'NIKE',
    brandRange: 'NIKE • EU 38–45',
    categories: ['casual', 'basketball'],
    sizes: ['38', '39', '40', '41', '42', '43', '44', '45'],
    price: '۱۶,۹۹۰,۰۰۰ تومان',
    priceNumeric: 16990000,
    img: IMAGES.killshot2,
    alt: 'Nike Killshot 2',
  },
];

export const CATEGORY_CHIPS = [
  { id: 'all', desktopLabel: 'همه مدل‌ها', mobileLabel: 'همه' },
  { id: 'casual', desktopLabel: 'روزمره', mobileLabel: 'روزمره' },
  { id: 'running', desktopLabel: 'رانینگ', mobileLabel: 'رانینگ' },
  { id: 'basketball', desktopLabel: 'بسکتبال و ورزشی', mobileLabel: 'بسکتبال' },
];

export const SIZE_CHIPS = [
  { id: '36', mobileVisible: true },
  { id: '37', mobileVisible: false },
  { id: '38', mobileVisible: true },
  { id: '39', mobileVisible: false },
  { id: '40', mobileVisible: true },
  { id: '41', mobileVisible: true },
  { id: '42', mobileVisible: true },
  { id: '43', mobileVisible: true },
  { id: '44', mobileVisible: true },
  { id: '45', mobileVisible: true },
];

export const BRANDS_ROSTER = ['NIKE', 'JORDAN', 'ADIDAS', 'NEW BALANCE', 'ASICS', 'PUMA'];

export const TRUST_GUARANTEES = [
  {
    icon: 'verified',
    title: 'تضمین ۱۰۰٪ اصالت',
    descriptionDesktop: 'ارسال تمامی محصولات با جعبه اورجینال و فاکتور رسمی بدون هیچ کالای فیک.',
    descriptionMobile: 'ارسال تمامی محصولات با جعبه اورجینال و فاکتور رسمی.',
    showOnMobile: true,
  },
  {
    icon: 'published_with_changes',
    title: '۷۲ ساعت تعویض بی‌قیدوشرط',
    descriptionDesktop: 'در صورت عدم تطابق سایز تا ۳ روز امکان تعویض یا عودت وجه وجود دارد.',
    descriptionMobile: 'امکان تعویض سایز یا عودت وجه تا ۳ روز پس از تحویل.',
    showOnMobile: true,
  },
  {
    icon: 'local_shipping',
    title: 'ارسال سریع از انبار',
    titleMobile: 'ارسال سریع از انبار تهران',
    descriptionDesktop: 'تحویل فوری در تهران و ارسال پیشتاز ۲ روزه به سراسر کشور.',
    descriptionMobile: 'تحویل فوری در تهران و ارسال پیشتاز ۲ روزه به سراسر کشور.',
    showOnMobile: true,
  },
  {
    icon: 'support_agent',
    title: 'مشاوره تخصصی سایز',
    descriptionDesktop: 'راهنمایی دقیق بر اساس طول پا (سانتی‌متر) و قالب هر مدل.',
    descriptionMobile: 'راهنمایی دقیق بر اساس طول پا (سانتی‌متر) و قالب هر مدل.',
    showOnMobile: false,
  },
];

export const LOOKBOOK_ITEMS = [
  {
    id: 'lookbook-nb',
    title: 'New Balance 9060',
    subtitleDesktop: 'ست با شلوار جین واید',
    subtitleMobile: 'ست با شلوار جین واید',
    img: IMAGES.lookbookNb9060,
    alt: 'ست جین و New Balance 9060',
    priceNumeric: 28990000,
    price: '۲۸,۹۹۰,۰۰۰ تومان',
  },
  {
    id: 'lookbook-samba',
    title: 'Adidas Samba OG',
    subtitleDesktop: 'ست مینیمال مشکی و سفید',
    subtitleMobile: 'ست مینیمال مشکی',
    img: IMAGES.lookbookSamba,
    alt: 'ست پارچه‌ای مشکی و Adidas Samba',
    priceNumeric: 19990000,
    price: '۱۹,۹۹۰,۰۰۰ تومان',
  },
  {
    id: 'lookbook-asics',
    title: 'Asics GEL-NYC',
    subtitleDesktop: 'ست اسپرت و رانینگ شهری',
    subtitleMobile: 'ست اسپرت شهری',
    img: IMAGES.lookbookAsics,
    alt: 'ست جاگر و Asics GEL-NYC',
    priceNumeric: 26590000,
    price: '۲۶,۵۹۰,۰۰۰ تومان',
  },
];

export const JOURNAL_ARTICLES = [
  {
    num: '01',
    metaDesktop: 'AUTHENTICITY GUIDE • ۵ دقیقه مطالعه',
    metaMobile: 'AUTHENTICITY • ۵ دقیقه',
    title: 'چطور کتونی اورجینال را از های‌کپی تشخیص دهیم؟',
    summaryDesktop:
      'بررسی کد SKU لیبل زبانه، کیفیت دوخت زیره میانی و بسته‌بندی استاندارد برندهای نایک، آدیداس و اسیکس.',
    summaryMobile: 'بررسی کد SKU لیبل زبانه، کیفیت دوخت و بسته‌بندی استاندارد.',
  },
  {
    num: '02',
    metaDesktop: 'STYLING • ۴ دقیقه مطالعه',
    metaMobile: 'STYLING • ۴ دقیقه',
    title: 'کتونی مناسب شلوار کارگو و استایل واید',
    summaryDesktop:
      'معرفی ۴ مدل چانکی و رترو رانینگ از جمله New Balance 9060 برای تعادل فرم در استایل خیابانی.',
    summaryMobile: 'معرفی ۴ مدل چانکی و رترو رانینگ برای استایل خیابانی.',
  },
  {
    num: '03',
    metaDesktop: 'SIZING • ۳ دقیقه مطالعه',
    metaMobile: 'SIZING • ۳ دقیقه',
    title: 'راهنمای دقیق سایزبندی EU و سانتی‌متر (CM)',
    summaryDesktop:
      'تفاوت قالب مدل‌های بسکتبال، رانینگ و کلاسیک چرمی تا بدون ریسک سایز دقیق خودتان را انتخاب کنید.',
    summaryMobile: 'تفاوت قالب مدل‌های بسکتبال، رانینگ و کلاسیک چرمی.',
  },
];

export const FAQ_ITEMS = [
  {
    questionDesktop: 'آیا تمامی کتونی‌های کیکزلب ۱۰۰٪ اورجینال هستند؟',
    questionMobile: 'آیا تمامی کتونی‌ها ۱۰۰٪ اورجینال هستند؟',
    answerDesktop:
      'بله، تمامی محصولات کیکزلب با ضمانت ۱۰۰٪ اصالت، جعبه اصلی و فاکتور رسمی ارسال می‌شوند و هیچ کالای فیک یا های‌کپی در فروشگاه عرضه نمی‌شود.',
    answerMobile:
      'بله، تمامی محصولات KICKLAB با ضمانت ۱۰۰٪ اصالت، جعبه اصلی و فاکتور رسمی ارسال می‌شوند.',
    defaultOpen: true,
  },
  {
    questionDesktop: 'اگر سایز کتونی مناسب نبود، امکان تعویض یا مرجوعی هست؟',
    questionMobile: 'شرایط تعویض سایز چگونه است؟',
    answerDesktop:
      'شما تا ۷۲ ساعت پس از تحویل مرسوله، در صورت استفاده نشدن کفش در فضای بیرون، می‌توانید درخواست تعویض سایز یا عودت کامل وجه ثبت کنید.',
    answerMobile: 'تا ۷۲ ساعت پس از تحویل مرسوله امکان تعویض سایز یا عودت کامل وجه وجود دارد.',
    defaultOpen: false,
  },
  {
    questionDesktop: 'سفارش‌ها چطور و ظرف چند روز کاری ارسال می‌شوند؟',
    questionMobile: 'ارسال سفارش‌ها چقدر زمان می‌برد؟',
    answerDesktop:
      'تمامی سفارش‌های موجود در انبار تهران همان روز یا حداکثر طی ۱ روز کاری با پیک اختصاصی در تهران و پست پیشتاز به سراسر ایران ارسال می‌شوند.',
    answerMobile: 'تحویل فوری در تهران و ارسال پیشتاز ۲ روزه به سراسر کشور انجام می‌شود.',
    defaultOpen: false,
  },
];
