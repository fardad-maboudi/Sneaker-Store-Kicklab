import {
  extractJoorchinError,
  getRecordId,
  joorchinClient,
  unwrapRecord,
  unwrapRows,
} from '@/lib/joorchin';

export const CART_SESSION_STORAGE_KEY = 'kicklab_cart_session_id_v1';

export function getOrCreateCartSessionId() {
  try {
    let existing = window.localStorage.getItem(CART_SESSION_STORAGE_KEY);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `kl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(CART_SESSION_STORAGE_KEY, existing);
    }
    return existing;
  } catch {
    return `kl-session-${Date.now()}`;
  }
}

export const SHIPPING_METHODS = [
  {
    id: 'courier_tehran',
    code: 'EXPRESS // TEHRAN',
    title: 'پیک اکسپرس کیک‌لب (تهران)',
    eta: 'تحویل امروز یا فردا • بازه ۲ تا ۴ ساعته',
    description: 'ارسال اختصاصی با بسته‌بندی دابل‌باکس و پلمب اصالت از انبار فرشته.',
    cost: 180000,
    freeThreshold: 25000000,
    icon: 'local_shipping',
    kind: 'manual',
  },
  {
    id: 'pishtaz',
    code: 'NATIONWIDE // POST & TIPAX',
    title: 'ارسال ویژه سراسر کشور (تیپاکس / پیشتاز)',
    eta: '۲ تا ۳ روز کاری با کد رهگیری',
    description: 'بیمه کامل مرسوله تا لحظه تحویل در تمام شهرهای ایران.',
    cost: 240000,
    freeThreshold: 30000000,
    icon: 'package_2',
    kind: 'manual',
  },
  {
    id: 'pickup',
    code: 'SHOWROOM // PICKUP',
    title: 'تحویل حضوری از شوروم تهران',
    eta: 'آماده تحویل در همان روز (ساعت ۱۱ تا ۲۱)',
    description: 'تست سایز و بررسی حضوری در شوروم کیک‌لب — خیابان فرشته.',
    cost: 0,
    freeThreshold: 0,
    icon: 'storefront',
    kind: 'pickup',
  },
];

/**
 * Supported gateways derived from Joorchin ecommerce checkout contract
 * (app-scoped; avoids CORS-blocked platform /api/v1/payments/gateways).
 */
export const ECOMMERCE_GATEWAYS = [
  {
    id: 'cardtocard',
    nameFa: 'کارت به کارت بانکی',
    type: 'manual',
    kind: 'manual',
    banks: ['انتقال مستقیم شتابی'],
    callbackMethod: 'GET',
    live: true,
  },
  {
    id: 'cod',
    nameFa: 'پرداخت در محل',
    type: 'manual',
    kind: 'manual',
    banks: ['کارتخوان سیار / نقد'],
    callbackMethod: 'GET',
    live: true,
  },
  {
    id: 'zarinpal',
    nameFa: 'زرین‌پال',
    type: 'aggregator',
    kind: 'online',
    banks: ['همه بانک‌های عضو شتاب'],
    callbackMethod: 'GET',
    live: true,
  },
  {
    id: 'zibal',
    nameFa: 'زیبال',
    type: 'aggregator',
    kind: 'online',
    banks: ['همه بانک‌های عضو شتاب'],
    callbackMethod: 'GET',
    live: true,
  },
  {
    id: 'saman',
    nameFa: 'سامان (سپ)',
    type: 'bank',
    kind: 'online',
    banks: ['بانک سامان'],
    callbackMethod: 'POST',
    live: true,
  },
  {
    id: 'mellat',
    nameFa: 'ملت (به‌پرداخت)',
    type: 'bank',
    kind: 'online',
    banks: ['بانک ملت'],
    callbackMethod: 'POST',
    live: true,
  },
  {
    id: 'idpay',
    nameFa: 'آیدی‌پی',
    type: 'aggregator',
    kind: 'online',
    banks: ['همه بانک‌های عضو شتاب'],
    callbackMethod: 'GET',
    live: true,
  },
  {
    id: 'snapppay',
    nameFa: 'اسنپ‌پی (اقساطی)',
    type: 'bnpl',
    kind: 'online',
    banks: ['پرداخت ۴ قسطه'],
    callbackMethod: 'GET',
    live: true,
  },
];

export const DESTINATION_BANK_INFO = {
  bankName: 'بانک سامان',
  cardNumber: '6219-8619-4410-8821',
  iban: 'IR420560611828004410882101',
  owner: 'فروشگاه تخصصی کتونی کیک‌لب (KICKLAB)',
};

export function formatToman(amount) {
  const clean = Number.isFinite(Number(amount)) ? Math.max(0, Math.round(Number(amount))) : 0;
  return `${new Intl.NumberFormat('fa-IR').format(clean)} تومان`;
}

export function computeShippingCost(methodId, subtotal, serverShippingMethods = []) {
  const serverMatch = serverShippingMethods.find((m) => getRecordId(m) === methodId);
  if (serverMatch) {
    const cost = Number(serverMatch.cost || 0);
    const threshold = Number(serverMatch.freeThreshold || 0);
    if (cost === 0) return 0;
    if (threshold > 0 && subtotal >= threshold) return 0;
    return cost;
  }

  const method = SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
  if (method.cost === 0) return 0;
  if (method.freeThreshold > 0 && subtotal >= method.freeThreshold) return 0;
  return method.cost;
}

export function getShippingMethod(methodId, serverShippingMethods = []) {
  const serverMatch = serverShippingMethods.find((m) => getRecordId(m) === methodId);
  if (serverMatch) {
    const isPickup = serverMatch.kind === 'pickup';
    return {
      id: getRecordId(serverMatch),
      code: isPickup ? 'SHOWROOM // PICKUP' : 'JOORCHIN // SHIPPING',
      title: serverMatch.name || (isPickup ? 'تحویل حضوری' : 'ارسال استاندارد'),
      eta: serverMatch.etaDays ? `${serverMatch.etaDays} روز کاری` : 'هماهنگی ارسال پس از ثبت',
      description: isPickup
        ? 'تحویل حضوری از فروشگاه مرکزی کیک‌لب'
        : 'ارسال با بسته‌بندی استاندارد و ضمانت سلامت',
      cost: Number(serverMatch.cost || 0),
      freeThreshold: Number(serverMatch.freeThreshold || 0),
      icon: isPickup ? 'storefront' : 'local_shipping',
      kind: serverMatch.kind || 'manual',
      pickupLocationId: serverMatch.pickupLocationId || null,
      isServerMethod: true,
    };
  }
  return SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
}

function ecomHeaders() {
  return {
    'x-cart-session': getOrCreateCartSessionId(),
  };
}

const ecomPlugin = () => joorchinClient.site.plugin('ecommerce');

/**
 * Fetch storefront settings, shippingMethods and pickupLocations from Joorchin ecommerce plugin.
 */
export async function fetchEcommerceStorefront() {
  try {
    const data = await ecomPlugin().action('storefront', { method: 'GET' });
    return {
      ok: true,
      settings: data?.settings || { currency: 'IRT', taxRate: 0, taxIncluded: false },
      shippingMethods: Array.isArray(data?.shippingMethods) ? data.shippingMethods : [],
      pickupLocations: Array.isArray(data?.pickupLocations) ? data.pickupLocations : [],
    };
  } catch (err) {
    return {
      ok: false,
      settings: { currency: 'IRT', taxRate: 0, taxIncluded: false },
      shippingMethods: [],
      pickupLocations: [],
      error: extractJoorchinError(err, 'امکان دریافت تنظیمات فروشگاه از جورچین وجود نداشت.'),
    };
  }
}

/**
 * Cart API helpers (Joorchin plugins/ecommerce/cart)
 */
export async function fetchServerCart() {
  const res = await ecomPlugin().action('cart', {
    method: 'GET',
    headers: ecomHeaders(),
  });
  return res;
}

export async function addServerCartItem({ productId, qty = 1, variantId }) {
  return ecomPlugin().action('cart/items', {
    method: 'POST',
    headers: ecomHeaders(),
    body: {
      productId: String(productId),
      qty: Math.max(1, Number(qty) || 1),
      ...(variantId ? { variantId: String(variantId) } : {}),
    },
  });
}

export async function updateServerCartItemQty(itemId, qty) {
  return ecomPlugin().action(`cart/items/${encodeURIComponent(String(itemId))}`, {
    method: 'PUT',
    headers: ecomHeaders(),
    body: { qty: Math.max(1, Number(qty) || 1) },
  });
}

export async function removeServerCartItem(itemId) {
  return ecomPlugin().action(`cart/items/${encodeURIComponent(String(itemId))}`, {
    method: 'DELETE',
    headers: ecomHeaders(),
  });
}

export async function applyServerCartCoupon(code) {
  return ecomPlugin().action('cart/coupon', {
    method: 'POST',
    headers: ecomHeaders(),
    body: { code: String(code || '').trim() },
  });
}

export async function removeServerCartCoupon() {
  return ecomPlugin().action('cart/coupon', {
    method: 'DELETE',
    headers: ecomHeaders(),
  });
}

/**
 * Orders & Checkout API helpers (Joorchin plugins/ecommerce)
 */
export async function fetchEcommerceOrders() {
  const res = await ecomPlugin().action('orders', {
    method: 'GET',
    headers: ecomHeaders(),
  });
  return unwrapRows(res);
}

export async function fetchEcommerceOrder(orderId) {
  const res = await ecomPlugin().action(`orders/${encodeURIComponent(String(orderId))}`, {
    method: 'GET',
    headers: ecomHeaders(),
  });
  return unwrapRecord(res);
}

export async function checkoutEcommerceOrder(payload) {
  try {
    const res = await ecomPlugin().action('checkout', {
      method: 'POST',
      headers: ecomHeaders(),
      body: payload,
    });
    return { ok: true, data: unwrapRecord(res) };
  } catch (err) {
    return {
      ok: false,
      status: err?.status,
      error: extractJoorchinError(err, 'ثبت سفارش و انتقال به پرداخت ناموفق بود.'),
      data: err?.data,
    };
  }
}

export async function payEcommerceOrder(orderId, payload = {}) {
  try {
    const res = await ecomPlugin().action(`orders/${encodeURIComponent(String(orderId))}/pay`, {
      method: 'POST',
      headers: ecomHeaders(),
      body: payload,
    });
    return { ok: true, data: unwrapRecord(res) };
  } catch (err) {
    return {
      ok: false,
      status: err?.status,
      error: extractJoorchinError(err, 'آغاز فرآیند پرداخت سفارش ناموفق بود.'),
      data: err?.data,
    };
  }
}

/**
 * Redirect browser to gateway checkoutUrl or auto-submit POST form for bank IPGs.
 */
export function submitGatewayRedirect(paymentResponse) {
  const redirect = paymentResponse?.redirect || paymentResponse?.payment?.redirect;
  if (redirect?.method === 'POST' && redirect?.url) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = redirect.url;
    form.style.display = 'none';
    Object.entries(redirect.fields || {}).forEach(([k, v]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = k;
      input.value = String(v);
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
    return true;
  }

  const targetUrl =
    paymentResponse?.checkoutUrl ||
    paymentResponse?.paymentUrl ||
    paymentResponse?.url ||
    redirect?.url;
  if (targetUrl) {
    window.location.href = targetUrl;
    return true;
  }
  return false;
}
