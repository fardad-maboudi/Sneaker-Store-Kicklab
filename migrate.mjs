#!/usr/bin/env node
/**
 * Migrate Kicklab mock data & public/images/* assets to Joorchin Studio.
 *
 * Target:
 *   Data:   https://studio.joorchin.ai/6b1fd82527757d43021437c0/data
 *   Assets: https://studio.joorchin.ai/6b1fd82527757d43021437c0/assets
 *
 * Authentication:
 *   Uses phone number + password login ONLY (no OTP).
 *   Supports platform studio account login (`platform.auth.loginWithPassword`)
 *   with automatic fallback to app staff password login (`auth.loginStaffWithPassword`),
 *   or a pre-obtained bearer token via `--token` / `JOORCHIN_TOKEN`.
 *
 * Usage:
 *   node migrate.mjs --phone=09120000000 --password=secret
 *   JOORCHIN_PHONE=09120000000 JOORCHIN_PASSWORD=secret node migrate.mjs
 *   node migrate.mjs                      (prompts interactively for phone & password)
 *
 * Flags:
 *   --phone=<phone>       Account phone number
 *   --password=<password> Account password
 *   --token=<jwt>         Use an existing bearer token instead of logging in
 *   --app-id=<id>         Override Joorchin app ID (default: 6b1fd82527757d43021437c0)
 *   --server-url=<url>    Override API base URL (default: https://api.joorchin.ai)
 *   --update              Update existing matched records with local data & asset URLs
 *   --reset               Delete existing records in migrated tables before inserting
 *   --reupload-assets     Upload images even if matching asset names already exist
 *   --dry-run             Authenticate and print planned actions without writing data
 *   --help                Show usage help
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { createClient, JoorchinError } from '@joorchin/client-sdk';
import {
  BRANDS_ROSTER,
  CATALOG_PRODUCTS,
  CATEGORIES,
  EU_CM_MAP,
  EXTRA_PRODUCTS,
  FAQ_ITEMS,
  HERO_MODELS,
  IMAGES,
  JOURNAL_ARCHIVE_ARTICLES,
  LOOKBOOK_ITEMS,
  PRODUCT_DETAILS_BY_ID,
  PRODUCT_ID_ALIASES,
  VAULT_ITEMS,
  VAULT_MATERIALS,
} from './src/data/kicklab.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_APP_ID = '6b1fd82527757d43021437c0';
const DEFAULT_SERVER_URL = 'https://api.joorchin.ai';
const IMAGES_DIR = path.join(__dirname, 'public', 'images');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

// Fallback for two typos in src/data/kicklab.js journal articles (04 and 06)
const JOURNAL_COVER_FALLBACKS = {
  'suede-and-leather-care': IMAGES.lookbookAsics,
  'terrace-sneakers-rise': IMAGES.lookbookSamba,
};

// Drops seed data (defined in src/lib/store-context.jsx)
const DEFAULT_ACTIVE_DROPS = [
  {
    id: 'aj1-low-bred-toe',
    productId: 'aj1-bred-toe',
    brandKey: 'jordan',
    tier: 'feature',
    status: 'active',
    img: IMAGES.bentoJordanBredToe,
    badgePrimary: 'انتخاب سردبیر',
    stockLabel: '۴ جفت باقی‌مانده',
    title: "Air Jordan 1 Low 'Bred Toe'",
    desc: 'چرم طبیعی دانه کامل با کپسول Air-Sole در پاشنه و دوخت دست‌دوز.',
    price: '۲۸,۹۹۰,۰۰۰ تومان',
    priceNumeric: 28990000,
    sizes: ['41', '42', '43', '44'],
    defaultSize: '42',
  },
  {
    id: 'nb-2002r-protection',
    productId: 'nb-9060',
    brandKey: 'nb',
    tier: 'feature',
    status: 'active',
    img: IMAGES.nb1906r,
    badgePrimary: 'نسخه محدود',
    stockLabel: '۳ جفت باقی‌مانده',
    title: "NB 2002R 'Protection Pack'",
    desc: 'پنل‌های جیر خام برش‌خورده با زیره جذب ضربه N-ergy و مش تنفس‌پذیر.',
    price: '۲۱,۵۰۰,۰۰۰ تومان',
    priceNumeric: 21500000,
    sizes: ['40', '41', '42', '43'],
    defaultSize: '41',
  },
  {
    id: 'salomon-xt6-carbon',
    brandKey: 'nb',
    tier: 'studio',
    status: 'active',
    img: IMAGES.nikeMetcon9,
    badgePrimary: 'TRAIL TECH',
    stockLabel: 'SALOMON • L41086600',
    title: "Salomon XT-6 'Carbon Silver'",
    desc: 'کفش فنی تریل و شهری با ساختار مقاوم و زیره ضدلغزش.',
    price: '۲۴,۸۰۰,۰۰۰ تومان',
    priceNumeric: 24800000,
    sizes: ['41', '42', '43'],
    defaultSize: '42',
  },
  {
    id: 'nb-9060-rain-cloud',
    productId: 'nb-9060',
    brandKey: 'nb',
    tier: 'studio',
    status: 'active',
    img: IMAGES.nb9060,
    badgePrimary: 'RESTOCKED',
    stockLabel: 'NEW BALANCE • U9060GRY',
    title: "New Balance 9060 'Rain Cloud'",
    desc: 'شارژ مجدد سایزبندی منتخب با جیر نوبوک و کفی ABZORB.',
    price: '۱۹,۴۰۰,۰۰۰ تومان',
    priceNumeric: 19400000,
    sizes: ['40', '41', '42'],
    defaultSize: '41',
  },
  {
    id: 'adidas-samba-cloud',
    productId: 'adidas-samba',
    brandKey: 'adidas',
    tier: 'studio-wide-mobile',
    status: 'active',
    img: IMAGES.sambaWhite,
    badgePrimary: 'CLASSIC DROP',
    stockLabel: 'ADIDAS ORIGINALS • B75806',
    title: "Adidas Samba OG 'Cloud White'",
    desc: 'چرم کامل سفید با نوار مشکی و زیره گام طبیعی.',
    price: '۱۳,۹۰۰,۰۰۰ تومان',
    priceNumeric: 13900000,
    sizes: ['39', '40', '42'],
    defaultSize: '40',
  },
];

const DEFAULT_UPCOMING_DROPS = [
  {
    id: 'asics-kayano-14-upcoming',
    productId: 'asics-kayano-14',
    brandKey: 'asics',
    tier: 'studio',
    status: 'upcoming',
    img: IMAGES.asicsGelNyc,
    dropTime: 'جمعه • ۱۸:۰۰',
    dropDate: '۲۸ آذر ۱۴۰۵',
    title: "ASICS Gel-Kayano 14 'Cream Metallic'",
    stockLabel: 'SKU: 1201A019-108 • سایز EU 40 تا 44 • ۸ جفت',
    price: '۱۸,۷۰۰,۰۰۰ تومان',
    priceNumeric: 18700000,
    sizes: ['40', '41', '42', '43', '44'],
    defaultSize: '42',
  },
  {
    id: 'nike-killshot-2-navy-upcoming',
    productId: 'nike-killshot-2',
    brandKey: 'nike',
    tier: 'studio',
    status: 'upcoming',
    img: IMAGES.killshot2,
    dropTime: 'سه‌شنبه • ۲۰:۰۰',
    dropDate: '۲ دی ۱۴۰۵',
    title: "Nike Killshot 2 'Sail Midnight Navy'",
    stockLabel: 'SKU: 432997-107 • سایز EU 39 تا 45 • ۱۲ جفت',
    price: '۱۱,۸۰۰,۰۰۰ تومان',
    priceNumeric: 11800000,
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    defaultSize: '42',
  },
];

function loadDotEnvFiles() {
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.join(__dirname, filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function parseArgs(argv) {
  const opts = {
    phone: '',
    password: '',
    token: '',
    appId: '',
    serverUrl: '',
    update: false,
    reset: false,
    reuploadAssets: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--update') opts.update = true;
    else if (arg === '--reset') opts.reset = true;
    else if (arg === '--reupload-assets') opts.reuploadAssets = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--phone=')) opts.phone = arg.slice('--phone='.length);
    else if (arg === '--phone' && argv[i + 1]) opts.phone = argv[++i];
    else if (arg.startsWith('--password=')) opts.password = arg.slice('--password='.length);
    else if (arg === '--password' && argv[i + 1]) opts.password = argv[++i];
    else if (arg.startsWith('--token=')) opts.token = arg.slice('--token='.length);
    else if (arg === '--token' && argv[i + 1]) opts.token = argv[++i];
    else if (arg.startsWith('--app-id=')) opts.appId = arg.slice('--app-id='.length);
    else if (arg === '--app-id' && argv[i + 1]) opts.appId = argv[++i];
    else if (arg.startsWith('--server-url=')) opts.serverUrl = arg.slice('--server-url='.length);
    else if (arg === '--server-url' && argv[i + 1]) opts.serverUrl = argv[++i];
  }
  return opts;
}

function printHelp() {
  console.log(`
Kicklab -> Joorchin Studio Migration Script

Usage:
  node migrate.mjs --phone=09120000000 --password=yourpassword [options]

Options:
  --phone <phone>       Account phone number (or env JOORCHIN_PHONE)
  --password <password> Account password (or env JOORCHIN_PASSWORD)
  --token <jwt>         Pre-obtained JWT bearer token (or env JOORCHIN_TOKEN)
  --app-id <id>         Joorchin App ID (default: ${DEFAULT_APP_ID})
  --server-url <url>    Joorchin API URL (default: ${DEFAULT_SERVER_URL})
  --update              Update existing matched records with latest data & asset URLs
  --reset               Delete existing records in migrated collections before inserting
  --reupload-assets     Force re-uploading all images in public/images/
  --dry-run             Authenticate and preview actions without writing
  --help, -h            Show this help message
`);
}

function promptQuestion(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    if (!hidden) {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
      return;
    }

    // Masked password prompt
    process.stdout.write(question);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    if (stdin.isTTY && typeof stdin.setRawMode === 'function') {
      stdin.setRawMode(true);
    }
    stdin.resume();
    stdin.setEncoding('utf8');

    let input = '';
    const onData = (ch) => {
      for (const char of ch) {
        if (char === '\r' || char === '\n' || char === '\u0004') {
          if (stdin.isTTY && typeof stdin.setRawMode === 'function') {
            stdin.setRawMode(Boolean(wasRaw));
          }
          stdin.pause();
          stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(input);
          return;
        }
        if (char === '\u0003') {
          if (stdin.isTTY && typeof stdin.setRawMode === 'function') {
            stdin.setRawMode(Boolean(wasRaw));
          }
          process.stdout.write('\n');
          process.exit(130);
        }
        if (char === '\u007f' || char === '\b') {
          if (input.length > 0) {
            input = input.slice(0, -1);
          }
        } else {
          input += char;
        }
      }
    };
    stdin.on('data', onData);
  });
}

function unwrapRows(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.assets)) return res.assets;
  if (Array.isArray(res?.files)) return res.files;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.records)) return res.records;
  if (Array.isArray(res?.rows)) return res.rows;
  if (Array.isArray(res?.results)) return res.results;
  return [];
}

function unwrapRecord(res) {
  if (res && typeof res === 'object' && res.data && !Array.isArray(res.data)) {
    return res.data;
  }
  return res;
}

function getRecordId(record) {
  if (!record || typeof record !== 'object') return undefined;
  return record._id || record.id;
}

function formatError(err) {
  if (err instanceof JoorchinError) {
    const status = err.status ? `[${err.status}] ` : '';
    const details = err.data?.error?.details || err.data?.details;
    return `${status}${err.message}${details ? ` (${JSON.stringify(details)})` : ''}`;
  }
  return err?.message || String(err);
}

function sanitizePayload(obj) {
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('_') || key === 'variantRecords') continue;
    if (val === undefined) continue;
    clean[key] = val;
  }
  return clean;
}

function defaultSizeStockFor(sizes = [], inStock = true) {
  const stock = {};
  sizes.forEach((sz, idx) => {
    stock[sz] = inStock ? (idx % 3 === 1 ? 1 : 3) : 0;
  });
  return stock;
}

async function authenticatePasswordOnly({ phone, password, token, appId, serverUrl }) {
  if (token) {
    const client = createClient({ appId, serverUrl, token });
    await client.backoffice.media.listAssets({ limit: 1 });
    return { client, method: 'bearer-token' };
  }

  const attempts = [
    {
      name: 'platform.auth.loginWithPassword',
      fn: async (client) => {
        const res = await client.platform.auth.loginWithPassword(phone, password);
        if (!res?.token) {
          throw new Error('Login succeeded but response did not include a token.');
        }
        client.setToken(res.token);
      },
    },
    {
      name: 'auth.loginStaffWithPassword',
      fn: async (client) => {
        await client.auth.loginStaffWithPassword(phone, password);
      },
    },
  ];

  const failures = [];
  for (const attempt of attempts) {
    const client = createClient({ appId, serverUrl });
    try {
      await attempt.fn(client);
      await client.backoffice.media.listAssets({ limit: 1 });
      return { client, method: attempt.name };
    } catch (err) {
      failures.push(`${attempt.name}: ${formatError(err)}`);
    }
  }

  throw new Error(
    `Could not authenticate to app ${appId} using phone + password (no OTP).\n` +
      failures.map((f) => `  - ${f}`).join('\n'),
  );
}

function buildPublicAssetServeUrl(serverUrl, permalink) {
  const cleanRoot = serverUrl.replace(/\/+$/, '');
  return `${cleanRoot}/assets/${encodeURIComponent(permalink)}`;
}

async function listAllExistingAssets(client) {
  const collected = [];
  let page = 1;
  const limit = 100;
  while (true) {
    const res = await client.backoffice.media.listAssets({ limit, page });
    const rows = unwrapRows(res);
    collected.push(...rows);
    if (!res?.pagination?.hasNext || rows.length === 0) break;
    page += 1;
  }
  return collected;
}

function matchExistingAsset(existingAssets, filename) {
  const baseNoExt = filename.replace(/\.[^/.]+$/, '');
  return existingAssets.find((asset) => {
    const candidates = [
      asset.originalFileName,
      asset.originalName,
      asset.name,
      asset.filename,
      asset.fileName,
      asset.alt,
      asset.title,
    ]
      .filter(Boolean)
      .map((s) => String(s).trim());
    if (candidates.includes(filename)) return true;
    const permalink = String(asset.permalink || '').trim();
    if (permalink && permalink === baseNoExt) return true;
    return false;
  });
}

async function uploadImages(client, serverUrl, { dryRun, reuploadAssets }) {
  console.log('\n[1/14] Uploading images from public/images/ to Joorchin Assets...');
  if (!fs.existsSync(IMAGES_DIR)) {
    throw new Error(`Images directory not found: ${IMAGES_DIR}`);
  }

  const cleanServerRoot = serverUrl.replace(/\/+$/, '');
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => MIME_BY_EXT[path.extname(f).toLowerCase()])
    .sort();

  const existingAssets = reuploadAssets ? [] : await listAllExistingAssets(client);
  const urlMap = new Map();

  for (const filename of files) {
    const localPath = `/images/${filename}`;
    const existing = !reuploadAssets ? matchExistingAsset(existingAssets, filename) : null;

    if (existing) {
      let existingUrl =
        existing.url ||
        (existing.permalink ? buildPublicAssetServeUrl(serverUrl, existing.permalink) : null) ||
        (existing.hostedName
          ? buildPublicAssetServeUrl(serverUrl, String(existing.hostedName).replace(/\.[^/.]+$/, ''))
          : null);
      if (existingUrl && existingUrl.startsWith('/')) {
        existingUrl = `${cleanServerRoot}${existingUrl}`;
      }
      if (existingUrl) {
        urlMap.set(localPath, existingUrl);
        console.log(`  [skip]   ${localPath} -> ${existingUrl}`);
        continue;
      }
    }

    if (dryRun) {
      const previewUrl = `<uploaded:${filename}>`;
      urlMap.set(localPath, previewUrl);
      console.log(`  [dry]    Would upload ${localPath}`);
      continue;
    }

    const fullPath = path.join(IMAGES_DIR, filename);
    const buffer = fs.readFileSync(fullPath);
    const ext = path.extname(filename).toLowerCase();
    const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const file = new File([buffer], filename, { type: mimeType });

    const uploaded = await client.backoffice.media.uploadAsset(file, filename);
    const finalUrl = uploaded.url || client.assets(uploaded.permalink);
    urlMap.set(localPath, finalUrl);
    console.log(`  [upload] ${localPath} -> ${finalUrl}`);
  }

  return urlMap;
}

function resolveImg(urlMap, localPath) {
  if (!localPath) return '';
  if (urlMap.has(localPath)) return urlMap.get(localPath);
  return localPath;
}

async function listAllEntityRows(handler, limit = 200) {
  const all = [];
  let skip = 0;
  while (true) {
    const res = await handler.list(undefined, limit, skip);
    const rows = unwrapRows(res);
    all.push(...rows);
    if (rows.length < limit) break;
    skip += rows.length;
  }
  return all;
}

async function resetEntities(client, dryRun) {
  console.log('\n[reset] Clearing existing records in Joorchin Data...');
  const order = [
    'product_review',
    'product_qa',
    'product_variant',
    'hero_spotlight',
    'lookbook_item',
    'drop',
    'rare_collection_item',
    'vault_material',
    'journal_article',
    'faq_item',
    'product',
    'category',
    'brand',
  ];

  for (const entityName of order) {
    const handler = client.entities[entityName];
    const rows = await listAllEntityRows(handler);
    if (rows.length === 0) continue;
    if (dryRun) {
      console.log(`  [dry] Would delete ${rows.length} record(s) from ${entityName}`);
      continue;
    }
    for (const row of rows) {
      const id = getRecordId(row);
      if (id) {
        await handler.delete(id);
      }
    }
    console.log(`  [clear] ${entityName}: deleted ${rows.length} record(s)`);
  }
}

async function syncEntityCollection({
  stepLabel,
  entityName,
  handler,
  items,
  matchExisting,
  buildPayload,
  updateExisting,
  dryRun,
  onRecordResolved,
}) {
  console.log(`\n${stepLabel} Migrating ${entityName} (${items.length} item(s))...`);
  const existing = await listAllEntityRows(handler);
  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const item of items) {
    const payload = sanitizePayload(buildPayload(item));
    const found = existing.find((row) => matchExisting(row, item, payload));

    if (found) {
      const existingId = getRecordId(found);
      if (updateExisting) {
        if (dryRun) {
          console.log(`  [dry]    Would update ${entityName} (${existingId})`);
        } else {
          const updated = unwrapRecord(await handler.update(existingId, payload));
          onRecordResolved?.(item, getRecordId(updated) || existingId, updated || found);
          updatedCount++;
        }
      } else {
        onRecordResolved?.(item, existingId, found);
        skippedCount++;
      }
      continue;
    }

    if (dryRun) {
      const label =
        payload.title ||
        payload.name ||
        payload.slug ||
        payload.questionDesktop ||
        payload.question ||
        payload.code ||
        (payload.sizeEu ? `${payload.colorShortLabel || ''} EU ${payload.sizeEu}`.trim() : '') ||
        payload.author ||
        '';
      console.log(`  [dry]    Would create ${entityName}: ${label}`);
      onRecordResolved?.(item, `dry-${entityName}-${createdCount + 1}`, payload);
      createdCount++;
      continue;
    }

    const created = unwrapRecord(await handler.create(payload));
    const newId = getRecordId(created);
    existing.push(created);
    onRecordResolved?.(item, newId, created);
    createdCount++;
  }

  console.log(
    `  [done]   ${entityName}: ${createdCount} created, ${updatedCount} updated, ${skippedCount} skipped`,
  );
}

async function loadProductsForMigration(client, urlMap) {
  const localCombined = [
    ...CATALOG_PRODUCTS.map((p) => ({ ...p, isExtra: false })),
    ...EXTRA_PRODUCTS.map((p) => ({ ...p, isExtra: true })),
  ];
  if (localCombined.length > 0) {
    return buildNormalizedProducts(urlMap);
  }

  // Fallback: hydrate from existing Joorchin entities.product + product_variant
  const remoteProducts = await listAllEntityRows(client.entities.product);
  const remoteVariants = await listAllEntityRows(client.entities.product_variant);
  const variantsByPid = new Map();
  for (const v of remoteVariants) {
    const pid = typeof v.productId === 'object' ? getRecordId(v.productId) : v.productId;
    if (!pid) continue;
    if (!variantsByPid.has(pid)) variantsByPid.set(pid, []);
    variantsByPid.get(pid).push(v);
  }

  return remoteProducts.map((rec) => {
    const pid = getRecordId(rec);
    const vars = variantsByPid.get(pid) || [];
    const sizeSet = new Set();
    const sizeStock = {};
    const colorMap = new Map();
    for (const v of vars) {
      const sz = String(v.sizeEu || '').trim();
      if (sz) {
        sizeSet.add(sz);
        sizeStock[sz] = Math.max(Number(sizeStock[sz] || 0), Number(v.stock || 0));
      }
      const cKey = v.colorId || v.colorShortLabel;
      if (cKey && !colorMap.has(cKey)) {
        colorMap.set(cKey, {
          id: cKey,
          label: v.colorLabel || v.colorShortLabel,
          shortLabel: v.colorShortLabel,
          swatchClass: v.swatchClass || 'bg-light-primary',
        });
      }
    }
    const sizes = sizeSet.size ? [...sizeSet].sort((a, b) => Number(a) - Number(b)) : ['40', '41', '42', '43'];
    const colorways = colorMap.size
      ? [...colorMap.values()]
      : [{ id: 'default', label: 'اصلی', shortLabel: 'اصلی', swatchClass: 'bg-light-primary' }];
    return {
      localId: rec.sku || pid,
      remoteEntityId: pid,
      sizes,
      sizeStock: Object.keys(sizeStock).length ? sizeStock : defaultSizeStockFor(sizes, rec.inStock !== false),
      colorways,
      reviews: [],
      qa: [],
      record: {
        ...rec,
        priceNumeric: Number(rec.priceNumeric || 0),
        gallery: Array.isArray(rec.gallery) ? rec.gallery : [rec.img].filter(Boolean),
      },
    };
  });
}

async function syncEcommercePluginCatalog(client, normalizedProducts, { updateExisting, dryRun }) {
  console.log(`\n[15/15] Migrating products into plugins/ecommerce (${normalizedProducts.length} item(s))...`);
  const ecomCategories = unwrapRows(
    await client.backoffice.plugin('ecommerce').records('category').list({ limit: 200 }),
  );
  const ecomCatIdBySlug = new Map();
  for (const c of ecomCategories) {
    if (c.slug) ecomCatIdBySlug.set(c.slug, getRecordId(c));
  }

  for (const cat of CATEGORIES) {
    if (!ecomCatIdBySlug.has(cat.slug)) {
      if (dryRun) {
        console.log(`  [dry]    Would create ecommerce category: ${cat.titleDesktop}`);
      } else {
        try {
          const created = unwrapRecord(
            await client.backoffice.plugin('ecommerce').records('category').create({
              name: cat.titleDesktop,
              slug: cat.slug,
              order: Number(cat.num || 0),
            }),
          );
          if (created) ecomCatIdBySlug.set(cat.slug, getRecordId(created));
        } catch {
          // ignore if plugin category schema rejects extra fields
        }
      }
    }
  }

  const existingEcomProducts = unwrapRows(await client.backoffice.ecommerce.listCatalogProducts({ limit: 200 }));
  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const prod of normalizedProducts) {
    const rec = prod.record;
    const totalStock = (prod.sizes || []).reduce(
      (sum, sz) => sum + Number(prod.sizeStock?.[sz] ?? 0),
      0,
    );
    const slugBase = String(rec.sku || prod.localId || rec.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const variants = [];
    for (const cw of prod.colorways || []) {
      for (const sz of prod.sizes || []) {
        const qty = Number(prod.sizeStock?.[sz] ?? 0);
        variants.push({
          sku: `${rec.sku || slugBase}-${cw.id}-${sz}`,
          title: `${cw.shortLabel || cw.label || 'اصلی'} — EU ${sz}`,
          size: sz,
          color: cw.shortLabel || cw.label || 'اصلی',
          price: Number(rec.priceNumeric || 0),
          stock: qty,
        });
      }
    }

    const firstCatSlug = rec.categories?.[0];
    const categoryId = ecomCatIdBySlug.get(firstCatSlug) || ecomCategories[0]?._id;

    const ecomPayload = sanitizePayload({
      title: rec.title,
      titleEn: rec.title,
      slug: slugBase,
      sku: rec.sku,
      description: rec.overviewLead || rec.description || rec.title,
      price: Number(rec.priceNumeric || 0),
      stock: rec.inStock === false ? 0 : Math.max(1, totalStock),
      status: rec.inStock === false ? 'UNMARKETABLE' : 'MARKETABLE',
      productType: 'PRODUCT',
      image: rec.img,
      img: rec.img,
      images: {
        main: rec.img,
        gallery: Array.isArray(rec.gallery) ? rec.gallery : [rec.img].filter(Boolean),
      },
      brand: rec.brand,
      ...(categoryId ? { categoryId } : {}),
      variants,
    });

    const found = existingEcomProducts.find(
      (row) =>
        (rec.sku && row.sku === rec.sku) ||
        (slugBase && row.slug === slugBase) ||
        row.title === rec.title ||
        row.name === rec.title,
    );

    if (found && !updateExisting) {
      skippedCount++;
      continue;
    }

    if (dryRun) {
      console.log(`  [dry]    Would ${found ? 'update' : 'create'} ecommerce product: ${rec.title}`);
      if (found) updatedCount++;
      else createdCount++;
      continue;
    }

    const idPatch = found ? { _id: getRecordId(found) } : {};
    const candidates = [
      { ...idPatch, ...ecomPayload },
      {
        ...idPatch,
        title: ecomPayload.title,
        slug: ecomPayload.slug,
        description: ecomPayload.description,
        price: ecomPayload.price,
        stock: ecomPayload.stock,
        status: ecomPayload.status,
        images: ecomPayload.images,
      },
      {
        ...idPatch,
        title: ecomPayload.title,
        slug: ecomPayload.slug,
        description: ecomPayload.description,
        price: ecomPayload.price,
        stock: ecomPayload.stock,
        ...(ecomPayload.image ? { image: ecomPayload.image } : {}),
      },
      {
        ...idPatch,
        name: ecomPayload.title,
        slug: ecomPayload.slug,
        description: ecomPayload.description,
        price: ecomPayload.price,
        stock: ecomPayload.stock,
        ...(ecomPayload.image ? { image: ecomPayload.image } : {}),
      },
      {
        ...idPatch,
        title: ecomPayload.title,
        price: ecomPayload.price,
        stock: ecomPayload.stock,
      },
    ];

    let saved = false;
    let lastErr = null;
    for (const candidate of candidates) {
      try {
        await client.backoffice.ecommerce.saveProduct(candidate);
        saved = true;
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!saved && lastErr) {
      throw new Error(`Failed saving "${rec.title}" to ecommerce plugin: ${formatError(lastErr)}`);
    }
    if (found) updatedCount++;
    else createdCount++;
  }

  console.log(
    `  [done]   ecommerce.product: ${createdCount} created, ${updatedCount} updated, ${skippedCount} skipped`,
  );
}

function buildNormalizedProducts(urlMap) {
  const defaultDetail = PRODUCT_DETAILS_BY_ID['aj1-reversed-bred'];
  const combined = [
    ...CATALOG_PRODUCTS.map((p) => ({ ...p, isExtra: false })),
    ...EXTRA_PRODUCTS.map((p) => ({ ...p, isExtra: true })),
  ];

  return combined.map((p) => {
    const custom = PRODUCT_DETAILS_BY_ID[p.id];
    const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['40', '41', '42', '43'];
    const inStock = p.inStock !== false;
    const sizeStock = p.sizeStock || defaultSizeStockFor(sizes, inStock);
    const colorways =
      Array.isArray(p.colorways) && p.colorways.length
        ? p.colorways
        : (custom?.colorways || defaultDetail.colorways).map((c) => ({ ...c }));

    const rawGallery = custom?.gallery?.length
      ? custom.gallery
      : [
          { img: p.img, alt: `${p.title} — نمای پروفیل`, altMobile: 'نمای پروفیل' },
          { img: IMAGES.anatomyMacro, alt: 'نمای جزئیات رویه و دوخت', altMobile: 'نمای رویه' },
          { img: IMAGES.lookbookNb9060, alt: 'نمای استایل خیابانی', altMobile: 'استایل' },
          { img: IMAGES.vaultBasketballPro, alt: 'نمای پاشنه و زیره', altMobile: 'نمای پاشنه' },
        ];

    const gallery = rawGallery.map((g) => resolveImg(urlMap, typeof g === 'string' ? g : g.img));

    const highlights = (custom?.highlights || defaultDetail.highlights).map((h) =>
      typeof h === 'string' ? h : `${h.label}: ${h.value}`,
    );
    const rawSpecs = custom?.specs
      ? custom.specs
      : [
          { label: 'برند و مدل', value: `${p.brand} — ${p.title}` },
          { label: 'کد محصول (SKU)', value: p.sku, isMono: true },
          ...defaultDetail.specs.slice(2),
        ];
    const specs = rawSpecs.map((s) => (typeof s === 'string' ? s : `${s.label}: ${s.value}`));

    return {
      localId: p.id,
      sizes,
      sizeStock,
      colorways,
      reviews: custom?.reviews || [],
      qa: custom?.qa || [],
      record: {
        title: p.title,
        sku: p.sku,
        brand: p.brand,
        categories: p.categories || ['casual'],
        gender: p.gender || ['men'],
        priceNumeric: Number(p.priceNumeric),
        price: p.price,
        brandRange: p.brandRange,
        description: p.description,
        img: resolveImg(urlMap, p.img),
        alt: p.alt || p.title,
        gallery,
        badge: p.badge || '',
        badgeMobile: p.badgeMobile || p.badge || '',
        badgeVariant: p.badgeVariant || 'neutral',
        inStock,
        isExtra: Boolean(p.isExtra),
        popular: Number(p.popular ?? 85),
        newest: Number(p.newest ?? 0),
        rating: custom?.rating || defaultDetail.rating || '۴.۸',
        reviewCount: custom?.reviewCount || '۱۲',
        overviewLead:
          custom?.overviewLead ||
          `کتونی ${p.title} با تضمین ۱۰۰٪ اصالت کالا، کنترل کیفیت چندمرحله‌ای و ارسال سریع از انبار تهران.`,
        overviewBody: custom?.overviewBody || defaultDetail.overviewBody,
        highlights,
        specs,
      },
    };
  });
}

async function main() {
  loadDotEnvFiles();
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const appId = opts.appId || process.env.JOORCHIN_APP_ID || DEFAULT_APP_ID;
  const serverUrl = opts.serverUrl || process.env.JOORCHIN_SERVER_URL || DEFAULT_SERVER_URL;
  let token = opts.token || process.env.JOORCHIN_TOKEN || '';
  let phone = opts.phone || process.env.JOORCHIN_PHONE || '';
  let password = opts.password || process.env.JOORCHIN_PASSWORD || '';

  if (!token) {
    if (!phone && process.stdin.isTTY) {
      phone = await promptQuestion('Joorchin phone number: ');
    }
    if (!password && process.stdin.isTTY) {
      password = await promptQuestion('Joorchin password: ', { hidden: true });
    }
  }

  if (!token && (!phone || !password)) {
    throw new Error(
      'Missing credentials. Provide --phone and --password (or JOORCHIN_PHONE / JOORCHIN_PASSWORD, or --token).',
    );
  }

  console.log(`Connecting to Joorchin App ${appId} (${serverUrl})...`);
  const { client, method: authMethod } = await authenticatePasswordOnly({
    phone,
    password,
    token,
    appId,
    serverUrl,
  });
  console.log(`Authenticated via ${authMethod} (password/token auth, no OTP).`);

  // 1. Upload all images in public/images/
  const urlMap = await uploadImages(client, serverUrl, {
    dryRun: opts.dryRun,
    reuploadAssets: opts.reuploadAssets,
  });

  if (opts.reset) {
    await resetEntities(client, opts.dryRun);
  }

  // 2. Brands
  const brandIdByName = new Map();
  await syncEntityCollection({
    stepLabel: '[2/14]',
    entityName: 'brand',
    handler: client.entities.brand,
    items: BRANDS_ROSTER.map((name) => ({
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      isAuthorized: true,
    })),
    matchExisting: (row, item) =>
      String(row.name || '').toUpperCase() === item.name.toUpperCase() ||
      String(row.slug || '') === item.slug,
    buildPayload: (item) => item,
    updateExisting: opts.update,
    dryRun: opts.dryRun,
    onRecordResolved: (item, id) => {
      if (id) brandIdByName.set(item.name, id);
    },
  });

  // 3. Categories
  const categoryIdBySlug = new Map();
  await syncEntityCollection({
    stepLabel: '[3/14]',
    entityName: 'category',
    handler: client.entities.category,
    items: CATEGORIES,
    matchExisting: (row, item) => row.slug === item.slug,
    buildPayload: (item) => ({
      num: item.num,
      slug: item.slug,
      titleDesktop: item.titleDesktop,
      titleMobile: item.titleMobile,
      monoDesktop: item.monoDesktop,
      countMobile: item.countMobile,
      description: item.description,
    }),
    updateExisting: opts.update,
    dryRun: opts.dryRun,
    onRecordResolved: (item, id) => {
      if (id) categoryIdBySlug.set(item.slug, id);
    },
  });

  // 4. Products
  const normalizedProducts = await loadProductsForMigration(client, urlMap);
  const productIdByLocalId = new Map();
  await syncEntityCollection({
    stepLabel: '[4/15]',
    entityName: 'product',
    handler: client.entities.product,
    items: normalizedProducts,
    matchExisting: (row, item) => row.sku === item.record.sku,
    buildPayload: (item) => {
      const brandId = brandIdByName.get(item.record.brand);
      const primaryCategoryId = categoryIdBySlug.get(item.record.categories?.[0]);
      return {
        ...item.record,
        ...(brandId && !opts.dryRun ? { brandId } : {}),
        ...(primaryCategoryId && !opts.dryRun ? { primaryCategoryId } : {}),
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
    onRecordResolved: (item, id) => {
      if (id) productIdByLocalId.set(item.localId, id);
    },
  });

  const resolveProductRemoteId = (localOrAliasId) => {
    if (!localOrAliasId) return undefined;
    const canonical = PRODUCT_ID_ALIASES[localOrAliasId] || localOrAliasId;
    return productIdByLocalId.get(canonical);
  };

  // 5. Product Variants
  const variantItems = [];
  for (const prod of normalizedProducts) {
    const remoteProdId = productIdByLocalId.get(prod.localId);
    if (!remoteProdId) continue;
    for (const cw of prod.colorways) {
      for (const sz of prod.sizes) {
        const stock = Number(prod.sizeStock?.[sz] ?? 0);
        variantItems.push({
          productId: remoteProdId,
          colorId: cw.id,
          colorLabel: cw.label,
          colorShortLabel: cw.shortLabel,
          swatchClass: cw.swatchClass,
          sizeEu: sz,
          sizeCm: EU_CM_MAP[sz]?.cm || '26.5',
          stock,
          isAvailable: prod.record.inStock && stock > 0,
        });
      }
    }
  }
  await syncEntityCollection({
    stepLabel: '[5/14]',
    entityName: 'product_variant',
    handler: client.entities.product_variant,
    items: variantItems,
    matchExisting: (row, item) => {
      const pid = typeof row.productId === 'object' ? getRecordId(row.productId) : row.productId;
      return (
        String(pid) === String(item.productId) &&
        String(row.colorId || row.colorShortLabel) === String(item.colorId || item.colorShortLabel) &&
        String(row.sizeEu) === String(item.sizeEu)
      );
    },
    buildPayload: (item) => item,
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 6. Product Reviews
  const reviewItems = [];
  for (const prod of normalizedProducts) {
    const remoteProdId = productIdByLocalId.get(prod.localId);
    if (!remoteProdId) continue;
    for (const rev of prod.reviews) {
      reviewItems.push({
        productId: remoteProdId,
        author: rev.author,
        verified: rev.verified !== false,
        rating: Number(rev.rating ?? 5),
        meta: rev.meta || '',
        body: rev.body,
      });
    }
  }
  await syncEntityCollection({
    stepLabel: '[6/14]',
    entityName: 'product_review',
    handler: client.entities.product_review,
    items: reviewItems,
    matchExisting: (row, item) => {
      const pid = typeof row.productId === 'object' ? getRecordId(row.productId) : row.productId;
      return (
        String(pid) === String(item.productId) &&
        row.author === item.author &&
        row.body === item.body
      );
    },
    buildPayload: (item) => item,
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 7. Product Q&A
  const qaItems = [];
  for (const prod of normalizedProducts) {
    const remoteProdId = productIdByLocalId.get(prod.localId);
    if (!remoteProdId) continue;
    for (const qa of prod.qa) {
      qaItems.push({
        productId: remoteProdId,
        question: qa.question,
        answer: qa.answer || '',
        defaultOpen: Boolean(qa.defaultOpen),
      });
    }
  }
  await syncEntityCollection({
    stepLabel: '[7/14]',
    entityName: 'product_qa',
    handler: client.entities.product_qa,
    items: qaItems,
    matchExisting: (row, item) => {
      const pid = typeof row.productId === 'object' ? getRecordId(row.productId) : row.productId;
      return String(pid) === String(item.productId) && row.question === item.question;
    },
    buildPayload: (item) => item,
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 8. Rare Collection Items (Vault)
  await syncEntityCollection({
    stepLabel: '[8/14]',
    entityName: 'rare_collection_item',
    handler: client.entities.rare_collection_item,
    items: VAULT_ITEMS,
    matchExisting: (row, item) =>
      (item.codeBadge && row.codeBadge === item.codeBadge) || row.title === item.title,
    buildPayload: (item) => {
      const productId = resolveProductRemoteId(item.id);
      return {
        title: item.title,
        ...(productId && !opts.dryRun ? { productId } : {}),
        cat: item.cat,
        codeBadge: item.codeBadge,
        stockBadge: item.stockBadge,
        metaDesktop: item.metaDesktop,
        priceNumeric: Number(item.priceNumeric),
        price: item.price,
        size: item.size,
        descDesktop: item.descDesktop,
        img: resolveImg(urlMap, item.img),
        mobileVisible: item.mobileVisible !== false,
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 9. Vault Materials
  await syncEntityCollection({
    stepLabel: '[9/14]',
    entityName: 'vault_material',
    handler: client.entities.vault_material,
    items: VAULT_MATERIALS,
    matchExisting: (row, item) => row.code === item.code || row.title === item.title,
    buildPayload: (item) => ({
      code: item.code,
      icon: item.icon,
      title: item.title,
      descDesktop: item.descDesktop,
    }),
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 10. Drops (Active + Upcoming)
  const allDrops = [...DEFAULT_ACTIVE_DROPS, ...DEFAULT_UPCOMING_DROPS];
  await syncEntityCollection({
    stepLabel: '[10/14]',
    entityName: 'drop',
    handler: client.entities.drop,
    items: allDrops,
    matchExisting: (row, item) => row.title === item.title,
    buildPayload: (item) => {
      const productId = resolveProductRemoteId(item.productId || item.id);
      return {
        title: item.title,
        ...(productId && !opts.dryRun ? { productId } : {}),
        brandKey: item.brandKey || 'jordan',
        status: item.status || 'active',
        tier: item.tier || 'studio',
        badgePrimary: item.badgePrimary || '',
        stockLabel: item.stockLabel || '',
        desc: item.desc || '',
        priceNumeric: Number(item.priceNumeric || 0),
        price: item.price || '',
        sizes: item.sizes || [],
        defaultSize: item.defaultSize || '',
        dropDate: item.dropDate || '',
        dropTime: item.dropTime || '',
        img: resolveImg(urlMap, item.img),
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 11. Hero Spotlight
  await syncEntityCollection({
    stepLabel: '[11/14]',
    entityName: 'hero_spotlight',
    handler: client.entities.hero_spotlight,
    items: HERO_MODELS.map((h, idx) => ({ ...h, sortOrder: idx + 1 })),
    matchExisting: (row, item) => row.shortName === item.shortName || row.title === item.title,
    buildPayload: (item) => {
      const productId = resolveProductRemoteId(item.productId || item.id);
      return {
        title: item.title,
        shortName: item.shortName,
        shortPrice: item.shortPrice,
        ...(productId && !opts.dryRun ? { productId } : {}),
        brand: item.brand,
        sku: item.sku,
        stockDesktop: item.stockDesktop,
        materialDesktop: item.materialDesktop,
        priceNumeric: Number(item.priceNumeric),
        price: item.price,
        img: resolveImg(urlMap, item.img),
        sizes: item.sizes || [],
        sortOrder: item.sortOrder,
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 12. Lookbook Items
  await syncEntityCollection({
    stepLabel: '[12/14]',
    entityName: 'lookbook_item',
    handler: client.entities.lookbook_item,
    items: LOOKBOOK_ITEMS,
    matchExisting: (row, item) => row.title === item.title,
    buildPayload: (item) => {
      const productId = resolveProductRemoteId(item.productId);
      return {
        title: item.title,
        ...(productId && !opts.dryRun ? { productId } : {}),
        subtitleDesktop: item.subtitleDesktop,
        priceNumeric: Number(item.priceNumeric),
        price: item.price,
        img: resolveImg(urlMap, item.img),
        alt: item.alt || item.title,
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 13. Journal Articles
  await syncEntityCollection({
    stepLabel: '[13/14]',
    entityName: 'journal_article',
    handler: client.entities.journal_article,
    items: JOURNAL_ARCHIVE_ARTICLES,
    matchExisting: (row, item) => row.slug === item.slug,
    buildPayload: (item) => {
      const rawCover = item.coverImg || JOURNAL_COVER_FALLBACKS[item.slug] || IMAGES.heroJordanBred;
      return {
        num: item.num,
        slug: item.slug,
        title: item.title,
        category: item.category,
        categoryCode: item.categoryCode,
        readTime: item.readTime,
        date: item.date,
        author: item.author,
        coverImg: resolveImg(urlMap, rawCover),
        featured: Boolean(item.featured),
        summaryDesktop: item.summaryDesktop,
        pullQuote: item.pullQuote,
        figCaption: item.figCaption,
        takeaways: item.takeaways || [],
        sections: (item.sections || []).map((s) =>
          typeof s === 'string' ? s : `${s.heading}\n${s.body || ''}`,
        ),
        relatedProductIds: item.relatedProductIds || [],
      };
    },
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 14. FAQ Items
  const faqCategoryByIndex = ['auth', 'size', 'ship'];
  await syncEntityCollection({
    stepLabel: '[14/15]',
    entityName: 'faq_item',
    handler: client.entities.faq_item,
    items: FAQ_ITEMS.map((f, idx) => ({
      ...f,
      category: f.category || faqCategoryByIndex[idx] || 'general',
    })),
    matchExisting: (row, item) => row.questionDesktop === item.questionDesktop,
    buildPayload: (item) => ({
      questionDesktop: item.questionDesktop,
      questionMobile: item.questionMobile,
      answerDesktop: item.answerDesktop,
      answerMobile: item.answerMobile,
      category: item.category,
      defaultOpen: Boolean(item.defaultOpen),
    }),
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  // 15. Sync Products into Joorchin Ecommerce Plugin
  await syncEcommercePluginCatalog(client, normalizedProducts, {
    updateExisting: opts.update,
    dryRun: opts.dryRun,
  });

  console.log(
    `\nMigration ${opts.dryRun ? '(dry-run) ' : ''}complete!` +
      `\n  Data:   https://studio.joorchin.ai/${appId}/data` +
      `\n  Assets: https://studio.joorchin.ai/${appId}/assets`,
  );
}

main().catch((err) => {
  console.error('\nMigration failed:', formatError(err));
  process.exit(1);
});
