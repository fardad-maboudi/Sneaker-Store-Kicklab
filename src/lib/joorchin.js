import { createClient, JoorchinError } from '@joorchin/client-sdk';

export const JOORCHIN_APP_ID = '6b1fd82527757d43021437c0';
export const JOORCHIN_SERVER_URL = 'https://api.joorchin.ai';

export const CUSTOMER_TOKEN_KEY = `joorchin_kicklab_customer_${JOORCHIN_APP_ID}`;
export const STAFF_TOKEN_KEY = `joorchin_kicklab_staff_${JOORCHIN_APP_ID}`;

/**
 * Public / Customer Joorchin client (visitor reads, customer OTP/password login, orders, inquiries).
 */
export const joorchinClient = createClient({
  appId: JOORCHIN_APP_ID,
  serverUrl: JOORCHIN_SERVER_URL,
  tokenStorageKey: CUSTOMER_TOKEN_KEY,
});

/**
 * Isolated Staff / Admin Joorchin client (staff login, backoffice media upload, entity CRUD).
 */
export const joorchinAdminClient = createClient({
  appId: JOORCHIN_APP_ID,
  serverUrl: JOORCHIN_SERVER_URL,
  tokenStorageKey: STAFF_TOKEN_KEY,
});

export function unwrapRows(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.records)) return res.records;
  if (Array.isArray(res?.rows)) return res.rows;
  if (Array.isArray(res?.results)) return res.results;
  return [];
}

export function unwrapRecord(res) {
  if (res && typeof res === 'object' && res.data && !Array.isArray(res.data)) {
    return res.data;
  }
  return res;
}

export function getRecordId(record) {
  if (!record || typeof record !== 'object') return undefined;
  return record._id || record.id;
}

export function isObjectIdLike(value) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
}

export function extractJoorchinError(err, fallbackMessage = 'خطا در ارتباط با سرور جورچین') {
  if (err instanceof JoorchinError) {
    return err.message || fallbackMessage;
  }
  if (err?.response?.data?.message) {
    return String(err.response.data.message);
  }
  if (err?.response?.data?.error?.message) {
    return String(err.response.data.error.message);
  }
  if (err?.message) {
    return String(err.message);
  }
  return fallbackMessage;
}
