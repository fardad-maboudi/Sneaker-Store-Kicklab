import {
  extractJoorchinError,
  JOORCHIN_APP_ID,
  JOORCHIN_SERVER_URL,
  joorchinClient,
} from '@/lib/joorchin';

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

export function computeShippingCost(methodId, subtotal) {
  const method = SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
  if (method.cost === 0) return 0;
  if (method.freeThreshold > 0 && subtotal >= method.freeThreshold) return 0;
  return method.cost;
}

export function getShippingMethod(methodId) {
  return SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
}

function getAuthHeaders() {
  const session = joorchinClient.auth.getSession();
  const headers = {
    'Content-Type': 'application/json',
    'X-App-Id': JOORCHIN_APP_ID,
  };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }
  return headers;
}

/**
 * Fetch available payment gateways from Joorchin backend.
 * GET /api/v1/payments/gateways
 */
export async function fetchPaymentGateways() {
  try {
    const res = await fetch(`${JOORCHIN_SERVER_URL}/api/v1/payments/gateways`, {
      method: 'GET',
      headers: {
        'X-App-Id': JOORCHIN_APP_ID,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.message || 'خطا در دریافت لیست درگاه‌ها');
    }
    const gateways = Array.isArray(data?.gateways) ? data.gateways : [];
    return { ok: true, gateways };
  } catch (err) {
    return {
      ok: false,
      gateways: [],
      error: extractJoorchinError(err, 'امکان دریافت لیست درگاه‌های پرداخت از سرور وجود نداشت.'),
    };
  }
}

/**
 * Initiate an app payment on Joorchin backend.
 * POST /api/v1/payments/app
 */
export async function initiateAppPayment({
  amount,
  description,
  callbackUrl,
  itemId,
  itemType = 'order',
  purpose = 'product',
  metadata = {},
}) {
  try {
    const res = await fetch(`${JOORCHIN_SERVER_URL}/api/v1/payments/app`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        appId: JOORCHIN_APP_ID,
        amount: Math.max(1000, Math.round(Number(amount) || 0)),
        description,
        callbackUrl,
        ...(itemId ? { itemId: String(itemId) } : {}),
        itemType,
        purpose,
        metadata,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        data?.error?.message ||
        data?.message ||
        'درگاه پرداخت آنلاین در این اپلیکیشن هنوز پیکربندی نشده است.';
      return { ok: false, error: msg, code: data?.error?.code, status: res.status, data };
    }
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: extractJoorchinError(err, 'خطا در اتصال به درگاه پرداخت جورچین.'),
    };
  }
}

/**
 * Verify a payment callback on Joorchin backend.
 * POST /api/v1/payments/verify
 */
export async function verifyAppPayment({ authority, status, orderId, trackId, id, token }) {
  try {
    const payload = {
      ...(authority ? { authority } : {}),
      ...(trackId ? { trackId } : {}),
      ...(id ? { id } : {}),
      ...(token ? { token } : {}),
      ...(status ? { status } : {}),
      ...(orderId ? { orderId } : {}),
    };
    const res = await fetch(`${JOORCHIN_SERVER_URL}/api/v1/payments/verify`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || 'تایید تراکنش ناموفق بود.';
      return { ok: false, outcome: 'failed', error: msg, data };
    }
    return {
      ok: Boolean(data?.success) || data?.outcome === 'paid',
      outcome: data?.outcome || (data?.success ? 'paid' : 'failed'),
      refId: data?.refId,
      trackingCode: data?.trackingCode,
      cardPan: data?.cardPan,
      payment: data?.payment,
      message: data?.message,
      data,
    };
  } catch (err) {
    return {
      ok: false,
      outcome: 'failed',
      error: extractJoorchinError(err, 'خطا در استعلام تایید تراکنش از سرور جورچین.'),
    };
  }
}

/**
 * Redirect browser to gateway checkoutUrl or auto-submit POST form for bank IPGs.
 */
export function submitGatewayRedirect(paymentResponse) {
  const redirect = paymentResponse?.redirect;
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

  const targetUrl = paymentResponse?.checkoutUrl || redirect?.url;
  if (targetUrl) {
    window.location.href = targetUrl;
    return true;
  }
  return false;
}
