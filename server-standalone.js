const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
dotenv.config();
dotenv.config({ path: path.join(__dirname, '.env.local'), override: true });

const app = express();
const server = http.createServer(app);

app.use((req, res, next) => {
  const host = String(req.headers.host || '');
  if ((req.method === 'GET' || req.method === 'HEAD') && host === `localhost:${process.env.PORT || 5000}`) {
    return res.redirect(308, `http://127.0.0.1:${process.env.PORT || 5000}${req.originalUrl}`);
  }
  next();
});

// #region debug-point P0:preview-route-probe
app.use((req, res, next) => {
  if (!isDevelopmentEnv) {
    return next();
  }

  const requestPath = String(req.path || '');
  if (requestPath === '/' || requestPath === '/products' || requestPath === '/about') {
    reportDebug('P0', 'preview route request observed', {
      method: req.method,
      path: requestPath,
      originalUrl: req.originalUrl,
      accept: req.headers.accept || '',
      host: req.headers.host || ''
    });
  }

  next();
});
// #endregion

const User = require('./models/User');
const AuditLog = require('./models/AuditLog');
const AdminState = require('./models/AdminState');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Brand = require('./models/Brand');
const InventoryLedger = require('./models/InventoryLedger');
const Order = require('./models/Order');
const Review = require('./models/Review');

const isDevelopmentEnv = process.env.NODE_ENV === 'development';
const jwtSecretPlaceholders = new Set([
  '',
  'replace_with_strong_random_secret_min_32_chars',
  'your-super-strong-production-jwt-secret-here-at-least-32-chars'
]);
const readJwtSecret = () => {
  const secret = String(process.env.JWT_SECRET || '').trim();
  const isProduction = process.env.NODE_ENV === 'production';

  if (jwtSecretPlaceholders.has(secret)) {
    console.error('CRITICAL ERROR: JWT_SECRET is required and must be set via environment or .env.local.');
    process.exit(1);
  }

  if (secret.length < 32) {
    console.error(`CRITICAL ERROR: JWT_SECRET must be at least 32 characters long in ${isProduction ? 'production' : 'development'} for security.`);
    process.exit(1);
  }

  if (isProduction) {
    const weakPatterns = [/secret/i, /admin/i, /default/i, /12345/, /replace[_-]?with/i, /change[_-]?me/i];
    if (weakPatterns.some(pat => pat.test(secret))) {
      console.error('CRITICAL ERROR: JWT_SECRET is too weak for production use.');
      process.exit(1);
    }
  }

  return secret;
};
const JWT_SECRET = readJwtSecret();

// Production safety validations
if (process.env.NODE_ENV === 'production') {
  if (String(process.env.DEMO_MODE || '').trim().toLowerCase() === 'true') {
    console.error('CRITICAL ERROR: DEMO_MODE=true is not allowed in production.');
    process.exit(1);
  }
  const prohibitedDevEnvVars = [
    'DEV_ADMIN_EMAIL',
    'DEV_ADMIN_PASSWORD',
    'DEV_USER_EMAIL',
    'DEV_USER_PASSWORD'
  ];
  prohibitedDevEnvVars.forEach((envVar) => {
    if (process.env[envVar]) {
      console.error(`CRITICAL ERROR: ${envVar} environment variable must not be set in production.`);
      process.exit(1);
    }
  });
}

const isDemoMode = () => isDevelopmentEnv && String(process.env.DEMO_MODE || '').trim().toLowerCase() === 'true';

// #region debug-point A:debug-helper
const localDebugSessionId = 'socket-polling-400';
const localDebugDir = path.join(__dirname, '.dbg');
const localDebugLogFile = path.join(localDebugDir, `trae-debug-log-${localDebugSessionId}.ndjson`);
const isLoopbackAddress = (value = '') => {
  const normalized = String(value || '').trim().toLowerCase();
  return normalized === '127.0.0.1'
    || normalized === '::1'
    || normalized === '::ffff:127.0.0.1';
};
const isLocalDebugRequest = (req) => {
  const host = String(req.hostname || req.headers.host || '').split(':')[0].trim().toLowerCase();
  const remoteAddress = String(req.ip || req.socket?.remoteAddress || '').trim().toLowerCase();
  return isDevelopmentEnv && (
    host === '127.0.0.1'
    || host === 'localhost'
    || isLoopbackAddress(host)
    || isLoopbackAddress(remoteAddress)
  );
};
const ensureLocalDebugStorage = () => {
  fs.mkdirSync(localDebugDir, { recursive: true });
  if (!fs.existsSync(localDebugLogFile)) {
    fs.writeFileSync(localDebugLogFile, '', 'utf8');
  }
};
const normalizeDebugEvent = (payload = {}) => ({
  sessionId: String(payload.sessionId || localDebugSessionId),
  runId: String(payload.runId || 'pre-fix'),
  hypothesisId: String(payload.hypothesisId || 'Z'),
  location: String(payload.location || 'server-standalone.js'),
  msg: String(payload.msg || '[DEBUG] runtime event'),
  data: payload && typeof payload.data === 'object' && payload.data !== null ? payload.data : {},
  ts: Number(payload.ts) || Date.now()
});
const appendLocalDebugEvent = (payload = {}) => {
  const event = normalizeDebugEvent(payload);
  ensureLocalDebugStorage();
  fs.appendFileSync(localDebugLogFile, `${JSON.stringify(event)}\n`, 'utf8');
  return event;
};
const readLocalDebugEvents = () => {
  ensureLocalDebugStorage();
  return fs.readFileSync(localDebugLogFile, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return null;
      }
    })
    .filter(Boolean);
};
const reportDebug = (hypothesisId, msg, data = {}) => {
  try {
    if (!isDevelopmentEnv) return;
    appendLocalDebugEvent({
      runId: 'server-runtime',
      hypothesisId,
      location: 'server-standalone.js',
      msg: `[DEBUG] ${msg}`,
      data
    });
  } catch (error) { }
};
// #endregion

mongoose.set('bufferCommands', false);

const isDbReady = () => mongoose.connection.readyState === 1;

// #region debug-point D:initial-user-state
const reportInitialUserState = async () => {
  try {
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: 'admin' });
    reportDebug('D', 'initial user state', { totalUsers, adminUsers });
  } catch (error) {
    reportDebug('D', 'initial user state error', { message: error?.message || String(error) });
  }
};
// #endregion

const readEnvValue = (key) => String(process.env[key] || '').trim();
const inMemoryAuditLogs = [];

const getDemoAuthUsers = () => {
  if (process.env.NODE_ENV === 'production') {
    return [];
  }
  const users = [];
  const adminEmail = readEnvValue('DEV_ADMIN_EMAIL').toLowerCase();
  const adminPassword = readEnvValue('DEV_ADMIN_PASSWORD');
  const userEmail = readEnvValue('DEV_USER_EMAIL').toLowerCase();
  const userPassword = readEnvValue('DEV_USER_PASSWORD');

  if (adminEmail && adminPassword) {
    users.push({
      _id: 'demo-admin',
      email: adminEmail,
      password: adminPassword,
      firstName: 'Dev',
      lastName: 'Admin',
      role: 'admin',
      isActive: true,
      points: 0,
      totalSpent: 0
    });
  }

  if (userEmail && userPassword) {
    users.push({
      _id: 'demo-user',
      email: userEmail,
      password: userPassword,
      firstName: 'Dev',
      lastName: 'User',
      role: 'customer',
      isActive: true,
      points: 0,
      totalSpent: 0
    });
  }

  return users;
};

const findDemoAuthUserByEmail = (email) => getDemoAuthUsers().find((user) => user.email === String(email || '').trim().toLowerCase()) || null;
const findDemoAuthUserById = (id) => getDemoAuthUsers().find((user) => user._id === String(id || '').trim()) || null;

const ensureDevelopmentSeedUser = async ({ emailEnv, passwordEnv, role, firstName, lastName }) => {
  const email = readEnvValue(emailEnv).toLowerCase();
  const password = readEnvValue(passwordEnv);

  if (!email || !password) {
    return { status: 'skipped', role, email: null };
  }

  const existingUser = await User.findOne({ email }).select('_id email role isActive');
  if (existingUser) {
    console.log(`ℹ️ Dev seed exists: ${existingUser.email} (${existingUser.role})`);
    return { status: 'exists', role: existingUser.role, email: existingUser.email };
  }

  const user = new User({
    email,
    password,
    firstName,
    lastName,
    role,
    isActive: true
  });

  await user.save();

  await safeWriteAuditLog({
    userEmail: 'system/dev-seed',
    userRole: 'system',
    action: 'DEV_SEED_USER_CREATE',
    entityType: 'User',
    entityId: String(user._id),
    after: {
      email: user.email,
      role: user.role,
      isActive: user.isActive
    },
    metadata: {
      source: 'development-env-seed'
    },
    status: 201,
    severity: 'warning'
  });

  console.log(`✅ Dev seed created: ${user.email} (${user.role})`);
  return { status: 'created', role: user.role, email: user.email };
};

const runDevelopmentUserSeed = async () => {
  if (!isDevelopmentEnv || !isDbReady()) {
    return [];
  }

  const results = [];

  if (readEnvValue('DEV_ADMIN_EMAIL') && readEnvValue('DEV_ADMIN_PASSWORD')) {
    results.push(await ensureDevelopmentSeedUser({
      emailEnv: 'DEV_ADMIN_EMAIL',
      passwordEnv: 'DEV_ADMIN_PASSWORD',
      role: 'admin',
      firstName: 'Dev',
      lastName: 'Admin'
    }));
  }

  if (readEnvValue('DEV_USER_EMAIL') && readEnvValue('DEV_USER_PASSWORD')) {
    results.push(await ensureDevelopmentSeedUser({
      emailEnv: 'DEV_USER_EMAIL',
      passwordEnv: 'DEV_USER_PASSWORD',
      role: 'customer',
      firstName: 'Dev',
      lastName: 'User'
    }));
  }

  return results;
};

if (isDemoMode()) {
  reportDebug('A', 'mongoose skipped in demo mode', { demoMode: true });
  console.log('ℹ️ Demo mod aktif: MongoDB baglantisi atlandi, sistem mock veri ile calisiyor');
} else {
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce-platform', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 10000,
    family: 4,
    maxPoolSize: 10,
    minPoolSize: 0
  }).then(async () => {
    // #region debug-point A:mongoose-connected
    reportDebug('A', 'mongoose connected', { readyState: mongoose.connection.readyState, uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce-platform' });
    // #endregion
    await runDevelopmentUserSeed();
    // #region debug-point D:initial-user-state-trigger
    await reportInitialUserState();
    // #endregion
    console.log('✅ MongoDB bağlantısı hazır');
  }).catch((err) => {
    // #region debug-point A:mongoose-connect-error
    reportDebug('A', 'mongoose connect error', { message: err?.message || String(err) });
    // #endregion
    console.error('❌ MongoDB bağlantı hatası:', err?.message || err);
  });
}

const safeWriteAuditLog = async (payload, { session } = {}) => {
  const memoryPayload = {
    _id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date(),
    ...payload
  };
  try {
    if (!isDbReady()) {
      inMemoryAuditLogs.unshift(memoryPayload);
      inMemoryAuditLogs.splice(300);
      return;
    }
    if (session) {
      await AuditLog.create([payload], { session });
      return;
    }
    await AuditLog.create(payload);
  } catch (error) {
    inMemoryAuditLogs.unshift(memoryPayload);
    inMemoryAuditLogs.splice(300);
    console.error('❌ Audit log yazma hatası:', error?.message || error);
  }
};

const computeAuditSeverity = ({ action, method, status }) => {
  const statusCode = Number(status);
  if (Number.isFinite(statusCode) && statusCode >= 400) return 'critical';
  if (String(action || '').includes('DELETE')) return 'critical';
  if (String(action || '').includes('IMPORT')) return 'critical';
  if (String(action || '').includes('EXPORT')) return 'critical';
  if (String(action || '').includes('API_KEY')) return 'warning';
  if (String(action || '').includes('TOGGLE')) return 'warning';
  if (String(action || '').includes('SETTINGS')) return 'warning';
  if (String(method || '').toUpperCase() === 'DELETE') return 'critical';
  return 'info';
};

const writeAdminAudit = ({ req, action, entityType, entityId, before, after, metadata, status, session }) => {
  const user = req?.user;
  const payload = {
    userId: user?._id,
    userEmail: user?.email,
    userRole: user?.role,
    action,
    entityType,
    entityId,
    method: req?.method,
    path: req?.originalUrl || req?.path,
    ip: req?.ip,
    userAgent: req?.headers?.['user-agent'],
    before,
    after,
    metadata,
    status,
    severity: computeAuditSeverity({ action, method: req?.method, status })
  };
  safeWriteAuditLog(payload, { session });
};

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toPlainId = (value) => (value == null ? '' : String(value));
const asTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

const extractRefId = (value) => {
  if (!value) return '';
  if (typeof value === 'object') {
    const nested = value._id ?? value.id;
    return nested == null ? '' : String(nested);
  }
  const raw = String(value).trim();
  if (!raw) return '';
  if (mongoose.Types.ObjectId.isValid(raw)) return raw;
  return isDemoMode() ? raw : '';
};

const extractRefName = (value) => {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  if (typeof value === 'object') {
    if (typeof value.name === 'string') return value.name.trim();
    if (typeof value.label === 'string') return value.label.trim();
  }
  return '';
};

const coerceOptionalNumber = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const coerceNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const splitStringValues = (value) => {
  if (typeof value !== 'string') return [];
  return value
    .split(/[\n,;|]+/g)
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeStringArray = (value, { uppercase = false } = {}) => {
  const source = Array.isArray(value) ? value : splitStringValues(value);
  const seen = new Set();
  const result = [];

  for (const item of source) {
    const trimmed = asTrimmedString(item);
    if (!trimmed) continue;
    const normalized = uppercase ? trimmed.toUpperCase() : trimmed;
    const dedupeKey = normalized.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    result.push(normalized);
  }

  return result;
};

const slugifyText = (value) => asTrimmedString(value)
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-');

const normalizeOemCodes = ({ oemCode, oemCodes, existingOemCode, existingOemCodes } = {}) => {
  const explicitCodes = oemCodes !== undefined
    ? normalizeStringArray(oemCodes, { uppercase: true })
    : normalizeStringArray(existingOemCodes, { uppercase: true });
  const singleCodes = normalizeStringArray(
    oemCode !== undefined ? [oemCode] : [existingOemCode],
    { uppercase: true }
  );

  return normalizeStringArray([...explicitCodes, ...singleCodes], { uppercase: true });
};

const normalizeVehicleItem = (vehicle = {}) => {
  const make = asTrimmedString(vehicle.make);
  const model = asTrimmedString(vehicle.model);
  const yearStart = coerceOptionalNumber(vehicle.yearStart);
  const yearEnd = coerceOptionalNumber(vehicle.yearEnd);
  const engine = asTrimmedString(vehicle.engine);
  const bodyType = asTrimmedString(vehicle.bodyType);
  const chassisCode = asTrimmedString(vehicle.chassisCode);

  if (!make && !model && !engine && !bodyType && !chassisCode && yearStart === undefined && yearEnd === undefined) {
    return null;
  }

  return {
    make,
    model,
    yearStart,
    yearEnd,
    engine,
    bodyType,
    chassisCode
  };
};

const normalizeCompatibleVehicles = (value, existingVehicles = []) => {
  const source = value !== undefined
    ? (Array.isArray(value) ? value : [])
    : (Array.isArray(existingVehicles) ? existingVehicles : []);

  return source
    .map((item) => normalizeVehicleItem(item))
    .filter(Boolean);
};

const normalizeProductImages = ({ images, image, existingImages, existingImage, name }) => {
  const normalized = [];
  const source = images !== undefined
    ? (Array.isArray(images) ? images : [])
    : (Array.isArray(existingImages) ? existingImages : []);

  source.forEach((item, index) => {
    if (typeof item === 'string') {
      const url = asTrimmedString(item);
      if (!url) return;
      normalized.push({
        url,
        alt: '',
        sortOrder: index,
        isPrimary: index === 0
      });
      return;
    }

    if (item && typeof item === 'object') {
      const url = asTrimmedString(item.url || item.src);
      if (!url) return;
      normalized.push({
        url,
        alt: asTrimmedString(item.alt) || asTrimmedString(name),
        sortOrder: item.sortOrder !== undefined ? coerceNumber(item.sortOrder, index) : index,
        isPrimary: Boolean(item.isPrimary)
      });
    }
  });

  const fallbackImage = asTrimmedString(image !== undefined ? image : existingImage);
  if (!normalized.length && fallbackImage) {
    normalized.push({
      url: fallbackImage,
      alt: asTrimmedString(name),
      sortOrder: 0,
      isPrimary: true
    });
  }

  if (!normalized.length) {
    normalized.push({
      url: '/default-product.svg',
      alt: asTrimmedString(name),
      sortOrder: 0,
      isPrimary: true
    });
  }

  const hasPrimary = normalized.some((item) => item.isPrimary);
  const sorted = normalized
    .map((item, index) => ({
      url: item.url,
      alt: asTrimmedString(item.alt),
      sortOrder: item.sortOrder !== undefined ? coerceNumber(item.sortOrder, index) : index,
      isPrimary: hasPrimary ? Boolean(item.isPrimary) : index === 0
    }))
    .sort((a, b) => (a.sortOrder - b.sortOrder) || a.url.localeCompare(b.url));

  if (!sorted.some((item) => item.isPrimary)) {
    sorted[0].isPrimary = true;
  }

  return sorted.map((item, index) => ({
    ...item,
    sortOrder: index
  }));
};

const normalizeProductStatus = (value, fallbackIsActive = true) => {
  if (typeof value === 'boolean') return value ? 'active' : 'inactive';
  const normalized = asTrimmedString(value).toLowerCase();
  if (normalized === 'inactive' || normalized === 'pasif' || normalized === 'disabled') return 'inactive';
  if (normalized === 'active' || normalized === 'aktif') return 'active';
  return fallbackIsActive ? 'active' : 'inactive';
};

const mapCategoryResponse = (category, extra = {}) => {
  if (!category) return null;
  return {
    _id: toPlainId(category._id || extractRefId(category)),
    name: extractRefName(category),
    isActive: category.isActive !== false,
    description: category.description || '',
    image: category.image || '',
    order: Number(category.order || 0),
    createdAt: category.createdAt || null,
    ...extra
  };
};

const mapBrandResponse = (brand, extra = {}) => {
  if (!brand) return null;
  return {
    _id: toPlainId(brand._id || extractRefId(brand)),
    name: extractRefName(brand),
    isActive: brand.isActive !== false,
    description: brand.description || '',
    logo: brand.logo || '',
    website: brand.website || '',
    order: Number(brand.order || 0),
    createdAt: brand.createdAt || null,
    ...extra
  };
};

const getProductImageObjects = (product) => normalizeProductImages({
  images: product?.images,
  image: product?.image,
  existingImages: [],
  existingImage: '',
  name: product?.name
});

const getProductImageUrls = (product) => getProductImageObjects(product).map((item) => item.url);

const getPrimaryProductImage = (product) => {
  const imageObjects = getProductImageObjects(product);
  return imageObjects.find((item) => item.isPrimary) || imageObjects[0] || {
    url: '/default-product.svg',
    alt: '',
    sortOrder: 0,
    isPrimary: true
  };
};

const mapProductForPublic = (product, { includeDetails = false } = {}) => {
  const category = mapCategoryResponse(product?.category);
  const brand = mapBrandResponse(product?.brand);
  const imageObjects = getProductImageObjects(product);
  const images = imageObjects.map((item) => item.url);
  const primaryImage = getPrimaryProductImage(product);
  const oemCodes = normalizeOemCodes({
    oemCode: product?.oemCode,
    oemCodes: product?.oemCodes
  });
  const base = {
    _id: toPlainId(product?._id),
    name: product?.name || '',
    description: product?.description || '',
    shortDescription: product?.shortDescription || '',
    price: coerceNumber(product?.price, 0),
    salePrice: coerceOptionalNumber(product?.salePrice),
    sku: product?.sku || '',
    stockCode: product?.stockCode || '',
    oemCode: oemCodes[0] || '',
    image: primaryImage.url || '/default-product.svg',
    images,
    imageObjects,
    stock: coerceNumber(product?.stock, 0),
    status: product?.isActive === false ? 'inactive' : (product?.status || 'active'),
    isActive: product?.isActive !== false,
    isFeatured: Boolean(product?.isFeatured),
    rating: coerceNumber(product?.rating, 0),
    reviewCount: coerceNumber(product?.reviewCount, 0),
    soldCount: coerceNumber(product?.soldCount, 0),
    viewCount: coerceNumber(product?.viewCount, 0),
    createdAt: product?.createdAt || null,
    updatedAt: product?.updatedAt || null,
    category,
    brand
  };

  if (!includeDetails) {
    return base;
  }

  return {
    ...base,
    supplierCode: product?.supplierCode || '',
    supplierName: product?.supplierName || '',
    oemCodes,
    barcode: product?.barcode || '',
    compatibleVehicles: normalizeCompatibleVehicles(product?.compatibleVehicles),
    qualityType: product?.qualityType || 'AFTERMARKET',
    warrantyNote: product?.warrantyNote || '',
    partType: product?.partType || '',
    slug: product?.slug || '',
    seoTitle: product?.seoTitle || '',
    seoDescription: product?.seoDescription || '',
    seoKeywords: normalizeStringArray(product?.seoKeywords)
  };
};

const mapProductForAdmin = (product) => {
  const mapped = mapProductForPublic(product, { includeDetails: true });
  return {
    ...mapped,
    brand: mapped.brand?.name || '',
    category: mapped.category?.name || '',
    image: mapped.image
  };
};

const buildDemoCategories = () => [...mockCategories]
  .filter((category) => category?.isActive !== false)
  .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0) || String(a?.name || '').localeCompare(String(b?.name || ''), 'tr'))
  .map((category) => mapCategoryResponse(category));

const buildDemoBrands = () => [...mockBrands]
  .filter((brand) => brand?.isActive !== false)
  .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0) || String(a?.name || '').localeCompare(String(b?.name || ''), 'tr'))
  .map((brand) => mapBrandResponse(brand));

const renderDirectAdminPage = () => {
  const totalRevenue = mockOrders.reduce((sum, order) => sum + Number(order?.total || 0), 0);
  const lowStockCount = mockProducts.filter((item) => Number(item?.stock || 0) <= 5).length;
  const featuredCount = mockProducts.filter((item) => item?.isFeatured).length;
  const recentOrdersRows = mockOrders.slice(-8).reverse().map((order) => `
    <tr>
      <td>${order.orderNumber || order._id || '-'}</td>
      <td>${order.customerName || order.shippingAddress?.fullName || order.email || '-'}</td>
      <td>${Number(order.total || 0).toLocaleString('tr-TR')} TL</td>
      <td>${order.status || '-'}</td>
    </tr>
  `).join('');
  const topProductsRows = mockProducts.slice(0, 10).map((product) => `
    <tr>
      <td>${product.name || '-'}</td>
      <td>${product.brand?.name || '-'}</td>
      <td>${Number(product.price || 0).toLocaleString('tr-TR')} TL</td>
      <td>${Number(product.stock || 0)}</td>
    </tr>
  `).join('');

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Luka Admin Panel</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; background: #0f172a; color: #e2e8f0; }
    .wrap { max-width: 1280px; margin: 0 auto; padding: 24px; }
    .hero { background: linear-gradient(135deg, #1d4ed8, #7c3aed); border-radius: 18px; padding: 24px; }
    .hero h1 { margin: 0 0 8px; font-size: 32px; }
    .hero p { margin: 0; color: #dbeafe; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 20px; }
    .card { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 18px; }
    .label { color: #94a3b8; font-size: 13px; margin-bottom: 8px; }
    .value { font-size: 28px; font-weight: bold; }
    .section { margin-top: 24px; display: grid; grid-template-columns: 1.3fr 1fr; gap: 16px; }
    .panel { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 18px; }
    .panel h2 { margin: 0 0 14px; font-size: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #1f2937; font-size: 14px; }
    th { color: #93c5fd; }
    .links { margin-top: 20px; display: flex; gap: 12px; flex-wrap: wrap; }
    .links a { color: #0f172a; background: #facc15; text-decoration: none; padding: 10px 14px; border-radius: 999px; font-weight: bold; }
    .sub a { color: #93c5fd; text-decoration: none; }
    .sub { margin-top: 18px; display: flex; gap: 16px; flex-wrap: wrap; }
    @media (max-width: 900px) {
      .grid { grid-template-columns: 1fr 1fr; }
      .section { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <h1>Luka Admin Panel</h1>
      <p>Yerel demo modu icin dogrudan sunucudan uretilen admin paneli. React ve login akisi bypass edildi.</p>
      <div class="links">
        <a href="/api/admin/dashboard" target="_blank" rel="noreferrer">Dashboard JSON</a>
        <a href="/api/admin/products" target="_blank" rel="noreferrer">Urunler JSON</a>
        <a href="/api/admin/orders" target="_blank" rel="noreferrer">Siparisler JSON</a>
        <a href="/api/admin/users" target="_blank" rel="noreferrer">Kullanicilar JSON</a>
      </div>
    </div>

    <div class="grid">
      <div class="card"><div class="label">Toplam Urun</div><div class="value">${mockProducts.length}</div></div>
      <div class="card"><div class="label">Toplam Siparis</div><div class="value">${mockOrders.length}</div></div>
      <div class="card"><div class="label">Toplam Kullanici</div><div class="value">${mockUsers.length}</div></div>
      <div class="card"><div class="label">Toplam Ciro</div><div class="value">${totalRevenue.toLocaleString('tr-TR')} TL</div></div>
      <div class="card"><div class="label">Dusuk Stok</div><div class="value">${lowStockCount}</div></div>
      <div class="card"><div class="label">One Cikan Urun</div><div class="value">${featuredCount}</div></div>
      <div class="card"><div class="label">Demo Admin</div><div class="value">${readEnvValue('DEV_ADMIN_EMAIL') || 'hazir'}</div></div>
      <div class="card"><div class="label">Durum</div><div class="value">AKTIF</div></div>
    </div>

    <div class="section">
      <div class="panel">
        <h2>Son Siparisler</h2>
        <table>
          <thead>
            <tr><th>No</th><th>Musteri</th><th>Tutar</th><th>Durum</th></tr>
          </thead>
          <tbody>${recentOrdersRows || '<tr><td colspan="4">Siparis bulunamadi.</td></tr>'}</tbody>
        </table>
      </div>
      <div class="panel">
        <h2>Urun Ozeti</h2>
        <table>
          <thead>
            <tr><th>Urun</th><th>Marka</th><th>Fiyat</th><th>Stok</th></tr>
          </thead>
          <tbody>${topProductsRows || '<tr><td colspan="4">Urun bulunamadi.</td></tr>'}</tbody>
        </table>
      </div>
    </div>

    <div class="panel" style="margin-top: 24px;">
      <h2>Hizli Erisim</h2>
      <div class="sub">
        <a href="/api/products" target="_blank" rel="noreferrer">Public Products API</a>
        <a href="/api/demo-data" target="_blank" rel="noreferrer">Demo Data</a>
        <a href="/health" target="_blank" rel="noreferrer">Health Check</a>
        <a href="/" target="_blank" rel="noreferrer">Ana Sayfa</a>
      </div>
    </div>
  </div>
</body>
</html>`;
};

const applyProductFilters = (products, { search, category, brand, minPrice, maxPrice, excludeId } = {}) => {
  const searchText = asTrimmedString(search).toLowerCase();
  const categoryFilter = asTrimmedString(category).toLowerCase();
  const brandFilter = asTrimmedString(brand).toLowerCase();
  const excludeProductId = asTrimmedString(excludeId);
  const min = coerceOptionalNumber(minPrice);
  const max = coerceOptionalNumber(maxPrice);

  return products.filter((product) => {
    if (excludeProductId && toPlainId(product._id) === excludeProductId) return false;

    if (searchText) {
      const haystack = [
        product.name,
        product.description,
        product.sku,
        product.stockCode,
        product.oemCode,
        ...(Array.isArray(product.oemCodes) ? product.oemCodes : []),
        product.supplierCode,
        product.supplierName,
        product.brand?.name
      ].filter(Boolean).join(' ').toLowerCase();
      if (!haystack.includes(searchText)) return false;
    }

    if (categoryFilter) {
      const categoryId = String(product.category?._id || '').toLowerCase();
      const categoryName = String(product.category?.name || '').toLowerCase();
      if (categoryId !== categoryFilter && categoryName !== categoryFilter) return false;
    }

    if (brandFilter) {
      const brandId = String(product.brand?._id || '').toLowerCase();
      const brandName = String(product.brand?.name || '').toLowerCase();
      if (brandId !== brandFilter && brandName !== brandFilter) return false;
    }

    const effectivePrice = product.salePrice ?? product.price;
    if (min !== undefined && effectivePrice < min) return false;
    if (max !== undefined && effectivePrice > max) return false;

    return true;
  });
};

const sortPublicProducts = (products, sort = 'newest') => {
  const items = Array.isArray(products) ? [...products] : [];

  switch (String(sort || 'newest')) {
    case 'price-asc':
      items.sort((a, b) => Number(a?.salePrice ?? a?.price ?? 0) - Number(b?.salePrice ?? b?.price ?? 0));
      break;
    case 'price-desc':
      items.sort((a, b) => Number(b?.salePrice ?? b?.price ?? 0) - Number(a?.salePrice ?? a?.price ?? 0));
      break;
    case 'rating':
      items.sort((a, b) => Number(b?.rating || 0) - Number(a?.rating || 0));
      break;
    case 'popular':
      items.sort((a, b) => Number(b?.soldCount || 0) - Number(a?.soldCount || 0));
      break;
    case 'discount':
      items.sort((a, b) => {
        const aBase = Number(a?.price || 0);
        const bBase = Number(b?.price || 0);
        const aDiscount = a?.salePrice !== undefined && aBase > 0 ? (aBase - Number(a.salePrice || 0)) / aBase : 0;
        const bDiscount = b?.salePrice !== undefined && bBase > 0 ? (bBase - Number(b.salePrice || 0)) / bBase : 0;
        return bDiscount - aDiscount;
      });
      break;
    default:
      items.sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
      break;
  }

  return items;
};

const ensureCatalogDbReady = (res) => {
  if (process.env.NODE_ENV === 'production' && !isDbReady()) {
    res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    return false;
  }
  return true;
};

let catalogFallbackProbeCache = {
  expiresAt: 0,
  useFallback: false
};

const shouldUseDemoCatalogFallback = async () => {
  if (isDemoMode()) return true;
  if (!isDbReady()) return isDevelopmentEnv;
  catalogFallbackProbeCache = {
    expiresAt: Date.now() + 3000,
    useFallback: false
  };
  return false;
};

const isCatalogQueryTimeoutError = (error) => {
  const message = String(error?.message || '').toLowerCase();
  return error?.code === 'CATALOG_QUERY_TIMEOUT'
    || message.includes('timed out')
    || message.includes('timeout')
    || message.includes('server selection')
    || error?.name === 'MongooseServerSelectionError';
};

const sendCatalogQueryFailure = (res, error, fallbackMessage) => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  return res.status(503).json({
    message: isDevelopment ? fallbackMessage : 'Catalog database query failed',
    error: isDevelopment ? (error?.message || 'Catalog query failed') : undefined
  });
};

const withCatalogQueryTimeout = async (promise, label, timeoutMs = 3000) => Promise.race([
  promise,
  new Promise((_, reject) => {
    setTimeout(() => {
      const error = new Error(`${label} timed out after ${timeoutMs}ms`);
      error.code = 'CATALOG_QUERY_TIMEOUT';
      reject(error);
    }, timeoutMs);
  })
]);

const fetchPersistedProducts = async (query = {}) => Product.find(query)
  .populate('category')
  .populate('brand')
  .sort({ createdAt: -1, _id: -1 })
  .maxTimeMS(3000)
  .lean();

const fetchPersistedProductsForPublicList = async (query = {}) => Product.find(query)
  .select([
    'name',
    'description',
    'shortDescription',
    'price',
    'salePrice',
    'sku',
    'stockCode',
    'oemCode',
    'oemCodes',
    'images',
    'image',
    'stock',
    'status',
    'isActive',
    'isFeatured',
    'rating',
    'reviewCount',
    'soldCount',
    'viewCount',
    'createdAt',
    'updatedAt',
    'category',
    'brand'
  ].join(' '))
  .populate('category', 'name slug image order createdAt')
  .populate('brand', 'name slug logo order createdAt')
  .sort({ createdAt: -1, _id: -1 })
  .maxTimeMS(3000)
  .lean();

const findCategoryByInput = async (input) => {
  const id = extractRefId(input);
  if (id) return Category.findById(id);
  const name = extractRefName(input);
  if (!name) return null;
  return Category.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
};

const findBrandByInput = async (input) => {
  const id = extractRefId(input);
  if (id) return Brand.findById(id);
  const name = extractRefName(input);
  if (!name) return null;
  return Brand.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
};

const ensureCategoryByInput = async (input, { createIfMissing = false } = {}) => {
  const existing = await findCategoryByInput(input);
  if (existing) return existing;
  const name = extractRefName(input);
  if (!name || !createIfMissing) return null;
  try {
    return await Category.create({ name, isActive: true });
  } catch (error) {
    if (error?.code === 11000) {
      return Category.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
    }
    throw error;
  }
};

const ensureBrandByInput = async (input, { createIfMissing = false } = {}) => {
  const existing = await findBrandByInput(input);
  if (existing) return existing;
  const name = extractRefName(input);
  if (!name || !createIfMissing) return null;
  try {
    return await Brand.create({ name, isActive: true });
  } catch (error) {
    if (error?.code === 11000) {
      return Brand.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
    }
    throw error;
  }
};

const ensureUniqueSku = async (rawSku, excludeId = null) => {
  const base = asTrimmedString(rawSku) || `SKU-${Date.now()}`;
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { sku: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
};

const normalizeQualityType = (value, fallback = 'AFTERMARKET') => {
  const normalized = asTrimmedString(value).toUpperCase();
  if (['OEM', 'OEM_EQUIVALENT', 'AFTERMARKET', 'USED', 'REFURBISHED'].includes(normalized)) {
    return normalized;
  }
  return fallback;
};

const ensureUniqueSlug = async (rawSlug, productName, excludeId = null) => {
  const base = slugifyText(rawSlug) || slugifyText(productName) || `product-${Date.now()}`;
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
};

const collectPayloadFields = (items = []) => Array.from(new Set(
  items.flatMap((item) => (item && typeof item === 'object' ? Object.keys(item) : []))
)).sort();

let transactionSupportCache = null;

const supportsMongoTransactions = async () => {
  if (transactionSupportCache !== null) return transactionSupportCache;
  if (!isDbReady()) {
    transactionSupportCache = false;
    return transactionSupportCache;
  }

  try {
    const hello = await mongoose.connection.db.admin().command({ hello: 1 });
    transactionSupportCache = Boolean(hello?.setName || hello?.msg === 'isdbgrid');
  } catch {
    transactionSupportCache = false;
  }

  return transactionSupportCache;
};

const getStockAuditAction = (movementType) => {
  switch (movementType) {
    case 'INITIAL':
      return 'STOCK_INITIAL';
    case 'BULK_UPDATE':
      return 'STOCK_BULK_UPDATE';
    case 'XML_IMPORT':
      return 'STOCK_XML_IMPORT';
    case 'IMPORT':
      return 'STOCK_IMPORT';
    default:
      return 'STOCK_ADJUSTMENT';
  }
};

const buildStockAuditMetadata = ({
  productId,
  previousStock,
  newStock,
  quantity,
  movementType,
  reason,
  referenceType,
  referenceId,
  metadata
}) => ({
  productId: toPlainId(productId),
  previousStock,
  newStock,
  quantity,
  movementType,
  reason: reason || '',
  referenceType: referenceType || '',
  referenceId: referenceId || '',
  ...(metadata && typeof metadata === 'object' ? metadata : {})
});

const buildLedgerPayload = ({
  productId,
  movementType,
  quantity,
  previousStock,
  newStock,
  reason,
  referenceType,
  referenceId,
  actor,
  source,
  metadata
}) => ({
  productId,
  movementType,
  quantity,
  previousStock,
  newStock,
  reason: reason || '',
  referenceType: referenceType || '',
  referenceId: referenceId || '',
  actorUserId: actor?._id,
  actorEmail: actor?.email || '',
  source: source || '',
  metadata: metadata && typeof metadata === 'object' ? metadata : {}
});

const writeStockAudit = ({ req, productId, previousStock, newStock, quantity, movementType, reason, referenceType, referenceId, metadata, status, session }) => {
  writeAdminAudit({
    req,
    action: getStockAuditAction(movementType),
    entityType: 'InventoryLedger',
    entityId: toPlainId(productId),
    before: { stock: previousStock },
    after: { stock: newStock },
    metadata: buildStockAuditMetadata({
      productId,
      previousStock,
      newStock,
      quantity,
      movementType,
      reason,
      referenceType,
      referenceId,
      metadata
    }),
    status,
    session
  });
};

const createInitialStockMovement = async ({
  product,
  movementType = 'INITIAL',
  reason,
  referenceType,
  referenceId,
  actor,
  source,
  metadata,
  req
}) => {
  const stock = coerceNumber(product?.stock, 0);
  if (stock <= 0) {
    return { changed: false, movement: null, previousStock: 0, newStock: stock, quantity: 0, transactionUsed: false };
  }

  const payload = buildLedgerPayload({
    productId: product._id,
    movementType,
    quantity: stock,
    previousStock: 0,
    newStock: stock,
    reason: reason || 'Initial stock',
    referenceType,
    referenceId,
    actor,
    source,
    metadata
  });

  const movement = await InventoryLedger.create(payload);
  writeStockAudit({
    req,
    productId: product._id,
    previousStock: 0,
    newStock: stock,
    quantity: stock,
    movementType,
    reason: reason || 'Initial stock',
    referenceType,
    referenceId,
    metadata,
    status: 201
  });

  return { changed: true, movement, previousStock: 0, newStock: stock, quantity: stock, transactionUsed: false };
};

const adjustProductStock = async ({
  productId,
  newStock,
  delta,
  movementType,
  reason,
  referenceType,
  referenceId,
  actor,
  source,
  metadata,
  req,
  session
}) => {
  if (!productId) {
    const error = new Error('productId zorunlu');
    error.statusCode = 400;
    throw error;
  }

  const product = session
    ? await Product.findById(productId).session(session)
    : await Product.findById(productId);
  if (!product) {
    const error = new Error('Ürün bulunamadı');
    error.statusCode = 404;
    throw error;
  }

  const previousStock = coerceNumber(product.stock, 0);
  const targetStock = newStock !== undefined ? coerceNumber(newStock, previousStock) : previousStock + coerceNumber(delta, 0);
  const quantity = targetStock - previousStock;

  if (targetStock < 0) {
    const error = new Error('Negatif stok izin verilmiyor');
    error.statusCode = 409;
    throw error;
  }

  if (quantity === 0) {
    return { changed: false, movement: null, previousStock, newStock: targetStock, quantity: 0, product, transactionUsed: false };
  }

  const ledgerPayload = buildLedgerPayload({
    productId: product._id,
    movementType,
    quantity,
    previousStock,
    newStock: targetStock,
    reason,
    referenceType,
    referenceId,
    actor,
    source,
    metadata
  });

  if (session) {
    product.stock = targetStock;
    await product.save({ session });
    const [movement] = await InventoryLedger.create([ledgerPayload], { session });
    writeStockAudit({
      req,
      productId: product._id,
      previousStock,
      newStock: targetStock,
      quantity,
      movementType,
      reason,
      referenceType,
      referenceId,
      metadata,
      status: 200,
      session
    });
    return { changed: true, movement, previousStock, newStock: targetStock, quantity, product, transactionUsed: false };
  }

  if (await supportsMongoTransactions()) {
    const session = await mongoose.startSession();
    let movement = null;
    let updatedProduct = null;
    try {
      await session.withTransaction(async () => {
        const sessionProduct = await Product.findById(productId).session(session);
        if (!sessionProduct) {
          const error = new Error('Ürün bulunamadı');
          error.statusCode = 404;
          throw error;
        }
        sessionProduct.stock = targetStock;
        await sessionProduct.save({ session });
        [movement] = await InventoryLedger.create([ledgerPayload], { session });
        updatedProduct = sessionProduct;
      });
      writeStockAudit({
        req,
        productId: product._id,
        previousStock,
        newStock: targetStock,
        quantity,
        movementType,
        reason,
        referenceType,
        referenceId,
        metadata,
        status: 200
      });
      return { changed: true, movement, previousStock, newStock: targetStock, quantity, product: updatedProduct, transactionUsed: true };
    } finally {
      await session.endSession();
    }
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    { stock: targetStock, updatedAt: new Date() },
    { new: true, runValidators: true }
  );

  try {
    const movement = await InventoryLedger.create(ledgerPayload);
    writeStockAudit({
      req,
      productId: product._id,
      previousStock,
      newStock: targetStock,
      quantity,
      movementType,
      reason,
      referenceType,
      referenceId,
      metadata,
      status: 200
    });
    return { changed: true, movement, previousStock, newStock: targetStock, quantity, product: updatedProduct, transactionUsed: false };
  } catch (error) {
    await Product.findByIdAndUpdate(
      productId,
      { stock: previousStock, updatedAt: new Date() },
      { runValidators: true }
    ).catch(() => { });
    throw error;
  }
};

const buildProductPayload = async (input, existingProduct = null) => {
  const body = input || {};
  const fallbackIsActive = existingProduct ? existingProduct.isActive !== false : true;
  const status = normalizeProductStatus(body.status, fallbackIsActive);
  const name = asTrimmedString(body.name) || asTrimmedString(existingProduct?.name);
  if (!name) {
    const error = new Error('Ürün adı zorunlu');
    error.statusCode = 400;
    throw error;
  }

  const categorySource = body.category !== undefined ? body.category : existingProduct?.category;
  const brandSource = body.brand !== undefined ? body.brand : existingProduct?.brand;
  const category = categorySource ? await ensureCategoryByInput(categorySource, { createIfMissing: true }) : null;
  const brand = brandSource ? await ensureBrandByInput(brandSource, { createIfMissing: true }) : null;
  const images = normalizeProductImages({
    images: body.images,
    image: body.image,
    existingImages: existingProduct?.images,
    existingImage: existingProduct?.image,
    name
  });
  const oemCodes = normalizeOemCodes({
    oemCode: body.oemCode,
    oemCodes: body.oemCodes,
    existingOemCode: existingProduct?.oemCode,
    existingOemCodes: existingProduct?.oemCodes
  });
  const seoKeywords = body.seoKeywords !== undefined
    ? normalizeStringArray(body.seoKeywords)
    : normalizeStringArray(existingProduct?.seoKeywords);
  const compatibleVehicles = normalizeCompatibleVehicles(body.compatibleVehicles, existingProduct?.compatibleVehicles);
  const qualityType = normalizeQualityType(body.qualityType, normalizeQualityType(existingProduct?.qualityType, 'AFTERMARKET'));

  const skuSource = body.sku !== undefined ? body.sku : existingProduct?.sku;
  const slugSource = body.slug !== undefined ? body.slug : existingProduct?.slug;
  const payload = {
    name,
    description: asTrimmedString(body.description) || asTrimmedString(existingProduct?.description) || name,
    shortDescription: asTrimmedString(body.shortDescription) || asTrimmedString(existingProduct?.shortDescription),
    price: body.price !== undefined ? coerceNumber(body.price, 0) : coerceNumber(existingProduct?.price, 0),
    salePrice: body.salePrice !== undefined ? coerceOptionalNumber(body.salePrice) : coerceOptionalNumber(existingProduct?.salePrice),
    sku: await ensureUniqueSku(skuSource, existingProduct?._id || null),
    stockCode: asTrimmedString(body.stockCode) || asTrimmedString(existingProduct?.stockCode),
    supplierCode: asTrimmedString(body.supplierCode) || asTrimmedString(existingProduct?.supplierCode),
    supplierName: asTrimmedString(body.supplierName) || asTrimmedString(existingProduct?.supplierName),
    oemCode: oemCodes[0] || '',
    oemCodes,
    barcode: asTrimmedString(body.barcode) || asTrimmedString(existingProduct?.barcode),
    category: category?._id || undefined,
    brand: brand?._id || undefined,
    images,
    compatibleVehicles,
    qualityType,
    warrantyNote: asTrimmedString(body.warrantyNote) || asTrimmedString(existingProduct?.warrantyNote),
    partType: asTrimmedString(body.partType) || asTrimmedString(existingProduct?.partType),
    stock: body.stock !== undefined ? coerceNumber(body.stock, 0) : coerceNumber(existingProduct?.stock, 0),
    minStock: body.minStock !== undefined ? coerceNumber(body.minStock, 5) : coerceNumber(existingProduct?.minStock, 5),
    slug: await ensureUniqueSlug(slugSource, name, existingProduct?._id || null),
    seoTitle: asTrimmedString(body.seoTitle) || asTrimmedString(existingProduct?.seoTitle),
    seoDescription: asTrimmedString(body.seoDescription) || asTrimmedString(existingProduct?.seoDescription),
    seoKeywords,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : status !== 'inactive',
    isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : Boolean(existingProduct?.isFeatured),
    rating: body.rating !== undefined ? coerceNumber(body.rating, 0) : coerceNumber(existingProduct?.rating, 0),
    reviewCount: body.reviewCount !== undefined ? coerceNumber(body.reviewCount, 0) : coerceNumber(existingProduct?.reviewCount, 0),
    soldCount: body.soldCount !== undefined ? coerceNumber(body.soldCount, 0) : coerceNumber(existingProduct?.soldCount, 0),
    viewCount: body.viewCount !== undefined ? coerceNumber(body.viewCount, 0) : coerceNumber(existingProduct?.viewCount, 0),
    tags: Array.isArray(body.tags) ? body.tags : (existingProduct?.tags || []),
    specifications: Array.isArray(body.specifications) ? body.specifications : (existingProduct?.specifications || []),
    variants: Array.isArray(body.variants) ? body.variants : (existingProduct?.variants || []),
    marketplace: body.marketplace && typeof body.marketplace === 'object' ? body.marketplace : (existingProduct?.marketplace || {}),
    updatedAt: new Date()
  };

  if (!existingProduct?.createdAt) {
    payload.createdAt = new Date();
  }

  return payload;
};

const requireAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    // #region debug-point B:require-auth-entry
    reportDebug('B', 'requireAuth entry', { path: req.originalUrl, hasToken: !!token, dbReady: isDbReady() });
    // #endregion
    if (!token) {
      return res.status(401).json({ message: 'Erişim reddedildi. Token bulunamadı.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    if (isDemoMode()) {
      const demoUser = findDemoAuthUserById(decoded.id);
      reportDebug('B', 'requireAuth demo lookup', { path: req.originalUrl, userId: decoded.id, found: !!demoUser, role: demoUser?.role || null });
      if (demoUser) {
        req.user = demoUser;
        return next();
      }
    }
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }
    const user = await User.findById(decoded.id).select('-password');
    // #region debug-point B:require-auth-user
    reportDebug('B', 'requireAuth user lookup', { path: req.originalUrl, userId: decoded.id, found: !!user, role: user?.role || null, isActive: user?.isActive ?? null });
    // #endregion
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz token.' });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: 'Hesap devre dışı.' });
    }
    req.user = user;
    next();
  } catch (error) {
    // #region debug-point B:require-auth-error
    reportDebug('B', 'requireAuth error', { path: req.originalUrl, message: error?.message || String(error) });
    // #endregion
    res.status(401).json({ message: 'Geçersiz token.' });
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    // #region debug-point C:require-admin-entry
    reportDebug('C', 'requireAdmin entry', { path: req.originalUrl, hasToken: !!token, dbReady: isDbReady() });
    // #endregion
    if (!token) {
      return res.status(401).json({ message: 'Erişim reddedildi. Token bulunamadı.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    if (isDemoMode()) {
      const demoUser = findDemoAuthUserById(decoded.id);
      reportDebug('C', 'requireAdmin demo lookup', { path: req.originalUrl, userId: decoded.id, found: !!demoUser, role: demoUser?.role || null });
      if (!demoUser) {
        return res.status(401).json({ message: 'Geçersiz token.' });
      }
      if (!demoUser.isActive) {
        return res.status(401).json({ message: 'Hesap devre dışı.' });
      }
      if (demoUser.role !== 'admin') {
        return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
      }
      req.user = demoUser;
      return next();
    }
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }
    const user = await User.findById(decoded.id).select('-password');
    // #region debug-point C:require-admin-user
    reportDebug('C', 'requireAdmin user lookup', { path: req.originalUrl, userId: decoded.id, found: !!user, role: user?.role || null, isActive: user?.isActive ?? null });
    // #endregion
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz token.' });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: 'Hesap devre dışı.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }
    req.user = user;
    next();
  } catch (error) {
    // #region debug-point C:require-admin-error
    reportDebug('C', 'requireAdmin error', { path: req.originalUrl, message: error?.message || String(error) });
    // #endregion
    res.status(401).json({ message: 'Geçersiz token.' });
  }
};

const inMemoryAdminState = new Map();

const cloneStateData = (value) => {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
};

const shouldUseInMemoryAdminState = () => isDemoMode() || !isDbReady();

const getOrCreateState = async (key, defaultData) => {
  if (shouldUseInMemoryAdminState()) {
    if (!inMemoryAdminState.has(key)) {
      inMemoryAdminState.set(key, cloneStateData(defaultData));
    }
    return cloneStateData(inMemoryAdminState.get(key));
  }

  try {
    const doc = await AdminState.findOne({ key }).maxTimeMS(1500);
    if (doc) return doc.data;
    const created = await AdminState.create({ key, data: defaultData, updatedAt: new Date() });
    return created.data;
  } catch (error) {
    reportDebug('F', 'admin state fallback to memory', { key, mode: 'getOrCreateState', message: error?.message || String(error) });
    if (!inMemoryAdminState.has(key)) {
      inMemoryAdminState.set(key, cloneStateData(defaultData));
    }
    return cloneStateData(inMemoryAdminState.get(key));
  }
};

const upsertState = async (key, data) => {
  if (shouldUseInMemoryAdminState()) {
    inMemoryAdminState.set(key, cloneStateData(data));
    return cloneStateData(inMemoryAdminState.get(key));
  }

  try {
    const doc = await AdminState.findOneAndUpdate(
      { key },
      { $set: { data, updatedAt: new Date() } },
      { new: true, upsert: true, maxTimeMS: 1500 }
    );
    return doc.data;
  } catch (error) {
    reportDebug('F', 'admin state write fallback to memory', { key, mode: 'upsertState', message: error?.message || String(error) });
    inMemoryAdminState.set(key, cloneStateData(data));
    return cloneStateData(inMemoryAdminState.get(key));
  }
};

const getPaymentMethodsState = async () => getOrCreateState('paymentMethods', mockPaymentMethods);

const sanitizePaymentMethodsForClient = (methods, includeSecrets = false) => (
  Array.isArray(methods) ? methods.map((method) => {
    const base = {
      _id: method?._id || '',
      id: method?.id || '',
      name: method?.name || '',
      code: method?.code || '',
      isActive: Boolean(method?.isActive),
      description: method?.description || '',
      features: Array.isArray(method?.features) ? method.features : []
    };
    if (!includeSecrets) return base;
    return {
      ...base,
      config: {
        apiKey: method?.config?.apiKey || '',
        secretKey: method?.config?.secretKey || '',
        webhookUrl: method?.config?.webhookUrl || ''
      }
    };
  }) : []
);

const getAllowedPaymentMethodCodes = async () => {
  const methods = await getPaymentMethodsState();
  const codes = new Set(
    sanitizePaymentMethodsForClient(methods)
      .filter((method) => method.isActive)
      .map((method) => String(method.code || '').trim())
      .filter(Boolean)
  );
  codes.add('manual');
  return codes;
};

const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/$/, '');
const allowedOriginsFromEnv = ['SITE_URL', 'CLIENT_URL']
  .map((key) => normalizeOrigin(process.env[key]))
  .filter(Boolean);

const isAllowedDevOrigin = (origin) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalizeOrigin(origin));

const corsOriginValidator = (origin, callback) => {
  if (!origin) return callback(null, true);
  const normalized = normalizeOrigin(origin);
  if (allowedOriginsFromEnv.includes(normalized)) return callback(null, true);
  if (isDevelopmentEnv && isAllowedDevOrigin(normalized)) return callback(null, true);
  return callback(new Error('Not allowed by CORS'), false);
};

const io = new Server(server, {
  cors: {
    origin: corsOriginValidator,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
  socket.on('join_support', () => { });
  socket.on('support_message', () => { });
  socket.on('whatsapp_order', () => { });
  socket.on('watch_product', () => { });
  socket.on('unwatch_product', () => { });
  socket.on('page_exit_intent', () => { });
  socket.on('cart_abandoned', () => { });
  socket.on('subscribe_notifications', () => { });
});

// Güvenlik ve Middleware
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: corsOriginValidator, credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// React build klasöründen statik dosyaları sun (JS, CSS, images, vs.)
const buildPath = path.join(__dirname, 'client', 'build');
if (fs.existsSync(buildPath)) {
  app.use('/static', (req, res, next) => {
    const relativeAssetPath = String(req.path || '')
      .replace(/^\/+/, '')
      .split('/')
      .filter(Boolean);
    const assetPath = path.join(buildPath, 'static', ...relativeAssetPath);

    if (!assetPath.startsWith(path.join(buildPath, 'static')) || !fs.existsSync(assetPath)) {
      return res.status(404).json({ message: 'Static asset bulunamadi' });
    }

    const assetName = path.basename(assetPath);
    if (/^main\.[a-f0-9]+\.js$/i.test(assetName)) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=0');
    }

    return res.sendFile(assetPath);
  });
  app.use(express.static(buildPath, { index: false }));
  console.log('✅ React build sunuluyor: ' + buildPath);
}

function isAssetRequest(requestPath = '') {
  const cleanPath = String(requestPath || '').split('?')[0];
  return cleanPath.startsWith('/static/') || path.extname(cleanPath) !== '';
}

const applySpaDocumentHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (isDevelopmentEnv) {
    res.setHeader('Clear-Site-Data', '"cache"');
  }
};

function getInlineReactHtml() {
  const indexPath = path.join(buildPath, 'index.html');

  if (!fs.existsSync(indexPath)) {
    return null;
  }

  const readAssetText = (assetUrl) => {
    const relativePath = String(assetUrl || '').replace(/^\/+/, '').split('?')[0];
    if (!relativePath) return null;
    const assetPath = path.join(__dirname, 'client', 'build', ...relativePath.split('/'));
    if (!fs.existsSync(assetPath)) {
      return null;
    }
    return fs.readFileSync(assetPath, 'utf8');
  };
  const toDataUrl = (mimeType, content) => `data:${mimeType};base64,${Buffer.from(String(content || ''), 'utf8').toString('base64')}`;

  let html = fs.readFileSync(indexPath, 'utf8');
  const cssMatch = html.match(/<link[^>]+href="([^"]*\/static\/css\/main\.[^"]+\.css)"[^>]*rel="stylesheet"[^>]*>/i);
  const jsMatch = html.match(/<script[^>]+src="([^"]*\/static\/js\/main\.[^"]+\.js)"[^>]*><\/script>/i);

  if (cssMatch) {
    const cssContent = readAssetText(cssMatch[1]);
    if (cssContent) {
      html = html.replace(cssMatch[0], `<link data-inline-main-css="true" rel="stylesheet" href="${toDataUrl('text/css', cssContent)}">`);
    }
  }

  if (jsMatch) {
    const jsContent = readAssetText(jsMatch[1]);
    if (jsContent) {
      html = html.replace(jsMatch[0], `<script defer data-inline-main-js="true" src="${toDataUrl('text/javascript', jsContent)}"></script>`);
    }
  }

  return html;
}

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 1000 // IP başına limit
});
app.use(limiter);

// In-memory mock data (MongoDB olmadan test için)
// Görseller: Unsplash w=3840 (4K UHD) — en yüksek kalite ticari format
let mockProducts = [
  {
    _id: 'ap01',
    name: 'Bosch Ön Fren Balatası Seti',
    sku: 'BOS-FREN-001',
    oemCode: 'OEM-6Q0698151',
    price: 2199, salePrice: 1749,
    images: ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Fren Sistemleri' }, brand: { name: 'Bosch' },
    stock: 38, rating: 4.8, reviewCount: 286, sold: 912,
    description: 'Volkswagen Golf, Jetta ve Skoda Octavia uyumlu sessiz performansli on fren balatasi seti.',
    compatibleVehicles: [{ make: 'Volkswagen', model: 'Golf', yearStart: 2013, yearEnd: 2020 }],
    isActive: true, isFeatured: true, isNew: true, createdAt: new Date()
  },
  {
    _id: 'ap02',
    name: 'Mann Hava Filtresi',
    sku: 'MAN-HAVA-014',
    oemCode: 'OEM-1K0129620D',
    price: 699, salePrice: 549,
    images: ['https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Filtreler' }, brand: { name: 'Mann Filter' },
    stock: 72, rating: 4.7, reviewCount: 341, sold: 1440,
    description: 'Yuksek hava akis performansi saglayan uzun omurlu motor hava filtresi.',
    compatibleVehicles: [{ make: 'Audi', model: 'A3', yearStart: 2012, yearEnd: 2019 }],
    isActive: true, isFeatured: true, createdAt: new Date(Date.now() - 3 * 86400000)
  },
  {
    _id: 'ap03',
    name: 'Castrol EDGE 5W-30 Motor Yağı 4L',
    sku: 'CAS-YAG-5304',
    oemCode: 'OEM-LONGLIFE-III',
    price: 1899, salePrice: 1599,
    images: ['https://images.unsplash.com/photo-1607861716497-e65ab29fc7ac?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Motor Yağları' }, brand: { name: 'Castrol' },
    stock: 55, rating: 4.9, reviewCount: 512, sold: 1893,
    description: 'Tam sentetik 5W-30 motor yagi. Dizel ve benzinli araclar icin yuksek sicaklik korumasi sunar.',
    isActive: true, isFeatured: true, isHot: true, createdAt: new Date()
  },
  {
    _id: 'ap04',
    name: 'Valeo Silecek Takımı 650/400',
    sku: 'VAL-SIL-650400',
    oemCode: 'OEM-WIPER-650',
    price: 849, salePrice: 649,
    images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Silecek ve Cam' }, brand: { name: 'Valeo' },
    stock: 44, rating: 4.6, reviewCount: 198, sold: 805,
    description: 'Sessiz calisan, yuksek gorus saglayan grafit kaplamali silecek takimi.',
    isActive: true, isFeatured: true, createdAt: new Date(Date.now() - 8 * 86400000)
  },
  {
    _id: 'ap05',
    name: 'Philips H7 X-treme Vision Far Ampul',
    sku: 'PHI-H7-130',
    oemCode: 'OEM-H7-55W',
    price: 1199, salePrice: 949,
    images: ['https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Aydınlatma' }, brand: { name: 'Philips' },
    stock: 63, rating: 4.8, reviewCount: 267, sold: 1305,
    description: 'Standart halojene gore daha parlak ve daha guvenli gece gorusu sunan H7 far ampulu.',
    isActive: true, isFeatured: true, isNew: true, createdAt: new Date()
  },
  {
    _id: 'ap06',
    name: 'Monroe Ön Amortisör Takımı',
    sku: 'MON-AMOR-201',
    oemCode: 'OEM-AMR-2X',
    price: 5299, salePrice: 4499,
    images: ['https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Süspansiyon' }, brand: { name: 'Monroe' },
    stock: 14, rating: 4.7, reviewCount: 121, sold: 248,
    description: 'Konforlu surus ve yol tutus icin gazli on amortisor takimi.',
    isActive: true, isFeatured: true, createdAt: new Date(Date.now() - 5 * 86400000)
  },
  {
    _id: 'ap07',
    name: 'NGK Buji 4lü Set',
    sku: 'NGK-BUJI-4S',
    oemCode: 'OEM-BKR6EIX',
    price: 1399, salePrice: 1149,
    images: ['https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Ateşleme' }, brand: { name: 'NGK' },
    stock: 47, rating: 4.8, reviewCount: 230, sold: 777,
    description: 'Atesleme verimini artiran, yakit tuketimini dengeleyen iridyum buji seti.',
    isActive: true, createdAt: new Date(Date.now() - 11 * 86400000)
  },
  {
    _id: 'ap08',
    name: 'SKF Ön Teker Rulmanı',
    sku: 'SKF-RUL-118',
    oemCode: 'OEM-6R0498621',
    price: 1849, salePrice: 1529,
    images: ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Yürüyen Aksam' }, brand: { name: 'SKF' },
    stock: 26, rating: 4.6, reviewCount: 88, sold: 302,
    description: 'Dusuk ses ve uzun omur icin yuksek hassasiyetli rulman seti.',
    isActive: true, createdAt: new Date(Date.now() - 15 * 86400000)
  },
  {
    _id: 'ap09',
    name: 'Hella Sol Stop Lambası',
    sku: 'HEL-STOP-L',
    oemCode: 'OEM-STOP-SOL',
    price: 2499, salePrice: 2149,
    images: ['https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Kaporta ve Aydınlatma' }, brand: { name: 'Hella' },
    stock: 19, rating: 4.5, reviewCount: 74, sold: 189,
    description: 'Arac orijinal soket yapisina uygun stop lambasi. Kolay montaj.',
    isActive: true, createdAt: new Date(Date.now() - 18 * 86400000)
  },
  {
    _id: 'ap10',
    name: 'Behr Termostat',
    sku: 'BEH-TERM-87',
    oemCode: 'OEM-TERM-87C',
    price: 999, salePrice: 829,
    images: ['https://images.unsplash.com/photo-1613214150384-8f1f8a8f3e2b?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Soğutma Sistemi' }, brand: { name: 'Behr' },
    stock: 31, rating: 4.7, reviewCount: 96, sold: 338,
    description: 'Motor sicakligini sabit tutan yuksek dayanimli termostat.',
    isActive: true, createdAt: new Date(Date.now() - 20 * 86400000)
  },
  {
    _id: 'ap11',
    name: 'Continental Triger Seti',
    sku: 'CON-TRG-SET',
    oemCode: 'OEM-TRGR-KIT',
    price: 6899, salePrice: 5999,
    images: ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Motor Mekanik' }, brand: { name: 'Continental' },
    stock: 9, rating: 4.9, reviewCount: 68, sold: 144,
    description: 'Kayis, gergi ve rulmanlari iceren tam triger seti. Motor guvenligi icin ideal.',
    isActive: true, isFeatured: true, isNew: true, createdAt: new Date()
  },
  {
    _id: 'ap12',
    name: 'Varta 72Ah AGM Akü',
    sku: 'VAR-AKU-72',
    oemCode: 'OEM-72AGM',
    price: 4899, salePrice: 4299,
    images: ['https://images.unsplash.com/photo-1486006920555-c77dcf18193c?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Elektrik' }, brand: { name: 'Varta' },
    stock: 16, rating: 4.8, reviewCount: 144, sold: 290,
    description: 'Start-stop destekli araclar icin uzun omurlu AGM aku.',
    isActive: true, isFeatured: true, createdAt: new Date(Date.now() - 6 * 86400000)
  },
  {
    _id: 'ap13',
    name: 'Delphi ABS Sensörü',
    sku: 'DEL-ABS-203',
    oemCode: 'OEM-ABS-RR',
    price: 1349, salePrice: 1089,
    images: ['https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Sensörler' }, brand: { name: 'Delphi' },
    stock: 24, rating: 4.6, reviewCount: 57, sold: 201,
    description: 'Arka teker hiz okuma dogrulugu yuksek ABS sensoru.',
    isActive: true, createdAt: new Date(Date.now() - 17 * 86400000)
  },
  {
    _id: 'ap14',
    name: 'Valeo Debriyaj Seti',
    sku: 'VAL-DBR-SET',
    oemCode: 'OEM-CLT-KIT',
    price: 7399, salePrice: 6599,
    images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Şanzıman ve Debriyaj' }, brand: { name: 'Valeo' },
    stock: 11, rating: 4.9, reviewCount: 73, sold: 162,
    description: 'Baski, balata ve rulman dahil tam debriyaj seti.',
    isActive: true, isFeatured: true, createdAt: new Date(Date.now() - 2 * 86400000)
  },
  {
    _id: 'ap15',
    name: 'Liqui Moly Dizel Enjektör Temizleyici',
    sku: 'LQM-ENJ-TMZ',
    oemCode: 'OEM-ADDITIVE-D',
    price: 549, salePrice: 449,
    images: ['https://images.unsplash.com/photo-1600661653561-629509216228?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Katkılar ve Bakım' }, brand: { name: 'Liqui Moly' },
    stock: 66, rating: 4.7, reviewCount: 189, sold: 920,
    description: 'Enjektor sisteminde kurum birikimini azaltan profesyonel dizel katki.',
    isActive: true, isHot: true, createdAt: new Date(Date.now() - 7 * 86400000)
  },
  {
    _id: 'ap16',
    name: 'Orijinal Tip Karter Muhafaza',
    sku: 'KRT-MHF-308',
    oemCode: 'OEM-UNDER-TRAY',
    price: 1599, salePrice: 1299,
    images: ['https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1920&h=1280&fit=crop&auto=format&q=90'],
    category: { name: 'Kaporta ve Koruma' }, brand: { name: 'Opar' },
    stock: 22, rating: 4.5, reviewCount: 61, sold: 208,
    description: 'Alt takim ve motor blogunu yol darbelerine karsi koruyan karter muhafaza.',
    isActive: true, createdAt: new Date(Date.now() - 24 * 86400000)
  }
];

let mockOrders = [];
let mockUsers = [
  {
    _id: 'admin1',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@test.com',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-01-01T00:00:00.000Z')
  },
  {
    _id: 'user1',
    firstName: 'Ali',
    lastName: 'Veli',
    email: 'ali@test.com',
    role: 'customer',
    isActive: true,
    createdAt: new Date('2025-01-15T00:00:00.000Z')
  },
  {
    _id: 'user2',
    firstName: 'Ayşe',
    lastName: 'Yılmaz',
    email: 'ayse@test.com',
    role: 'customer',
    isActive: true,
    createdAt: new Date('2025-02-20T00:00:00.000Z')
  },
  {
    _id: 'user3',
    firstName: 'Mehmet',
    lastName: 'Kaya',
    email: 'mehmet@test.com',
    role: 'dealer',
    isActive: true,
    createdAt: new Date('2024-11-05T00:00:00.000Z')
  },
  {
    _id: 'user4',
    firstName: 'Fatma',
    lastName: 'Demir',
    email: 'fatma@test.com',
    role: 'customer',
    isActive: false,
    createdAt: new Date('2025-03-10T00:00:00.000Z')
  },
  {
    _id: 'user5',
    firstName: 'Hasan',
    lastName: 'Toprak',
    email: 'hasan@test.com',
    role: 'customer',
    isActive: true,
    createdAt: new Date('2025-04-22T00:00:00.000Z')
  }
];

if (!Array.isArray(mockOrders) || mockOrders.length === 0) {
  mockOrders = [
    {
      _id: 'order_seed_1',
      orderNumber: 'ORD-001',
      userId: 'user1',
      customerName: 'Ali Veli',
      email: 'ali@test.com',
      items: [{ name: 'Siyah Kokteyl Elbise', quantity: 1, price: 1599 }],
      total: 1599,
      shippingAddress: 'Kadıköy/İstanbul',
      paymentMethod: 'credit_card',
      status: 'processing',
      paymentStatus: 'paid',
      cargoNo: '',
      createdAt: new Date('2025-06-05T10:20:00.000Z')
    },
    {
      _id: 'order_seed_2',
      orderNumber: 'ORD-002',
      userId: 'user2',
      customerName: 'Ayşe Yılmaz',
      email: 'ayse@test.com',
      items: [{ name: 'Bosch Ön Fren Balatası Seti', quantity: 1, price: 1749 }],
      total: 3999,
      shippingAddress: 'Beşiktaş/İstanbul',
      paymentMethod: 'bank_transfer',
      status: 'shipped',
      paymentStatus: 'paid',
      cargoNo: 'YT123456',
      createdAt: new Date('2025-06-04T12:05:00.000Z')
    },
    {
      _id: 'order_seed_3',
      orderNumber: 'ORD-003',
      userId: 'user3',
      customerName: 'Mehmet Kaya',
      email: 'mehmet@test.com',
      items: [{ name: 'Castrol EDGE 5W-30 Motor Yağı 4L', quantity: 1, price: 1599 }],
      total: 1599,
      shippingAddress: 'Ankara',
      paymentMethod: 'credit_card',
      status: 'delivered',
      paymentStatus: 'paid',
      cargoNo: 'AR789012',
      createdAt: new Date('2025-06-02T09:40:00.000Z')
    },
    {
      _id: 'order_seed_4',
      orderNumber: 'ORD-004',
      userId: 'user4',
      customerName: 'Fatma Demir',
      email: 'fatma@test.com',
      items: [{ name: 'Valeo Debriyaj Seti', quantity: 1, price: 6599 }],
      total: 6599,
      shippingAddress: 'İzmir',
      paymentMethod: 'credit_card',
      status: 'pending',
      paymentStatus: 'pending',
      cargoNo: '',
      createdAt: new Date('2025-06-06T15:10:00.000Z')
    }
  ];
}

let mockReviews = [
  {
    _id: 'review_1',
    productId: 'auto_1',
    userId: 'demo-user',
    user: { firstName: 'Murat', lastName: 'K.' },
    rating: 5,
    comment: 'Golf aracimla sorunsuz uyum sagladi. Balata sesi yapmadi.',
    createdAt: new Date('2026-05-11T10:30:00.000Z')
  },
  {
    _id: 'review_2',
    productId: 'auto_3',
    userId: 'demo-user',
    user: { firstName: 'Selim', lastName: 'A.' },
    rating: 5,
    comment: 'Servis bakimi icin ideal. OEM spesifikasyonla uyumlu geldi.',
    createdAt: new Date('2026-05-22T14:15:00.000Z')
  },
  {
    _id: 'review_3',
    productId: 'auto_6',
    userId: 'demo-admin',
    user: { firstName: 'Elif', lastName: 'T.' },
    rating: 4,
    comment: 'Start-stop araclarda guzel performans verdi, paketleme saglamdi.',
    createdAt: new Date('2026-06-03T09:20:00.000Z')
  }
];

const recalculateMockProductReviewStats = (productId) => {
  const product = mockProducts.find((item) => toPlainId(item?._id) === toPlainId(productId));
  if (!product) return null;
  const reviews = mockReviews.filter((item) => toPlainId(item?.productId) === toPlainId(productId));
  const reviewCount = reviews.length;
  const rating = reviewCount
    ? reviews.reduce((sum, item) => sum + coerceNumber(item?.rating, 0), 0) / reviewCount
    : 0;
  product.reviewCount = reviewCount;
  product.rating = Number(rating.toFixed(1));
  product.updatedAt = new Date();
  return product;
};

mockProducts.forEach((product) => {
  recalculateMockProductReviewStats(product._id);
});

let mockShippingProviders = [
  { _id: '1', name: 'Yurtici Kargo', code: 'yurtici', isActive: true, rates: { base: 89.99 } },
  { _id: '2', name: 'MNG Kargo', code: 'mng', isActive: true, rates: { base: 84.99 } },
  { _id: '3', name: 'Kolay Gelsin', code: 'kolaygelsin', isActive: true, rates: { base: 94.99 } }
];

let mockShippingRates = { freeShippingThreshold: 2500, baseRate: 89.99, expressRate: 149.99 };

let mockCategories = Array.from(new Set(mockProducts.map(p => p?.category?.name).filter(Boolean))).map((name, i) => ({
  _id: `cat_${i + 1}`,
  name,
  isActive: true,
  createdAt: new Date()
}));

let mockBrands = Array.from(new Set(mockProducts.map(p => p?.brand?.name).filter(Boolean))).map((name, i) => ({
  _id: `brand_${i + 1}`,
  name,
  isActive: true,
  createdAt: new Date()
}));

let mockCampaigns = [
  { _id: 'camp_1', name: 'Periyodik Bakım Paketi', code: 'BAKIM15', discount: '%15', type: 'percentage', active: true, uses: 124, maxUses: 500, validUntil: '2026-12-31' },
  { _id: 'camp_2', name: 'İlk Sipariş Fren Kampanyası', code: 'FREN500', discount: '500 TL', type: 'amount', active: true, uses: 89, maxUses: 1000, validUntil: '2026-12-31' },
  { _id: 'camp_3', name: 'Ağır Parçada Kargo Bizden', code: 'KARGO2500', discount: 'Kargo', type: 'shipping', active: true, uses: 45, maxUses: 200, validUntil: '2026-09-30' },
  { _id: 'camp_4', name: 'OEM Kod Haftası', code: 'OEM20', discount: '%20', type: 'percentage', active: true, uses: 200, maxUses: 800, validUntil: '2026-07-15' },
  { _id: 'camp_5', name: 'Filo Müşteri İndirimi', code: 'FILO12', discount: '%12', type: 'percentage', active: false, uses: 0, maxUses: 300, validUntil: '2026-12-31' }
];

let mockBanners = [
  { _id: 'ban_1', title: 'OEM Kod ile Anında Parça Bul', subtitle: 'Fren, filtre, sensor ve bakım ürünlerinde hızlı arama', cta: 'Parça Bul', link: '/products', gradient: 'linear-gradient(135deg, #0f172a, #1d4ed8)', active: true, order: 1 },
  { _id: 'ban_2', title: 'Ağır Bakıma Hazır Kampanya', subtitle: 'Triger, debriyaj ve yağ bakım setlerinde özel fiyatlar', cta: 'Bakım Ürünleri', link: '/products?category=Motor Yağları', gradient: 'linear-gradient(135deg, #991b1b, #f97316)', active: true, order: 2 },
  { _id: 'ban_3', title: 'Filo ve Servislere Özel', subtitle: 'Toplu alımlarda bayi fiyatı ve hızlı stok senkronizasyonu', cta: 'Teklif Al', link: '/campaigns', gradient: 'linear-gradient(135deg, #14532d, #16a34a)', active: true, order: 3 },
  { _id: 'ban_4', title: 'Far ve Aydınlatma Çözümleri', subtitle: 'Gece sürüş güvenliği için premium aydınlatma ürünleri', cta: 'İncele', link: '/products?category=Aydınlatma', gradient: 'linear-gradient(135deg, #7c2d12, #f59e0b)', active: true, order: 4 }
];

const defaultFooterSections = [
  {
    key: 'kurumsal',
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Kariyer', href: '/careers' },
      { label: 'Kampanyalar', href: '/campaigns' },
      { label: 'Mağazalarımız', href: '/stores' }
    ]
  },
  {
    key: 'destek',
    title: 'Müşteri Hizmetleri',
    links: [
      { label: 'Yardım Merkezi', href: '/help-center' },
      { label: 'Sıkça Sorulan Sorular', href: '/faq' },
      { label: 'Sipariş Takibi', href: '/order-tracking' },
      { label: 'İade & Değişim', href: '/returns' },
      { label: 'Kullanım Kılavuzları', href: '/guides' }
    ]
  }
];

const defaultFooterSocials = [
  { key: 'facebook', label: 'Facebook', href: 'https://facebook.com', enabled: true },
  { key: 'instagram', label: 'Instagram', href: 'https://instagram.com', enabled: true },
  { key: 'twitter', label: 'Twitter', href: 'https://x.com', enabled: true },
  { key: 'youtube', label: 'YouTube', href: 'https://youtube.com', enabled: true }
];

const defaultFooterSettings = {
  aboutTitle: '2T LUKA',
  aboutText: 'Modern yaşamın ihtiyaçlarına uygun, kaliteli ve şık ürünleri en uygun fiyatlarla sunuyoruz. Müşteri memnuniyeti odaklı hizmet anlayışımızla Türkiye\'nin dört bir yanına ulaşıyoruz.',
  officeLabel: 'Merkez Ofis',
  addressLine1: 'Atatürk Mah. Teknoloji Cad. No:1',
  addressLine2: 'Ümraniye / İstanbul',
  phone: '0850 000 00 00',
  email: 'destek@2tluka.com',
  sections: defaultFooterSections,
  socials: defaultFooterSocials,
  copyrightText: '© 2026 2T LUKA E-Ticaret A.Ş. Tüm hakları saklıdır.'
};

const defaultManagedPages = {
  about: {
    slug: 'about',
    title: 'Hakkımızda',
    subtitle: '2T LUKA; güvenilir tedarik, net iletişim ve servis odaklı deneyimle büyüyen modern bir e-ticaret markasıdır.',
    introTitle: 'Marka Hikayemiz',
    introText: 'Müşteri memnuniyetini, operasyon hızını ve sürdürülebilir kaliteyi merkeze alan bir yapı kuruyoruz. Hem bireysel kullanıcılar hem de kurumsal müşteriler için güven veren bir alışveriş deneyimi tasarlıyoruz.',
    sections: [
      { title: 'Misyonumuz', body: 'Doğru ürünü, doğru müşteriye, doğru zamanda ulaştırmak ve satış sonrasında da erişilebilir destek sunmak.' },
      { title: 'Vizyonumuz', body: 'Türkiye genelinde güvenilir dijital mağaza deneyimiyle öne çıkan, içerik ve hizmet kalitesiyle tavsiye edilen bir marka olmak.' }
    ],
    ctaTitle: 'Bizimle büyüyün',
    ctaText: 'İş birlikleri, tedarik veya kurumsal teklif talepleriniz için ekibimizle iletişime geçebilirsiniz.',
    ctaLabel: 'İletişime Geç',
    ctaHref: '/contact'
  },
  careers: {
    slug: 'careers',
    title: 'Kariyer',
    subtitle: 'Yüksek sorumluluk alan, çözüm odaklı ve müşteri deneyimini önemseyen ekip arkadaşları arıyoruz.',
    introTitle: 'Neden 2T LUKA?',
    introText: 'Hızlı karar alan, gelişime açık ve birlikte üretmeyi seven bir ekibiz. Operasyon, tasarım, pazarlama ve müşteri deneyimi tarafında büyüyen bir yapıya katılabilirsiniz.',
    sections: [
      { title: 'Çalışma Kültürü', body: 'Açık iletişim, sahiplenme ve veriye dayalı karar alma kültürüyle ilerliyoruz.' },
      { title: 'Gelişim Fırsatları', body: 'Rolünüze göre mentorluk, süreç geliştirme sorumluluğu ve çapraz ekip çalışma imkanı sunuyoruz.' }
    ],
    ctaTitle: 'Başvurunu paylaş',
    ctaText: 'CV ve kısa ön yazını destek ekibimize ilet, uygun pozisyon oluştuğunda seninle iletişime geçelim.',
    ctaLabel: 'Kariyer İçin Yaz',
    ctaHref: 'mailto:ik@2tluka.com'
  },
  stores: {
    slug: 'stores',
    title: 'Mağazalarımız',
    subtitle: 'Merkez ofisimiz ve operasyon noktalarımız üzerinden müşterilerimize hızlı hizmet veriyoruz.',
    introTitle: 'Ziyaret ve Teslim Noktaları',
    introText: 'Operasyon noktalarımızda önceden randevu oluşturarak kurumsal görüşme, teslimat ve destek süreçlerini planlayabilirsiniz.',
    sections: [
      { title: 'İstanbul Merkez', body: 'Atatürk Mah. Teknoloji Cad. No:1\nÜmraniye / İstanbul\nHafta içi 09:00 - 18:30' },
      { title: 'Ankara Operasyon', body: 'Ostim OSB 1208. Sok. No:14\nYenimahalle / Ankara\nHafta içi 09:00 - 18:00' }
    ],
    ctaTitle: 'Ziyaret planla',
    ctaText: 'Mağaza ziyareti, ürün teslimi veya kurumsal görüşme için önce bizimle iletişime geçebilirsin.',
    ctaLabel: 'Randevu Talep Et',
    ctaHref: '/contact'
  },
  'help-center': {
    slug: 'help-center',
    title: 'Yardım Merkezi',
    subtitle: 'Sipariş, teslimat, ödeme ve üyelik süreçlerine dair temel yardımı tek sayfada topladık.',
    introTitle: 'Sana nasıl yardımcı olabiliriz?',
    introText: 'En sık ihtiyaç duyulan başlıkları bu merkezden yönetebilir, müşterilerin yönleneceği temel destek bilgisini güncel tutabilirsin.',
    sections: [
      { title: 'Sipariş Desteği', body: 'Sipariş takibi, ödeme onayı, teslimat planı ve fatura süreçleri için destek ekibimiz yönlendirme yapar.' },
      { title: 'Hesap ve Üyelik', body: 'Şifre yenileme, adres güncelleme, üyelik erişimi ve bildirim tercihleri için hesap ayarlarını kullanabilirsin.' }
    ],
    ctaTitle: 'Canlı destek gerekirse',
    ctaText: 'Çözüm bulamadığın durumlarda destek ekibimize e-posta gönder veya iletişim formunu kullan.',
    ctaLabel: 'Destek Formuna Git',
    ctaHref: '/contact'
  },
  returns: {
    slug: 'returns',
    title: 'İade & Değişim',
    subtitle: 'Ürün iadesi, değişim ve süreç koşullarını açık ve şeffaf şekilde yönetebilmen için bu alanı kullanabilirsin.',
    introTitle: 'İade Politikamız',
    introText: 'Kullanılmamış, tekrar satılabilir durumda ve orijinal ambalajı bozulmamış ürünlerde iade veya değişim süreci başlatılabilir.',
    sections: [
      { title: 'İade Süresi', body: 'Sipariş tesliminden itibaren 14 gün içinde başvuru oluşturulabilir. Kurumsal işlemlerde farklı süreçler ayrıca belirtilebilir.' },
      { title: 'İnceleme ve Onay', body: 'Ürün depoya ulaştıktan sonra kalite kontrol ekibi inceleme yapar ve uygun durumlarda iade veya değişim onayı verir.' }
    ],
    ctaTitle: 'Talep oluştur',
    ctaText: 'İade veya değişim talebi için sipariş numaran ve kısa açıklaman ile destek ekibine yazabilirsin.',
    ctaLabel: 'Destek Ekibine Yaz',
    ctaHref: '/contact'
  }
};

const normalizeManagedPage = (page = {}, fallback = {}) => {
  const normalizedSections = (Array.isArray(page?.sections) ? page.sections : fallback.sections || [])
    .map((section) => ({
      title: String(section?.title || '').trim(),
      body: String(section?.body || '').trim()
    }))
    .filter((section) => section.title || section.body)
    .slice(0, 8);

  return {
    slug: String(page?.slug || fallback.slug || '').trim(),
    title: String(page?.title || fallback.title || '').trim(),
    subtitle: String(page?.subtitle || fallback.subtitle || '').trim(),
    introTitle: String(page?.introTitle || fallback.introTitle || '').trim(),
    introText: String(page?.introText || fallback.introText || '').trim(),
    sections: normalizedSections.length ? normalizedSections : cloneStateData(fallback.sections || []),
    ctaTitle: String(page?.ctaTitle || fallback.ctaTitle || '').trim(),
    ctaText: String(page?.ctaText || fallback.ctaText || '').trim(),
    ctaLabel: String(page?.ctaLabel || fallback.ctaLabel || '').trim(),
    ctaHref: String(page?.ctaHref || fallback.ctaHref || '').trim()
  };
};

const normalizeManagedPagesState = (input = {}, fallback = defaultManagedPages) => {
  const result = {};
  Object.keys(fallback).forEach((slug) => {
    result[slug] = normalizeManagedPage(input?.[slug], fallback[slug]);
  });
  return result;
};

const normalizeFooterLinks = (links, fallback = []) => {
  const source = Array.isArray(links) ? links : fallback;
  return source
    .map((item) => ({
      label: String(item?.label || '').trim(),
      href: String(item?.href || '').trim()
    }))
    .filter((item) => item.label && item.href)
    .slice(0, 12);
};

const normalizeFooterSections = (sections, fallback = defaultFooterSections) => {
  const source = Array.isArray(sections) ? sections : fallback;
  const normalized = source
    .map((section, index) => ({
      key: String(section?.key || fallback[index]?.key || `section_${index + 1}`).trim(),
      title: String(section?.title || fallback[index]?.title || `Kolon ${index + 1}`).trim(),
      links: normalizeFooterLinks(section?.links, fallback[index]?.links || [])
    }))
    .filter((section) => section.title && section.links.length);

  return normalized.length ? normalized.slice(0, 4) : cloneStateData(defaultFooterSections);
};

const normalizeFooterSocials = (socials, fallback = defaultFooterSocials) => {
  const source = Array.isArray(socials) ? socials : fallback;
  const normalized = source
    .map((item, index) => ({
      key: String(item?.key || fallback[index]?.key || `social_${index + 1}`).trim(),
      label: String(item?.label || fallback[index]?.label || '').trim(),
      href: String(item?.href || fallback[index]?.href || '').trim(),
      enabled: typeof item?.enabled === 'boolean' ? item.enabled : Boolean(fallback[index]?.enabled)
    }))
    .filter((item) => item.label && item.href);

  return normalized.length ? normalized.slice(0, 6) : cloneStateData(defaultFooterSocials);
};

const normalizeFooterSettings = (input = {}, fallback = defaultFooterSettings) => ({
  aboutTitle: String(input?.aboutTitle || fallback.aboutTitle || '').trim() || defaultFooterSettings.aboutTitle,
  aboutText: String(input?.aboutText || fallback.aboutText || '').trim() || defaultFooterSettings.aboutText,
  officeLabel: String(input?.officeLabel || fallback.officeLabel || '').trim() || defaultFooterSettings.officeLabel,
  addressLine1: String(input?.addressLine1 || fallback.addressLine1 || '').trim() || defaultFooterSettings.addressLine1,
  addressLine2: String(input?.addressLine2 || fallback.addressLine2 || '').trim() || defaultFooterSettings.addressLine2,
  phone: String(input?.phone || fallback.phone || '').trim() || defaultFooterSettings.phone,
  email: String(input?.email || fallback.email || '').trim() || defaultFooterSettings.email,
  sections: normalizeFooterSections(input?.sections, fallback.sections || defaultFooterSections),
  socials: normalizeFooterSocials(input?.socials, fallback.socials || defaultFooterSocials),
  copyrightText: String(input?.copyrightText || fallback.copyrightText || '').trim() || defaultFooterSettings.copyrightText
});

let mockAdminSettings = {
  siteName: 'Luka Oto Yedek Parça',
  supportEmail: 'destek@lukaoto.com',
  phone: '+90 850 305 85 35',
  address: 'İkitelli Oto Sanayi Sitesi 7. Blok No:12 Başakşehir/İstanbul',
  currency: 'TRY',
  language: 'tr',
  maintenance: false,
  registration: true,
  guestCheckout: true,
  freeShippingThreshold: 2500,
  taxRate: 18,
  returnDays: 30,
  footer: normalizeFooterSettings()
};

let mockManagedPages = normalizeManagedPagesState();

let mockSupportSettings = {
  liveSupport: true,
  whatsapp: true,
  bulkMail: true,
  cartReminder: true,
  exitOffer: true,
  points: true,
  recommendation: true
};

let mockSupportAgents = [
  { _id: 'agent_1', name: 'OEM Kod Hatti', isActive: true },
  { _id: 'agent_2', name: 'Kargo ve Tedarik Ekibi', isActive: true },
  { _id: 'agent_3', name: 'Servis Danismani', isActive: true }
];

let mockSupportQueue = [
  { channel: 'WhatsApp OEM', waiting: 4, sla: '2 dk', owner: 'OEM Kod Hatti' },
  { channel: 'Tedarik Ticket', waiting: 7, sla: '14 dk', owner: 'Kargo ve Tedarik Ekibi' },
  { channel: 'Canli Teknik Destek', waiting: 2, sla: '45 sn', owner: 'Servis Danismani' }
];

let mockOperationsModules = {
  eInvoice: true,
  eArchive: true,
  dealerPricing: true,
  xmlRobot: true,
  designEditor: true,
  paymentLinks: true
};

let mockSeoSocialState = {
  scores: [
    { label: 'Teknik SEO', value: 92, color: 'success' },
    { label: 'OEM Index Skoru', value: 89, color: 'primary' },
    { label: 'Mobil Uyumluluk', value: 96, color: 'success' },
    { label: 'Araç Uyum Meta', value: 83, color: 'warning' }
  ],
  competitors: [
    { domain: 'otoparcamerkezi.com', visibility: 78, keywords: 1240, gap: '18 OEM kelimesi' },
    { domain: 'yedekparcadunyasi.com', visibility: 71, keywords: 980, gap: '12 kategori kelimesi' },
    { domain: 'orjinalparca.net', visibility: 64, keywords: 810, gap: '9 model bazli firsat' }
  ],
  settings: {
    autoSeo: true,
    schema: true,
    instagram: true,
    facebook: true,
    whatsappOrder: true,
    searchVolume: false
  },
  updatedAt: new Date()
};

let mockPaymentMethods = [
  {
    _id: 'payment_credit_card',
    id: 'iyzico',
    name: 'Kredi Karti',
    code: 'credit_card',
    isActive: false,
    description: "Turkiye'nin lider odeme altyapisi",
    features: ['Kredi/Banka Karti', 'Taksit', '3D Secure'],
    config: { apiKey: '', secretKey: '', webhookUrl: '' }
  },
  {
    _id: 'payment_bank_transfer',
    id: 'paytr',
    name: 'Havale/EFT',
    code: 'bank_transfer',
    isActive: true,
    description: 'Banka havalesi ve manuel odeme onayi',
    features: ['Havale/EFT', 'Manuel Onay'],
    config: { apiKey: '', secretKey: '', webhookUrl: '' }
  },
  {
    _id: 'payment_cash_on_delivery',
    id: 'manual',
    name: 'Kapida Odeme',
    code: 'cash_on_delivery',
    isActive: true,
    description: 'Teslimatta odeme secenegi',
    features: ['Kapida Odeme', 'Siparis Sonrasi Tahsilat'],
    config: { apiKey: '', secretKey: '', webhookUrl: '' }
  }
];

let mockIntegrationState = {
  marketplaces: [
    { name: 'Trendyol', status: 'Bagli', products: 312, orders: 24, color: 'success', health: 94, lastSync: '3 dk once', commissionRate: 12, priceMarkup: 7, warehouse: 'Ana Depo', cargoTemplate: 'Standart Desi', syncStock: true, syncPrice: true, syncOrders: true, plateLookup: true, oemLookup: true, connectionMessage: 'Canli stok ve fiyat akisi aktif' },
    { name: 'n11', status: 'Hazir', products: 84, orders: 3, color: 'warning', health: 68, lastSync: '27 dk once', commissionRate: 11, priceMarkup: 9, warehouse: 'Ankara Depo', cargoTemplate: 'Desi 2+', syncStock: true, syncPrice: true, syncOrders: false, plateLookup: false, oemLookup: true, connectionMessage: 'Siparis cekme pasif, katalog hazir' },
    { name: 'Hepsiburada', status: 'Bagli', products: 201, orders: 12, color: 'success', health: 89, lastSync: '12 dk once', commissionRate: 13, priceMarkup: 8, warehouse: 'Ana Depo', cargoTemplate: 'Mikro Paket', syncStock: true, syncPrice: true, syncOrders: true, plateLookup: true, oemLookup: true, connectionMessage: 'Siparis ve stok senkronu aktif' },
    { name: 'Amazon TR', status: 'Pilot', products: 56, orders: 2, color: 'info', health: 73, lastSync: '58 dk once', commissionRate: 15, priceMarkup: 10, warehouse: 'İzmir Depo', cargoTemplate: 'Yurtdisi Hazirlik', syncStock: true, syncPrice: false, syncOrders: true, plateLookup: false, oemLookup: true, connectionMessage: 'Pilot entegrasyon test modunda' }
  ],
  toggles: {
    analytics: true,
    searchConsole: true,
    facebookCapi: true,
    sms: true,
    apiService: true,
    xmlRobot: true,
    plateLookup: true,
    oemLookup: true,
    dealerFeed: true
  },
  catalogSettings: {
    plateSearch: true,
    oemSearch: true,
    vinSearch: false,
    dealerPricing: true,
    bulkPriceRules: true,
    xmlImport: true
  },
  feedExports: [
    { key: 'googleMerchant', label: 'Google Merchant Feed', type: 'XML', status: 'Guncel', productCount: 312, lastRun: 'Bugun 10:40' },
    { key: 'facebookCatalog', label: 'Facebook Catalog Feed', type: 'XML', status: 'Guncel', productCount: 312, lastRun: 'Bugun 10:55' },
    { key: 'dealerCsv', label: 'Bayi Fiyat Listesi', type: 'CSV', status: 'Hazir', productCount: 128, lastRun: 'Bugun 09:20' },
    { key: 'oemXml', label: 'OEM Esleme Feed', type: 'XML', status: 'Bekliyor', productCount: 198, lastRun: 'Dun 18:10' }
  ],
  webhooks: [
    { name: 'Siparis Webhook', status: 'Saglikli', lastEvent: '2 dk once', successRate: 99 },
    { name: 'Stok Geri Bildirim', status: 'Saglikli', lastEvent: '6 dk once', successRate: 97 },
    { name: 'Fiyat Guncelleme', status: 'Izleniyor', lastEvent: '18 dk once', successRate: 92 }
  ],
  syncLogs: [
    { channel: 'Trendyol', action: 'OEM ve stok senkronize edildi', result: 'Basarili', time: 'Az once' },
    { channel: 'Google Merchant Feed', action: 'Yedek parca XML feed uretildi', result: 'Basarili', time: '8 dk once' },
    { channel: 'n11', action: 'API anahtari ve kargo sablonu kontrol edildi', result: 'Bekliyor', time: '18 dk once' }
  ]
};

let mockIntegrationApiKeys = {
  trendyol: '',
  n11: '',
  hepsiburada: '',
  amazonTr: '',
  googleAnalytics: '',
  searchConsole: '',
  facebookPixel: '',
  oemApi: '',
  plateApi: ''
};

const inMemoryInventoryLedger = [];

const cloneDemoValue = (value) => JSON.parse(JSON.stringify(value));

const createDemoId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const getSortedDemoBanners = ({ activeOnly = false } = {}) => {
  const items = activeOnly ? mockBanners.filter((item) => item?.active) : mockBanners;
  return cloneDemoValue(items).sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0) || String(a?.title || '').localeCompare(String(b?.title || ''), 'tr'));
};

const findMockCategoryByInput = (input) => {
  const id = extractRefId(input);
  const name = extractRefName(input).toLowerCase();
  return mockCategories.find((item) => (
    (id && String(item?._id) === id) ||
    (name && String(item?.name || '').trim().toLowerCase() === name)
  )) || null;
};

const findMockBrandByInput = (input) => {
  const id = extractRefId(input);
  const name = extractRefName(input).toLowerCase();
  return mockBrands.find((item) => (
    (id && String(item?._id) === id) ||
    (name && String(item?.name || '').trim().toLowerCase() === name)
  )) || null;
};

const ensureMockCategoryByInput = (input, { createIfMissing = false } = {}) => {
  const existing = findMockCategoryByInput(input);
  if (existing) return existing;
  const name = extractRefName(input);
  if (!name || !createIfMissing) return null;
  const created = {
    _id: createDemoId('cat'),
    name,
    isActive: true,
    description: '',
    image: '',
    order: mockCategories.length + 1,
    createdAt: new Date()
  };
  mockCategories.push(created);
  return created;
};

const ensureMockBrandByInput = (input, { createIfMissing = false } = {}) => {
  const existing = findMockBrandByInput(input);
  if (existing) return existing;
  const name = extractRefName(input);
  if (!name || !createIfMissing) return null;
  const created = {
    _id: createDemoId('brand'),
    name,
    isActive: true,
    description: '',
    logo: '',
    website: '',
    order: mockBrands.length + 1,
    createdAt: new Date()
  };
  mockBrands.push(created);
  return created;
};

const ensureMockUniqueSku = (rawSku, excludeId = null) => {
  const base = asTrimmedString(rawSku) || `SKU-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (mockProducts.some((item) => item?.sku === candidate && String(item?._id) !== String(excludeId || ''))) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
};

const ensureMockUniqueSlug = (rawSlug, productName, excludeId = null) => {
  const base = slugifyText(rawSlug) || slugifyText(productName) || `product-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (mockProducts.some((item) => item?.slug === candidate && String(item?._id) !== String(excludeId || ''))) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
};

const buildMockProductPayload = (input, existingProduct = null) => {
  const body = input || {};
  const fallbackIsActive = existingProduct ? existingProduct.isActive !== false : true;
  const status = normalizeProductStatus(body.status, fallbackIsActive);
  const name = asTrimmedString(body.name) || asTrimmedString(existingProduct?.name);
  if (!name) {
    const error = new Error('Ürün adı zorunlu');
    error.statusCode = 400;
    throw error;
  }

  const categorySource = body.category !== undefined ? body.category : existingProduct?.category;
  const brandSource = body.brand !== undefined ? body.brand : existingProduct?.brand;
  const category = categorySource ? ensureMockCategoryByInput(categorySource, { createIfMissing: true }) : null;
  const brand = brandSource ? ensureMockBrandByInput(brandSource, { createIfMissing: true }) : null;
  const images = normalizeProductImages({
    images: body.images,
    image: body.image,
    existingImages: existingProduct?.images,
    existingImage: existingProduct?.image,
    name
  });
  const oemCodes = normalizeOemCodes({
    oemCode: body.oemCode,
    oemCodes: body.oemCodes,
    existingOemCode: existingProduct?.oemCode,
    existingOemCodes: existingProduct?.oemCodes
  });
  const seoKeywords = body.seoKeywords !== undefined
    ? normalizeStringArray(body.seoKeywords)
    : normalizeStringArray(existingProduct?.seoKeywords);
  const compatibleVehicles = normalizeCompatibleVehicles(body.compatibleVehicles, existingProduct?.compatibleVehicles);
  const qualityType = normalizeQualityType(body.qualityType, normalizeQualityType(existingProduct?.qualityType, 'AFTERMARKET'));
  const skuSource = body.sku !== undefined ? body.sku : existingProduct?.sku;
  const slugSource = body.slug !== undefined ? body.slug : existingProduct?.slug;

  return {
    _id: existingProduct?._id || createDemoId('prod'),
    name,
    description: asTrimmedString(body.description) || asTrimmedString(existingProduct?.description) || name,
    shortDescription: asTrimmedString(body.shortDescription) || asTrimmedString(existingProduct?.shortDescription),
    price: body.price !== undefined ? coerceNumber(body.price, 0) : coerceNumber(existingProduct?.price, 0),
    salePrice: body.salePrice !== undefined ? coerceOptionalNumber(body.salePrice) : coerceOptionalNumber(existingProduct?.salePrice),
    sku: ensureMockUniqueSku(skuSource, existingProduct?._id || null),
    stockCode: asTrimmedString(body.stockCode) || asTrimmedString(existingProduct?.stockCode),
    supplierCode: asTrimmedString(body.supplierCode) || asTrimmedString(existingProduct?.supplierCode),
    supplierName: asTrimmedString(body.supplierName) || asTrimmedString(existingProduct?.supplierName),
    oemCode: oemCodes[0] || '',
    oemCodes,
    barcode: asTrimmedString(body.barcode) || asTrimmedString(existingProduct?.barcode),
    category: category ? cloneDemoValue(category) : null,
    brand: brand ? cloneDemoValue(brand) : null,
    images,
    compatibleVehicles,
    qualityType,
    warrantyNote: asTrimmedString(body.warrantyNote) || asTrimmedString(existingProduct?.warrantyNote),
    partType: asTrimmedString(body.partType) || asTrimmedString(existingProduct?.partType),
    stock: body.stock !== undefined ? coerceNumber(body.stock, 0) : coerceNumber(existingProduct?.stock, 0),
    minStock: body.minStock !== undefined ? coerceNumber(body.minStock, 5) : coerceNumber(existingProduct?.minStock, 5),
    slug: ensureMockUniqueSlug(slugSource, name, existingProduct?._id || null),
    seoTitle: asTrimmedString(body.seoTitle) || asTrimmedString(existingProduct?.seoTitle),
    seoDescription: asTrimmedString(body.seoDescription) || asTrimmedString(existingProduct?.seoDescription),
    seoKeywords,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : status !== 'inactive',
    isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : Boolean(existingProduct?.isFeatured),
    rating: body.rating !== undefined ? coerceNumber(body.rating, 0) : coerceNumber(existingProduct?.rating, 0),
    reviewCount: body.reviewCount !== undefined ? coerceNumber(body.reviewCount, 0) : coerceNumber(existingProduct?.reviewCount, 0),
    soldCount: body.soldCount !== undefined ? coerceNumber(body.soldCount, 0) : coerceNumber(existingProduct?.soldCount, 0),
    viewCount: body.viewCount !== undefined ? coerceNumber(body.viewCount, 0) : coerceNumber(existingProduct?.viewCount, 0),
    tags: Array.isArray(body.tags) ? body.tags : (existingProduct?.tags || []),
    specifications: Array.isArray(body.specifications) ? body.specifications : (existingProduct?.specifications || []),
    variants: Array.isArray(body.variants) ? body.variants : (existingProduct?.variants || []),
    marketplace: body.marketplace && typeof body.marketplace === 'object' ? body.marketplace : (existingProduct?.marketplace || {}),
    status,
    createdAt: existingProduct?.createdAt || new Date(),
    updatedAt: new Date()
  };
};

const createMockInventoryMovement = ({ product, previousStock, newStock, movementType, reason, referenceType, referenceId, actor, source, metadata }) => {
  const quantity = coerceNumber(newStock, 0) - coerceNumber(previousStock, 0);
  const movement = {
    _id: createDemoId('ledger'),
    productId: toPlainId(product?._id),
    movementType,
    quantity,
    previousStock: coerceNumber(previousStock, 0),
    newStock: coerceNumber(newStock, 0),
    reason: reason || '',
    referenceType: referenceType || '',
    referenceId: referenceId || '',
    actorUserId: actor?._id,
    actorEmail: actor?.email || '',
    source: source || '',
    metadata: metadata && typeof metadata === 'object' ? metadata : {},
    createdAt: new Date()
  };
  inMemoryInventoryLedger.unshift(movement);
  inMemoryInventoryLedger.splice(1000);
  return movement;
};

const xmlEscape = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const xmlUnescape = (value) => String(value ?? '')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'")
  .replace(/&amp;/g, '&');

const extractXmlTag = (block, tag) => {
  const re = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = String(block || '').match(re);
  if (!match) return '';
  return xmlUnescape(match[1].trim());
};

// Ana route: React app'i sun
app.get('/', (req, res) => {
  const indexPath = path.join(buildPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    // #region debug-point P1:root-sendfile
    reportDebug('P1', 'root route serving spa index', {
      indexPath,
      host: req.headers.host || '',
      accept: req.headers.accept || ''
    });
    // #endregion
    applySpaDocumentHeaders(res);
    return res.sendFile(indexPath);
  }
  // Eğer build yoksa, test JSON döndür
  res.json({
    message: '🚀 E-Ticaret Platformu API Çalışıyor! (Standalone)',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    mode: 'standalone',
    warning: 'React build bulunamadı! Lütfen "npm run build" komutunu çalıştırın.',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      users: '/api/users',
      admin: '/api/admin',
      analytics: '/api/analytics',
      marketing: '/api/marketing',
      integrations: '/api/integrations',
      seo: '/api/seo',
      shipping: '/api/shipping',
      payments: '/api/payments'
    }
  });
});

// Health check
app.get('/__debug/health', (req, res) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).json({ message: 'Debug endpoint sadece localhost icin acik' });
  }

  const events = readLocalDebugEvents();
  res.json({
    status: 'OK',
    sessionId: localDebugSessionId,
    logFile: localDebugLogFile,
    logCount: events.length
  });
});

app.post('/__debug/event', (req, res) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).json({ message: 'Debug endpoint sadece localhost icin acik' });
  }

  const event = appendLocalDebugEvent(req.body || {});
  res.status(201).json({
    ok: true,
    sessionId: event.sessionId,
    hypothesisId: event.hypothesisId,
    ts: event.ts
  });
});

app.get('/__debug/logs', (req, res) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).json({ message: 'Debug endpoint sadece localhost icin acik' });
  }

  const last = Math.max(1, Math.min(200, parseInt(req.query.last, 10) || 50));
  const hypothesisId = String(req.query.hypothesisId || '').trim();
  const runId = String(req.query.runId || '').trim();
  let events = readLocalDebugEvents();

  if (hypothesisId) {
    events = events.filter((event) => event.hypothesisId === hypothesisId);
  }
  if (runId) {
    events = events.filter((event) => event.runId === runId);
  }

  const slicedEvents = events.slice(-last);
  res.json({
    sessionId: localDebugSessionId,
    count: slicedEvents.length,
    events: slicedEvents
  });
});

app.delete('/__debug/logs', (req, res) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).json({ message: 'Debug endpoint sadece localhost icin acik' });
  }

  ensureLocalDebugStorage();
  fs.writeFileSync(localDebugLogFile, '', 'utf8');
  res.json({ ok: true, sessionId: localDebugSessionId });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    demoMode: isDemoMode(),
    dbReady: isDbReady(),
    mockOnly: isDemoMode() || !isDbReady(),
    memory: process.memoryUsage()
  });
});

// MOCK API ROUTES

// Products API
app.get('/api/products', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    // #region debug-point P1:products-entry
    reportDebug('P1', 'products endpoint entry', {
      path: req.originalUrl,
      dbReady: isDbReady(),
      demoMode: isDemoMode(),
      query: req.query || {}
    });
    // #endregion
    if (!ensureCatalogDbReady(res)) return;
    const { search, category, brand, minPrice, maxPrice, sort = 'newest', page = 1, limit = 10 } = req.query;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    // #region debug-point P2:products-fallback
    reportDebug('P2', 'products fallback resolved', {
      useDemoFallback,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    const sourceProducts = useDemoFallback
      ? mockProducts.map(mapProductForPublic).filter((item) => item.isActive !== false)
      : (await withCatalogQueryTimeout(
        fetchPersistedProductsForPublicList({ isActive: true }),
        'products query'
      )).map(mapProductForPublic);
    // #region debug-point P3:products-source
    reportDebug('P3', 'products source resolved', {
      useDemoFallback,
      sourceCount: Array.isArray(sourceProducts) ? sourceProducts.length : null,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion

    const filteredProducts = sortPublicProducts(
      applyProductFilters(sourceProducts, { search, category, brand, minPrice, maxPrice }),
      sort
    );
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(60, Math.max(1, parseInt(limit, 10) || 10));
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);
    const prices = sourceProducts
      .map((product) => Number(product?.salePrice ?? product?.price))
      .filter((value) => Number.isFinite(value));
    const categoryFilters = [...new Set(sourceProducts.map((product) => product.category?.name).filter(Boolean))];
    const brandFilters = [...new Set(sourceProducts.map((product) => product.brand?.name).filter(Boolean))];
    res.json({
      products: paginatedProducts,
      total: filteredProducts.length,
      pagination: {
        page: currentPage,
        limit: pageSize,
        total: filteredProducts.length,
        pages: Math.ceil(filteredProducts.length / pageSize)
      },
      filters: {
        categories: categoryFilters,
        brands: brandFilters
      },
      meta: {
        availableRange: prices.length ? [Math.min(...prices), Math.max(...prices)] : [0, 10000],
        sort: String(sort || 'newest'),
        categories: categoryFilters,
        brands: brandFilters
      }
    });
    // #region debug-point E:products-endpoint-success
    reportDebug('E', 'public products endpoint success', {
      durationMs: Date.now() - requestStartedAt,
      total: filteredProducts.length,
      page: currentPage,
      limit: pageSize,
      search: search || null,
      category: category || null,
      brand: brand || null
    }, { location: 'server-standalone.js:/api/products' });
    // #endregion
  } catch (error) {
    // #region debug-point P4:products-error
    reportDebug('P4', 'products endpoint error detail', {
      message: error?.message || String(error),
      stackTop: String(error?.stack || '').split('\n').slice(0, 2).join(' | '),
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    // #region debug-point E:products-endpoint-error
    reportDebug('E', 'public products endpoint error', {
      durationMs: Date.now() - requestStartedAt,
      message: error?.message || String(error)
    }, { location: 'server-standalone.js:/api/products' });
    // #endregion
    if (isCatalogQueryTimeoutError(error)) {
      return sendCatalogQueryFailure(res, error, 'Urun katalog sorgusu zaman asimina ugradi');
    }
    res.status(500).json({ message: 'Ürünler alınamadı', error: error.message });
  }
});

// Featured, bestsellers, new-arrivals, on-sale endpoints (MUST come before /:id)
app.get('/api/products/featured', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const items = useDemoFallback
      ? mockProducts.map(mapProductForPublic).filter((p) => p.isFeatured)
      : (await fetchPersistedProducts({ isActive: true, isFeatured: true })).map(mapProductForPublic);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Öne çıkan ürünler alınamadı', error: error.message });
  }
});
app.get('/api/products/bestsellers', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const items = useDemoFallback
      ? mockProducts.map(mapProductForPublic)
      : (await fetchPersistedProducts({ isActive: true })).map(mapProductForPublic);
    res.json([...items].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)));
  } catch (error) {
    res.status(500).json({ message: 'En çok satan ürünler alınamadı', error: error.message });
  }
});
app.get('/api/products/new-arrivals', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const items = useDemoFallback
      ? mockProducts.map(mapProductForPublic)
      : (await fetchPersistedProducts({ isActive: true })).map(mapProductForPublic);
    res.json([...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (error) {
    res.status(500).json({ message: 'Yeni ürünler alınamadı', error: error.message });
  }
});
app.get('/api/products/on-sale', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const items = useDemoFallback
      ? mockProducts.map(mapProductForPublic).filter((p) => p.salePrice !== undefined)
      : (await fetchPersistedProducts({ isActive: true })).map(mapProductForPublic).filter((p) => p.salePrice !== undefined);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'İndirimli ürünler alınamadı', error: error.message });
  }
});
app.get('/api/products/categories/all', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    // #region debug-point C1:categories-entry
    reportDebug('C1', 'categories endpoint entry', {
      path: req.originalUrl,
      dbReady: isDbReady(),
      demoMode: isDemoMode()
    });
    // #endregion
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    // #region debug-point C2:categories-fallback
    reportDebug('C2', 'categories fallback resolved', {
      useDemoFallback,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    const categories = useDemoFallback
      ? buildDemoCategories()
      : (await withCatalogQueryTimeout(
        Category.find({ isActive: true }).sort({ order: 1, name: 1 }).maxTimeMS(3000).lean(),
        'categories query'
      )).map(mapCategoryResponse);
    // #region debug-point C3:categories-query
    reportDebug('C3', 'categories resolved', {
      useDemoFallback,
      count: Array.isArray(categories) ? categories.length : null,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    res.json(categories);
  } catch (error) {
    // #region debug-point C4:categories-error
    reportDebug('C4', 'categories endpoint error', {
      message: error?.message || String(error),
      stackTop: String(error?.stack || '').split('\n').slice(0, 2).join(' | '),
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    if (isCatalogQueryTimeoutError(error)) {
      return sendCatalogQueryFailure(res, error, 'Kategori katalog sorgusu zaman asimina ugradi');
    }
    res.status(500).json({ message: 'Kategori listesi alınamadı', error: error.message });
  }
});
app.get('/api/products/brands/all', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    // #region debug-point B1:brands-entry
    reportDebug('B1', 'brands endpoint entry', {
      path: req.originalUrl,
      dbReady: isDbReady(),
      demoMode: isDemoMode()
    });
    // #endregion
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    // #region debug-point B2:brands-fallback
    reportDebug('B2', 'brands fallback resolved', {
      useDemoFallback,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    const brands = useDemoFallback
      ? buildDemoBrands()
      : (await withCatalogQueryTimeout(
        Brand.find({ isActive: true }).sort({ order: 1, name: 1 }).maxTimeMS(3000).lean(),
        'brands query'
      )).map(mapBrandResponse);
    // #region debug-point B3:brands-query
    reportDebug('B3', 'brands resolved', {
      useDemoFallback,
      count: Array.isArray(brands) ? brands.length : null,
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    res.json(brands);
  } catch (error) {
    // #region debug-point B4:brands-error
    reportDebug('B4', 'brands endpoint error', {
      message: error?.message || String(error),
      stackTop: String(error?.stack || '').split('\n').slice(0, 2).join(' | '),
      elapsedMs: Date.now() - requestStartedAt
    });
    // #endregion
    if (isCatalogQueryTimeoutError(error)) {
      return sendCatalogQueryFailure(res, error, 'Marka katalog sorgusu zaman asimina ugradi');
    }
    res.status(500).json({ message: 'Marka listesi alınamadı', error: error.message });
  }
});
app.get('/api/products/price-range', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const items = useDemoFallback
      ? mockProducts.map(mapProductForPublic).filter((p) => p.isActive !== false)
      : (await fetchPersistedProducts({ isActive: true })).map(mapProductForPublic);
    const prices = items.map((p) => p.salePrice ?? p.price);
    res.json({
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Fiyat aralığı alınamadı', error: error.message });
  }
});

// Single product (MUST come after static routes to avoid catching 'featured', 'bestsellers' etc.)
app.get('/api/products/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    if (useDemoFallback) {
      const demoProduct = mockProducts.find((p) => toPlainId(p._id) === req.params.id);
      if (!demoProduct) return res.status(404).json({ message: 'Ürün bulunamadı' });
      return res.json(mapProductForPublic(demoProduct, { includeDetails: true }));
    }

    const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate('category').populate('brand').lean();
    if (!product) {
      return res.status(404).json({ message: 'Ürün bulunamadı' });
    }
    res.json(mapProductForPublic(product, { includeDetails: true }));
  } catch (error) {
    res.status(500).json({ message: 'Ürün alınamadı', error: error.message });
  }
});
app.get('/api/products/:id/similar', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    if (useDemoFallback) {
      const demoProduct = mockProducts.find((p) => toPlainId(p._id) === req.params.id);
      if (!demoProduct) return res.json([]);
      return res.json(
        mockProducts
          .map(mapProductForPublic)
          .filter((p) => toPlainId(p._id) !== req.params.id && p.category?.name === extractRefName(demoProduct.category))
          .slice(0, 4)
      );
    }

    const product = await Product.findById(req.params.id).populate('category').populate('brand').lean();
    if (!product) return res.json([]);
    const categoryId = product.category?._id || product.category;
    const similar = await fetchPersistedProducts({ isActive: true, category: categoryId, _id: { $ne: product._id } });
    res.json(similar.slice(0, 4).map(mapProductForPublic));
  } catch (error) {
    res.status(500).json({ message: 'Benzer ürünler alınamadı', error: error.message });
  }
});

app.get('/api/reviews/product/:id', (req, res) => {
  (async () => {
    if (await shouldUseDemoCatalogFallback()) {
      const reviews = mockReviews
        .filter((item) => toPlainId(item?.productId) === req.params.id)
        .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));

      return res.json({
        reviews,
        total: reviews.length,
        averageRating: reviews.length
          ? Number((reviews.reduce((sum, item) => sum + coerceNumber(item?.rating, 0), 0) / reviews.length).toFixed(1))
          : 0
      });
    }

    if (!ensureCatalogDbReady(res)) return;
    const product = await Product.findById(req.params.id).select('_id').lean();
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });

    const reviews = await Review.find({ product: req.params.id })
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 })
      .lean();

    const normalized = reviews.map((item) => ({
      _id: String(item._id),
      productId: toPlainId(item.product),
      userId: toPlainId(item.user?._id || item.user),
      user: {
        firstName: asTrimmedString(item.user?.firstName) || 'Kullanici',
        lastName: asTrimmedString(item.user?.lastName) || ''
      },
      rating: coerceNumber(item.rating, 0),
      comment: asTrimmedString(item.comment),
      createdAt: item.createdAt
    }));

    return res.json({
      reviews: normalized,
      total: normalized.length,
      averageRating: normalized.length
        ? Number((normalized.reduce((sum, item) => sum + coerceNumber(item?.rating, 0), 0) / normalized.length).toFixed(1))
        : 0
    });
  })().catch((error) => {
    res.status(500).json({ message: 'Yorumlar alınamadı', error: error.message });
  });
});

app.post('/api/reviews/product/:id', requireAuth, (req, res) => {
  (async () => {
    const rating = Math.min(5, Math.max(1, Math.round(coerceNumber(req.body?.rating, 0))));
    const comment = asTrimmedString(req.body?.comment);
    if (!comment) return res.status(400).json({ message: 'Yorum metni zorunlu' });

    if (await shouldUseDemoCatalogFallback()) {
      const product = mockProducts.find((item) => toPlainId(item?._id) === req.params.id);
      if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });

      const existing = mockReviews.find((item) => (
        toPlainId(item?.productId) === req.params.id && toPlainId(item?.userId) === toPlainId(req.user?._id)
      ));

      if (existing) {
        existing.rating = rating;
        existing.comment = comment;
        existing.createdAt = new Date();
      } else {
        mockReviews.unshift({
          _id: `review_${Date.now()}`,
          productId: req.params.id,
          userId: toPlainId(req.user?._id),
          user: {
            firstName: asTrimmedString(req.user?.firstName) || 'Demo',
            lastName: asTrimmedString(req.user?.lastName) || 'Kullanici'
          },
          rating,
          comment,
          createdAt: new Date()
        });
      }

      const updatedProduct = recalculateMockProductReviewStats(req.params.id);
      const reviews = mockReviews
        .filter((item) => toPlainId(item?.productId) === req.params.id)
        .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));

      return res.status(existing ? 200 : 201).json({
        message: existing ? 'Yorum güncellendi' : 'Yorum kaydedildi',
        reviews,
        product: updatedProduct ? mapProductForPublic(updatedProduct, { includeDetails: true }) : null
      });
    }

    if (!ensureCatalogDbReady(res)) return;
    const product = await Product.findById(req.params.id).select('_id').lean();
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });

    const existing = await Review.findOne({ product: req.params.id, user: req.user._id });
    if (existing) {
      existing.rating = rating;
      existing.comment = comment;
      existing.isApproved = true;
      await existing.save();
    } else {
      await Review.create({
        product: req.params.id,
        user: req.user._id,
        rating,
        comment,
        isApproved: true
      });
    }

    const reviews = await Review.find({ product: req.params.id })
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 })
      .lean();
    const updatedProduct = await Product.findById(req.params.id).populate('category').populate('brand').lean();

    return res.status(existing ? 200 : 201).json({
      message: existing ? 'Yorum güncellendi' : 'Yorum kaydedildi',
      reviews: reviews.map((item) => ({
        _id: String(item._id),
        productId: toPlainId(item.product),
        userId: toPlainId(item.user?._id || item.user),
        user: {
          firstName: asTrimmedString(item.user?.firstName) || 'Kullanici',
          lastName: asTrimmedString(item.user?.lastName) || ''
        },
        rating: coerceNumber(item.rating, 0),
        comment: asTrimmedString(item.comment),
        createdAt: item.createdAt
      })),
      product: updatedProduct ? mapProductForPublic(updatedProduct, { includeDetails: true }) : null
    });
  })().catch((error) => {
    res.status(500).json({ message: 'Yorum kaydedilemedi', error: error.message });
  });
});

// Marketing routes
app.get('/api/marketing/campaigns', (req, res) => {
  const requestStartedAt = Date.now();
  const today = new Date();
  const campaigns = mockCampaigns.filter((c) => c.active).filter((c) => {
    if (!c.validUntil) return true;
    const d = new Date(c.validUntil);
    if (Number.isNaN(d.getTime())) return true;
    return d >= new Date(today.toISOString().slice(0, 10));
  });
  res.json(campaigns);
  // #region debug-point E:campaigns-endpoint-success
  reportDebug('E', 'public campaigns endpoint success', {
    durationMs: Date.now() - requestStartedAt,
    total: campaigns.length
  }, { location: 'server-standalone.js:/api/marketing/campaigns' });
  // #endregion
});

app.get('/api/settings', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    const settings = await getOrCreateState('adminSettings', mockAdminSettings);
    res.json({
      settings: {
        siteName: settings.siteName,
        supportEmail: settings.supportEmail,
        phone: settings.phone,
        address: settings.address,
        currency: settings.currency,
        language: settings.language,
        footer: normalizeFooterSettings(settings.footer, defaultFooterSettings)
      }
    });
    // #region debug-point E:settings-endpoint-success
    reportDebug('E', 'public settings endpoint success', {
      durationMs: Date.now() - requestStartedAt
    }, { location: 'server-standalone.js:/api/settings' });
    // #endregion
  } catch (error) {
    // #region debug-point E:settings-endpoint-error
    reportDebug('E', 'public settings endpoint error', {
      durationMs: Date.now() - requestStartedAt,
      message: error?.message || String(error)
    }, { location: 'server-standalone.js:/api/settings' });
    // #endregion
    res.status(500).json({ message: 'Site ayarlari alinamadi', error: error.message });
  }
});

app.get('/api/pages/:slug', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    const pages = await getOrCreateState('managedPages', mockManagedPages);
    const slug = String(req.params.slug || '').trim();
    const page = pages[slug];
    if (!page) {
      return res.status(404).json({ message: 'Sayfa bulunamadi' });
    }
    const normalizedPage = normalizeManagedPage(page, defaultManagedPages[slug] || {});
    // #region debug-point E:pages-endpoint-success
    reportDebug('E', 'public page endpoint success', {
      durationMs: Date.now() - requestStartedAt,
      slug
    }, { location: 'server-standalone.js:/api/pages/:slug' });
    // #endregion
    return res.json({ page: normalizedPage });
  } catch (error) {
    // #region debug-point E:pages-endpoint-error
    reportDebug('E', 'public page endpoint error', {
      durationMs: Date.now() - requestStartedAt,
      slug: String(req.params.slug || '').trim(),
      message: error?.message || String(error)
    }, { location: 'server-standalone.js:/api/pages/:slug' });
    // #endregion
    return res.status(500).json({ message: 'Sayfa icerigi alinamadi', error: error.message });
  }
});
app.post('/api/marketing/coupons/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const cartTotal = coerceNumber(req.body?.cartTotal, 0);
  const today = new Date();

  if (!code) {
    return res.status(400).json({ valid: false, message: 'Kupon kodu zorunlu' });
  }

  const campaign = mockCampaigns.find((c) => String(c.code || '').toUpperCase() === code) || null;
  if (!campaign || !campaign.active) {
    return res.json({ valid: false, message: 'Bu kupon kodu geçersiz' });
  }

  if (campaign.validUntil) {
    const validUntil = new Date(campaign.validUntil);
    if (!Number.isNaN(validUntil.getTime())) {
      const end = new Date(validUntil.toISOString().slice(0, 10));
      if (end < new Date(today.toISOString().slice(0, 10))) {
        return res.json({ valid: false, message: 'Bu kupon kodunun suresi dolmus' });
      }
    }
  }

  const freeShippingThreshold = coerceNumber(mockAdminSettings?.freeShippingThreshold, 2500);
  const shippingCost = 79;

  let discountAmount = 0;
  if (campaign.type === 'percentage') {
    const percent = coerceNumber(String(campaign.discount || '').replace('%', ''), 0);
    discountAmount = cartTotal * (percent / 100);
  } else if (campaign.type === 'amount') {
    const amount = coerceNumber(String(campaign.discount || '').replace(/[^\d.,]/g, '').replace(',', '.'), 0);
    discountAmount = Math.min(cartTotal, amount);
  } else if (campaign.type === 'shipping') {
    discountAmount = cartTotal >= freeShippingThreshold ? 0 : shippingCost;
  }

  discountAmount = Math.max(0, Number(discountAmount.toFixed(2)));

  return res.json({
    valid: true,
    type: campaign.type,
    discountAmount,
    message: 'Kupon uygulandi',
    campaign: {
      _id: campaign._id,
      name: campaign.name,
      code: campaign.code,
      type: campaign.type,
      discount: campaign.discount,
      validUntil: campaign.validUntil
    }
  });
});
app.post('/api/marketing/exit-offer', (req, res) => {
  res.json({ title: 'Bekleyin!', message: '%10 indirim!', discountCode: 'EXIT10', discountPercentage: 10 });
});

// Banners
app.get('/api/banners', (req, res) => {
  const requestStartedAt = Date.now();
  const banners = getSortedDemoBanners({ activeOnly: true });
  res.json(banners);
  // #region debug-point E:banners-endpoint-success
  reportDebug('E', 'public banners endpoint success', {
    durationMs: Date.now() - requestStartedAt,
    total: banners.length
  }, { location: 'server-standalone.js:/api/banners' });
  // #endregion
});

// Categories
app.get('/api/categories', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const categories = useDemoFallback
      ? buildDemoCategories()
      : (await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean()).map(mapCategoryResponse);
    res.json(categories);
    // #region debug-point E:categories-endpoint-success
    reportDebug('E', 'public categories endpoint success', {
      durationMs: Date.now() - requestStartedAt,
      total: Array.isArray(categories) ? categories.length : null
    }, { location: 'server-standalone.js:/api/categories' });
    // #endregion
  } catch (error) {
    // #region debug-point E:categories-endpoint-error
    reportDebug('E', 'public categories endpoint error', {
      durationMs: Date.now() - requestStartedAt,
      message: error?.message || String(error)
    }, { location: 'server-standalone.js:/api/categories' });
    // #endregion
    res.status(500).json({ message: 'Kategoriler alınamadı', error: error.message });
  }
});

// Brands
app.get('/api/brands', async (req, res) => {
  const requestStartedAt = Date.now();
  try {
    if (!ensureCatalogDbReady(res)) return;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    const brands = useDemoFallback
      ? buildDemoBrands()
      : (await Brand.find({ isActive: true }).sort({ order: 1, name: 1 }).lean()).map(mapBrandResponse);
    res.json(brands);
    // #region debug-point E:brands-endpoint-success
    reportDebug('E', 'public brands endpoint success', {
      durationMs: Date.now() - requestStartedAt,
      total: Array.isArray(brands) ? brands.length : null
    }, { location: 'server-standalone.js:/api/brands' });
    // #endregion
  } catch (error) {
    // #region debug-point E:brands-endpoint-error
    reportDebug('E', 'public brands endpoint error', {
      durationMs: Date.now() - requestStartedAt,
      message: error?.message || String(error)
    }, { location: 'server-standalone.js:/api/brands' });
    // #endregion
    res.status(500).json({ message: 'Markalar alınamadı', error: error.message });
  }
});

// Auth routes
app.get('/dev-login/admin', (req, res) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).send('Gelistirme modu veya localhost disindan erisim engellendi.');
  }
  if (!isDemoMode()) {
    return res.status(404).send('Demo modu kapali.');
  }

  const demoAdmin = getDemoAuthUsers().find((user) => user.role === 'admin');
  if (!demoAdmin) {
    return res.status(500).send('Demo admin hesabi bulunamadi.');
  }

  const token = jwt.sign({ id: demoAdmin._id }, JWT_SECRET, { expiresIn: '7d' });
  const bootstrapPayload = {
    token,
    user: {
      _id: demoAdmin._id,
      email: demoAdmin.email,
      firstName: demoAdmin.firstName,
      lastName: demoAdmin.lastName,
      role: demoAdmin.role,
      points: demoAdmin.points,
      totalSpent: demoAdmin.totalSpent
    }
  };
  reportDebug('F', 'dev admin login shortcut responding', {
    userId: demoAdmin._id,
    role: demoAdmin.role,
    hasToken: !!token
  });
  res.setHeader('Cache-Control', 'no-store');
  return res.send(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Admin Gecisi</title>
</head>
<body>
  <p>Admin oturumu hazirlaniyor...</p>
  <script>
    try {
      localStorage.setItem('token', ${JSON.stringify(token)});
      localStorage.setItem('authBootstrap', ${JSON.stringify(JSON.stringify(bootstrapPayload))});
      window.location.replace('/admin');
    } catch (e) {
      document.body.innerHTML = '<p>Admin girisi hazirlanamadi.</p>';
    }
  </script>
</body>
</html>`);
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req?.body?.email || '').trim().toLowerCase();
    const password = String(req?.body?.password || '');
    // #region debug-point E:login-entry
    reportDebug('E', 'login entry', { email, hasPassword: !!password, dbReady: isDbReady() });
    // #endregion
    if (!email || !password) {
      return res.status(400).json({ message: 'Email ve şifre zorunlu' });
    }

    if (isDemoMode()) {
      const demoUser = findDemoAuthUserByEmail(email);
      reportDebug('E', 'login demo lookup', { email, found: !!demoUser, role: demoUser?.role || null });
      if (demoUser && demoUser.password === password) {
        const token = jwt.sign({ id: demoUser._id }, JWT_SECRET, { expiresIn: '7d' });
        reportDebug('E', 'login demo responding', { email, userId: demoUser._id, role: demoUser.role, hasToken: !!token });
        return res.json({
          message: 'Giriş başarılı',
          token,
          user: {
            _id: demoUser._id,
            email: demoUser.email,
            firstName: demoUser.firstName,
            lastName: demoUser.lastName,
            role: demoUser.role,
            points: demoUser.points,
            totalSpent: demoUser.totalSpent
          }
        });
      }
    }

    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }

    const user = await User.findOne({ email });
    // #region debug-point E:login-find-user
    reportDebug('E', 'login findOne done', { email, found: !!user, role: user?.role || null });
    // #endregion
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz email veya şifre' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Geçersiz email veya şifre' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Hesabınız devre dışı bırakılmış' });
    }

    user.lastLogin = new Date();
    await user.save();
    // #region debug-point E:login-save
    reportDebug('E', 'login save done', { email, userId: String(user._id), role: user.role });
    // #endregion

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      message: 'Giriş başarılı',
      token,
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        points: user.points,
        totalSpent: user.totalSpent
      }
    });
  } catch (error) {
    // #region debug-point E:login-error
    reportDebug('E', 'login error', { message: error?.message || String(error) });
    // #endregion
    res.status(500).json({ message: 'Giriş sırasında hata oluştu', error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }
    const firstName = String(req?.body?.firstName || '').trim();
    const lastName = String(req?.body?.lastName || '').trim();
    const email = String(req?.body?.email || '').trim().toLowerCase();
    const password = String(req?.body?.password || '');
    // #region debug-point F:register-entry
    reportDebug('F', 'register entry', { email, hasPassword: !!password, dbReady: isDbReady() });
    // #endregion

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'firstName, lastName, email ve password zorunlu' });
    }

    const existingUser = await User.findOne({ email });
    // #region debug-point F:register-find-user
    reportDebug('F', 'register findOne done', { email, exists: !!existingUser });
    // #endregion
    if (existingUser) {
      return res.status(400).json({ message: 'Bu email adresi zaten kullanılıyor' });
    }

    const user = new User({ firstName, lastName, email, password, role: 'customer' });
    await user.save();
    // #region debug-point F:register-save
    reportDebug('F', 'register save done', { email, userId: String(user._id), role: user.role });
    // #endregion

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      message: 'Kayıt başarılı',
      token,
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (error) {
    // #region debug-point F:register-error
    reportDebug('F', 'register error', { message: error?.message || String(error) });
    // #endregion
    res.status(500).json({ message: 'Kayıt sırasında hata oluştu', error: error.message });
  }
});

app.get('/api/auth/verify', requireAuth, async (req, res) => {
  res.json({ valid: true, user: req.user });
});

// Users routes - Profil, şifre, adres
app.get('/api/users/profile', requireAuth, (req, res) => {
  res.json(req.user);
});

app.put('/api/users/profile', requireAuth, async (req, res) => {
  try {
    const currentUser = req.user?.toObject ? req.user.toObject() : { ...(req.user || {}) };
    const nextAddresses = Array.isArray(req.body?.addresses)
      ? req.body.addresses.map((item) => normalizeAddressBlock(item))
      : currentUser.addresses;

    const mergedUser = {
      ...currentUser,
      ...req.body,
      addresses: nextAddresses
    };

    if (isDemoMode()) {
      return res.json({ message: 'Profil güncellendi', user: mergedUser });
    }

    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(401).json({ message: 'Geçersiz token.' });

    if (req.body?.firstName !== undefined) user.firstName = asTrimmedString(req.body.firstName) || user.firstName;
    if (req.body?.lastName !== undefined) user.lastName = asTrimmedString(req.body.lastName) || user.lastName;
    if (req.body?.phone !== undefined) user.phone = asTrimmedString(req.body.phone);
    if (Array.isArray(req.body?.addresses)) {
      user.addresses = req.body.addresses.map((item) => normalizeAddressBlock(item));
    }

    await user.save();
    res.json({ message: 'Profil güncellendi', user: user.toObject() });
  } catch (error) {
    res.status(500).json({ message: 'Profil güncellenemedi', error: error.message });
  }
});

app.put('/api/users/change-password', requireAuth, (req, res) => {
  res.json({ message: 'Şifre başarıyla değiştirildi' });
});

app.post('/api/users/addresses', requireAuth, async (req, res) => {
  try {
    const nextAddress = normalizeAddressBlock(req.body);
    const missingFields = getMissingAddressFields(nextAddress);
    if (missingFields.length) {
      return res.status(400).json({ message: `Adres alanlari zorunlu: ${missingFields.join(', ')}` });
    }

    if (isDemoMode()) {
      const currentAddresses = Array.isArray(req.user?.addresses) ? req.user.addresses : [];
      const address = {
        ...nextAddress,
        _id: `address_${Date.now()}`,
        isDefault: Boolean(req.body?.isDefault) || currentAddresses.length === 0
      };
      const addresses = currentAddresses.map((item) => ({ ...item, isDefault: address.isDefault ? false : item.isDefault }));
      if (address.isDefault) {
        addresses.forEach((item) => { item.isDefault = false; });
      }
      addresses.push(address);
      return res.json({ message: 'Adres eklendi', address, addresses });
    }

    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(401).json({ message: 'Geçersiz token.' });

    const shouldBeDefault = Boolean(req.body?.isDefault) || !Array.isArray(user.addresses) || user.addresses.length === 0;
    if (shouldBeDefault) {
      user.addresses.forEach((item) => { item.isDefault = false; });
    }

    user.addresses.push({
      ...nextAddress,
      isDefault: shouldBeDefault
    });
    await user.save();

    const address = user.addresses[user.addresses.length - 1];
    res.json({ message: 'Adres eklendi', address, addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: 'Adres eklenemedi', error: error.message });
  }
});

app.get('/api/users/favorites', requireAuth, async (req, res) => {
  try {
    if (isDemoMode()) {
      return res.json([]);
    }
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }
    const user = await User.findById(req.user._id).populate({
      path: 'favorites',
      populate: [{ path: 'category' }, { path: 'brand' }]
    }).lean();
    const favorites = Array.isArray(user?.favorites) ? user.favorites.map((item) => mapProductForPublic(item, { includeDetails: true })) : [];
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: 'Favoriler alınamadı', error: error.message });
  }
});

app.post('/api/users/favorites/:productId', requireAuth, async (req, res) => {
  try {
    if (isDemoMode()) {
      return res.json({ message: 'Favori işlemi yapıldı', favorites: [] });
    }
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    }

    const product = await Product.findById(req.params.productId).select('_id').lean();
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(401).json({ message: 'Geçersiz token.' });

    const productId = String(req.params.productId);
    const current = Array.isArray(user.favorites) ? user.favorites.map((item) => String(item)) : [];
    const exists = current.includes(productId);
    if (exists) {
      user.favorites = user.favorites.filter((item) => String(item) !== productId);
    } else {
      user.favorites.push(req.params.productId);
    }
    await user.save();

    const hydrated = await User.findById(req.user._id).populate({
      path: 'favorites',
      populate: [{ path: 'category' }, { path: 'brand' }]
    }).lean();
    const favorites = Array.isArray(hydrated?.favorites) ? hydrated.favorites.map((item) => mapProductForPublic(item, { includeDetails: true })) : [];
    res.json({ message: exists ? 'Favori kaldırıldı' : 'Favoriye eklendi', favorites });
  } catch (error) {
    res.status(500).json({ message: 'Favori işlemi başarısız', error: error.message });
  }
});

const shouldUseDemoOrdersFallback = () => isDemoMode();

const pickPrimaryImageUrl = (product) => {
  const images = Array.isArray(product?.images) ? product.images : [];
  const primary = images.find((img) => img?.isPrimary && typeof img?.url === 'string' && img.url.trim());
  const first = images.find((img) => typeof img?.url === 'string' && img.url.trim());
  const fallback = typeof product?.image === 'string' ? product.image.trim() : '';
  return (primary?.url || first?.url || fallback || '').trim();
};

const normalizeAddressBlock = (input) => {
  const raw = input && typeof input === 'object' ? input : {};
  const title = asTrimmedString(raw.title);
  const fullName = asTrimmedString(raw.fullName) || `${asTrimmedString(raw.firstName)} ${asTrimmedString(raw.lastName)}`.trim();
  const phone = asTrimmedString(raw.phone);
  const city = asTrimmedString(raw.city);
  const district = asTrimmedString(raw.district);
  const addressLine = asTrimmedString(raw.addressLine) || asTrimmedString(raw.address);
  const postalCode = asTrimmedString(raw.postalCode);
  const taxOffice = asTrimmedString(raw.taxOffice);
  const taxNumber = asTrimmedString(raw.taxNumber);
  const company = asTrimmedString(raw.company);
  const country = asTrimmedString(raw.country) || 'TR';
  const [firstName, ...rest] = fullName.split(' ').filter(Boolean);
  const lastName = rest.join(' ');
  return {
    title,
    fullName,
    firstName: firstName || asTrimmedString(raw.firstName),
    lastName: lastName || asTrimmedString(raw.lastName),
    company,
    phone,
    city,
    district,
    addressLine,
    address: addressLine,
    postalCode,
    country,
    taxOffice,
    taxNumber,
    isDefault: Boolean(raw.isDefault)
  };
};

const getMissingAddressFields = (address) => {
  const fields = [
    ['firstName', 'ad'],
    ['lastName', 'soyad'],
    ['phone', 'telefon'],
    ['city', 'il'],
    ['district', 'ilce'],
    ['address', 'adres'],
    ['postalCode', 'postaKodu']
  ];
  return fields.filter(([key]) => !asTrimmedString(address?.[key])).map(([, label]) => label);
};

const mapOrderForResponse = (order) => {
  const o = order?.toObject ? order.toObject({ depopulate: false }) : order;
  const orderStatus = asTrimmedString(o?.orderStatus) || asTrimmedString(o?.status) || 'pending';
  const shippingStatus = asTrimmedString(o?.shippingStatus) || 'not_shipped';
  const items = Array.isArray(o?.items) ? o.items : [];
  return {
    _id: toPlainId(o?._id),
    orderNumber: asTrimmedString(o?.orderNumber),
    items: items.map((item) => ({
      productId: toPlainId(item?.productId || item?.product),
      name: asTrimmedString(item?.name),
      sku: asTrimmedString(item?.sku),
      stockCode: asTrimmedString(item?.stockCode),
      oemCode: asTrimmedString(item?.oemCode),
      oemCodes: Array.isArray(item?.oemCodes) ? item.oemCodes : [],
      quantity: coerceNumber(item?.quantity, 0),
      unitPrice: coerceNumber(item?.unitPrice ?? item?.price, 0),
      salePrice: item?.salePrice === undefined ? undefined : coerceNumber(item?.salePrice, 0),
      totalPrice: coerceNumber(item?.totalPrice, coerceNumber(item?.price, 0) * coerceNumber(item?.quantity, 0)),
      image: asTrimmedString(item?.image)
    })),
    subtotal: coerceNumber(o?.subtotal, 0),
    discountTotal: coerceNumber(o?.discountTotal ?? o?.discount, 0),
    shippingFee: coerceNumber(o?.shippingFee ?? o?.shippingCost, 0),
    taxTotal: coerceNumber(o?.taxTotal ?? o?.tax, 0),
    grandTotal: coerceNumber(o?.grandTotal ?? o?.total, 0),
    currency: asTrimmedString(o?.currency) || 'TRY',
    paymentMethod: asTrimmedString(o?.paymentMethod) || 'manual',
    paymentStatus: asTrimmedString(o?.paymentStatus) || 'pending',
    orderStatus,
    shippingStatus,
    shippingAddress: o?.shippingAddress || {},
    billingAddress: o?.billingAddress || {},
    cargoCompany: asTrimmedString(o?.cargoCompany || o?.shipping?.company),
    trackingNumber: asTrimmedString(o?.trackingNumber || o?.shipping?.trackingNumber),
    customerNote: asTrimmedString(o?.customerNote || o?.notes),
    adminNotes: asTrimmedString(o?.adminNotes),
    createdAt: o?.createdAt,
    updatedAt: o?.updatedAt
  };
};

const buildOrderAuditMetadata = ({ req, order, previousStatus, newStatus, previousPaymentStatus, newPaymentStatus, previousShippingStatus, newShippingStatus }) => ({
  orderId: toPlainId(order?._id),
  orderNumber: asTrimmedString(order?.orderNumber),
  userId: toPlainId(order?.userId || order?.user),
  customerEmail: asTrimmedString(order?.customerEmail),
  previousStatus: previousStatus || '',
  newStatus: newStatus || '',
  paymentStatus: newPaymentStatus || previousPaymentStatus || asTrimmedString(order?.paymentStatus),
  shippingStatus: newShippingStatus || previousShippingStatus || asTrimmedString(order?.shippingStatus),
  changedBy: {
    userId: toPlainId(req?.user?._id),
    email: asTrimmedString(req?.user?.email),
    role: asTrimmedString(req?.user?.role)
  }
});

const getOrderOwnerQuery = (userId) => ({ $or: [{ user: userId }, { userId }] });

const validateOrderStatusTransition = (from, to) => {
  const a = asTrimmedString(from) || 'pending';
  const b = asTrimmedString(to) || '';
  if (!b || a === b) return true;
  const allowed = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['preparing', 'cancelled'],
    preparing: ['shipped', 'cancelled'],
    shipped: ['delivered', 'returned'],
    delivered: ['returned'],
    cancelled: [],
    returned: []
  };
  return Array.isArray(allowed[a]) && allowed[a].includes(b);
};

const ensureOrdersDbReady = (res) => {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Veritabanı bağlantısı hazır değil.' });
    return false;
  }
  return true;
};

app.get('/api/orders', requireAuth, async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const ownerId = toPlainId(req.user?._id);
      const orders = mockOrders
        .filter((order) => !order?.userId || toPlainId(order.userId) === ownerId)
        .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
      return res.json({ orders, total: orders.length, page: 1, pages: 1 });
    }
    if (!ensureOrdersDbReady(res)) return;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const skip = (page - 1) * limit;
    const query = getOrderOwnerQuery(req.user._id);
    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(query)
    ]);
    res.json({ orders: orders.map(mapOrderForResponse), total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Siparişler alınamadı', error: error.message });
  }
});

app.get('/api/orders/:orderId', requireAuth, async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const order = mockOrders.find((o) => o._id === req.params.orderId);
      if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
      return res.json(order);
    }
    if (!ensureOrdersDbReady(res)) return;
    const order = await Order.findById(req.params.orderId).lean();
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const ownerId = toPlainId(order.userId || order.user);
    if (ownerId !== toPlainId(req.user._id)) return res.status(403).json({ message: 'Bu siparişe erişim yok' });
    res.json(mapOrderForResponse(order));
  } catch (error) {
    res.status(500).json({ message: 'Sipariş alınamadı', error: error.message });
  }
});

app.post('/api/orders', requireAuth, async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const { items, shippingAddress, billingAddress, paymentMethod } = req.body;
      const parsedItems = Array.isArray(items) ? items : [];
      if (!parsedItems.length) return res.status(400).json({ message: 'items zorunlu' });
      const normalizedShippingAddress = normalizeAddressBlock(shippingAddress);
      const normalizedBillingAddress = normalizeAddressBlock(billingAddress);
      const shippingMissing = getMissingAddressFields(normalizedShippingAddress);
      const billingMissing = getMissingAddressFields(normalizedBillingAddress);
      const normalizedPaymentMethod = asTrimmedString(paymentMethod) || 'manual';
      if (shippingMissing.length) return res.status(400).json({ message: `Teslimat adresi eksik: ${shippingMissing.join(', ')}` });
      if (billingMissing.length) return res.status(400).json({ message: `Fatura adresi eksik: ${billingMissing.join(', ')}` });
      const allowedPaymentMethods = await getAllowedPaymentMethodCodes();
      if (!allowedPaymentMethods.has(normalizedPaymentMethod)) {
        return res.status(400).json({ message: 'Secilen odeme yontemi henuz aktif degil' });
      }

      const userId = toPlainId(req.user?._id);
      const freeShippingThreshold = coerceNumber(mockAdminSettings?.freeShippingThreshold, 2500);
      const shippingCost = 79;
      const taxRate = 0.18;

      const orderItems = [];
      let subtotal = 0;
      for (const item of parsedItems) {
        const productId = extractRefId(item?.productId || item?.product || item?._id);
        const quantity = Math.floor(coerceNumber(item?.quantity, 0));
        if (!productId) return res.status(400).json({ message: 'productId zorunlu' });
        if (!Number.isFinite(quantity) || quantity < 1) return res.status(400).json({ message: 'quantity en az 1 olmalı' });

        const product = mockProducts.find((p) => toPlainId(p?._id) === productId);
        if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });

        const currentStock = coerceNumber(product.stock, 0);
        if (currentStock < quantity) return res.status(409).json({ message: 'Stok yetersiz' });

        const unitPrice = coerceNumber(product.price, 0);
        const effective = product.salePrice !== undefined ? coerceNumber(product.salePrice, unitPrice) : unitPrice;
        const totalPrice = effective * quantity;
        subtotal += totalPrice;

        orderItems.push({
          product: productId,
          productId,
          name: asTrimmedString(product.name),
          sku: asTrimmedString(product.sku),
          stockCode: asTrimmedString(product.stockCode),
          oemCode: asTrimmedString(product.oemCode),
          oemCodes: Array.isArray(product.oemCodes) ? product.oemCodes : [],
          quantity,
          price: effective,
          unitPrice,
          salePrice: product.salePrice !== undefined ? effective : undefined,
          totalPrice,
          image: pickPrimaryImageUrl(product)
        });
      }

      const shippingFee = subtotal >= freeShippingThreshold ? 0 : shippingCost;
      const taxTotal = Number((subtotal * taxRate).toFixed(2));
      const grandTotal = Number((subtotal + shippingFee + taxTotal).toFixed(2));

      for (const it of orderItems) {
        const product = mockProducts.find((p) => toPlainId(p?._id) === toPlainId(it.productId));
        if (!product) continue;
        const previousStock = coerceNumber(product.stock, 0);
        const nextStock = Math.max(0, previousStock - coerceNumber(it.quantity, 0));
        product.stock = nextStock;
        product.updatedAt = new Date();
        createMockInventoryMovement({
          product,
          previousStock,
          newStock: nextStock,
          movementType: 'RESERVE',
          reason: 'Order stock reserve',
          referenceType: 'ORDER',
          referenceId: userId,
          actor: req.user,
          source: req.originalUrl,
          metadata: { sku: it.sku, quantity: it.quantity }
        });
      }

      const newOrder = {
        _id: `order_${Date.now()}`,
        orderNumber: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        userId,
        items: orderItems,
        subtotal,
        discountTotal: 0,
        shippingFee,
        taxTotal,
        grandTotal,
        total: grandTotal,
        shippingAddress: normalizedShippingAddress,
        billingAddress: normalizedBillingAddress,
        paymentMethod: normalizedPaymentMethod,
        orderStatus: 'pending',
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date()
      };
      mockOrders.push(newOrder);
      return res.status(201).json({ message: 'Sipariş oluşturuldu', order: newOrder });
    }

    if (!ensureOrdersDbReady(res)) return;

    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length) return res.status(400).json({ message: 'items zorunlu' });

    const parsedItems = items.map((item) => {
      const productId = extractRefId(item?.productId || item?.product || item?._id);
      const quantity = Math.floor(coerceNumber(item?.quantity, 0));
      return { productId, quantity };
    });

    for (const it of parsedItems) {
      if (!it.productId) return res.status(400).json({ message: 'productId zorunlu' });
      if (!Number.isFinite(it.quantity) || it.quantity < 1) return res.status(400).json({ message: 'quantity en az 1 olmalı' });
    }

    const shippingAddress = normalizeAddressBlock(req.body?.shippingAddress);
    const billingAddress = normalizeAddressBlock(req.body?.billingAddress);
    const paymentMethod = asTrimmedString(req.body?.paymentMethod) || 'manual';
    const customerNote = asTrimmedString(req.body?.customerNote);
    const shippingMissing = getMissingAddressFields(shippingAddress);
    const billingMissing = getMissingAddressFields(billingAddress);
    if (shippingMissing.length) return res.status(400).json({ message: `Teslimat adresi eksik: ${shippingMissing.join(', ')}` });
    if (billingMissing.length) return res.status(400).json({ message: `Fatura adresi eksik: ${billingMissing.join(', ')}` });
    const allowedPaymentMethods = await getAllowedPaymentMethodCodes();
    if (!allowedPaymentMethods.has(paymentMethod)) {
      return res.status(400).json({ message: 'Secilen odeme yontemi henuz aktif degil' });
    }

    const orderId = new mongoose.Types.ObjectId();
    const userId = req.user._id;
    const customerEmail = asTrimmedString(req.user?.email).toLowerCase();
    const customerName = `${asTrimmedString(req.user?.firstName)} ${asTrimmedString(req.user?.lastName)}`.trim() || customerEmail;
    const customerPhone = shippingAddress.phone || billingAddress.phone || asTrimmedString(req.user?.phone);

    const useTx = await supportsMongoTransactions();
    if (useTx) {
      const session = await mongoose.startSession();
      try {
        let createdOrder = null;
        await session.withTransaction(async () => {
          const orderItems = [];
          let subtotal = 0;
          let discountTotal = 0;

          for (const it of parsedItems) {
            const product = await Product.findById(it.productId).session(session).lean();
            if (!product) {
              const e = new Error('Ürün bulunamadı');
              e.statusCode = 404;
              throw e;
            }
            const stock = coerceNumber(product.stock, 0);
            if (stock < it.quantity) {
              const e = new Error('Stok yetersiz');
              e.statusCode = 409;
              throw e;
            }

            const unitPrice = coerceNumber(product.price, 0);
            const salePrice = product.salePrice === undefined ? undefined : coerceNumber(product.salePrice, unitPrice);
            const effective = salePrice !== undefined ? salePrice : unitPrice;
            const totalPrice = effective * it.quantity;
            subtotal += totalPrice;
            discountTotal += salePrice !== undefined ? Math.max(0, (unitPrice - effective) * it.quantity) : 0;

            orderItems.push({
              product: product._id,
              productId: product._id,
              name: asTrimmedString(product.name),
              sku: asTrimmedString(product.sku),
              stockCode: asTrimmedString(product.stockCode),
              oemCode: asTrimmedString(product.oemCode),
              oemCodes: Array.isArray(product.oemCodes) ? product.oemCodes : [],
              quantity: it.quantity,
              price: effective,
              unitPrice,
              salePrice: salePrice !== undefined ? effective : undefined,
              totalPrice,
              image: pickPrimaryImageUrl(product)
            });
          }

          const shippingFee = 0;
          const taxTotal = 0;
          const grandTotal = subtotal + shippingFee + taxTotal;

          createdOrder = await Order.create([{
            _id: orderId,
            orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
            user: userId,
            userId,
            customerEmail,
            customerName,
            customerPhone,
            items: orderItems,
            subtotal,
            discountTotal,
            shippingFee,
            taxTotal,
            grandTotal,
            currency: 'TRY',
            paymentMethod,
            paymentStatus: 'pending',
            orderStatus: 'pending',
            status: 'pending',
            shippingStatus: 'not_shipped',
            shippingAddress,
            billingAddress,
            customerNote,
            stockReservationStatus: 'reserved'
          }], { session }).then((arr) => arr[0]);

          for (const it of orderItems) {
            await adjustProductStock({
              productId: it.productId,
              delta: -1 * coerceNumber(it.quantity, 0),
              movementType: 'RESERVE',
              reason: 'Order stock reserve',
              referenceType: 'ORDER',
              referenceId: toPlainId(orderId),
              actor: req.user,
              source: req.originalUrl,
              metadata: { orderNumber: createdOrder.orderNumber },
              req,
              session
            });
          }

          writeAdminAudit({
            req,
            action: 'ORDER_CREATE',
            entityType: 'Order',
            entityId: toPlainId(createdOrder._id),
            before: null,
            after: mapOrderForResponse(createdOrder),
            metadata: buildOrderAuditMetadata({ req, order: createdOrder, previousStatus: '', newStatus: 'pending' }),
            status: 201,
            session
          });
        });
        res.status(201).json({ message: 'Sipariş oluşturuldu', order: mapOrderForResponse(createdOrder) });
      } finally {
        await session.endSession();
      }
      return;
    }

    const orderItems = [];
    let subtotal = 0;
    let discountTotal = 0;
    for (const it of parsedItems) {
      const product = await Product.findById(it.productId).lean();
      if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });
      const stock = coerceNumber(product.stock, 0);
      if (stock < it.quantity) return res.status(409).json({ message: 'Stok yetersiz' });
      const unitPrice = coerceNumber(product.price, 0);
      const salePrice = product.salePrice === undefined ? undefined : coerceNumber(product.salePrice, unitPrice);
      const effective = salePrice !== undefined ? salePrice : unitPrice;
      const totalPrice = effective * it.quantity;
      subtotal += totalPrice;
      discountTotal += salePrice !== undefined ? Math.max(0, (unitPrice - effective) * it.quantity) : 0;
      orderItems.push({
        product: product._id,
        productId: product._id,
        name: asTrimmedString(product.name),
        sku: asTrimmedString(product.sku),
        stockCode: asTrimmedString(product.stockCode),
        oemCode: asTrimmedString(product.oemCode),
        oemCodes: Array.isArray(product.oemCodes) ? product.oemCodes : [],
        quantity: it.quantity,
        price: effective,
        unitPrice,
        salePrice: salePrice !== undefined ? effective : undefined,
        totalPrice,
        image: pickPrimaryImageUrl(product)
      });
    }

    const shippingFee = 0;
    const taxTotal = 0;
    const grandTotal = subtotal + shippingFee + taxTotal;

    const reserved = [];
    try {
      for (const it of orderItems) {
        await adjustProductStock({
          productId: it.productId,
          delta: -1 * coerceNumber(it.quantity, 0),
          movementType: 'RESERVE',
          reason: 'Order stock reserve',
          referenceType: 'ORDER',
          referenceId: toPlainId(orderId),
          actor: req.user,
          source: req.originalUrl,
          metadata: {},
          req
        });
        reserved.push({ productId: it.productId, quantity: it.quantity });
      }
    } catch (error) {
      for (const r of reserved) {
        await adjustProductStock({
          productId: r.productId,
          delta: coerceNumber(r.quantity, 0),
          movementType: 'RELEASE',
          reason: 'Order reserve rollback',
          referenceType: 'ORDER_RESERVE_ROLLBACK',
          referenceId: toPlainId(orderId),
          actor: req.user,
          source: req.originalUrl,
          metadata: { cause: error?.message || '' },
          req
        }).catch(() => { });
      }
      throw error;
    }

    let createdOrder = null;
    try {
      createdOrder = await Order.create({
        _id: orderId,
        orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        user: userId,
        userId,
        customerEmail,
        customerName,
        customerPhone,
        items: orderItems,
        subtotal,
        discountTotal,
        shippingFee,
        taxTotal,
        grandTotal,
        currency: 'TRY',
        paymentMethod,
        paymentStatus: 'pending',
        orderStatus: 'pending',
        status: 'pending',
        shippingStatus: 'not_shipped',
        shippingAddress,
        billingAddress,
        customerNote,
        stockReservationStatus: 'reserved'
      });
    } catch (error) {
      for (const r of reserved) {
        await adjustProductStock({
          productId: r.productId,
          delta: coerceNumber(r.quantity, 0),
          movementType: 'RELEASE',
          reason: 'Order create rollback',
          referenceType: 'ORDER_CREATE_ROLLBACK',
          referenceId: toPlainId(orderId),
          actor: req.user,
          source: req.originalUrl,
          metadata: { cause: error?.message || '' },
          req
        }).catch(() => { });
      }
      throw error;
    }

    writeAdminAudit({
      req,
      action: 'ORDER_CREATE',
      entityType: 'Order',
      entityId: toPlainId(createdOrder._id),
      before: null,
      after: mapOrderForResponse(createdOrder),
      metadata: buildOrderAuditMetadata({ req, order: createdOrder, previousStatus: '', newStatus: 'pending' }),
      status: 201
    });

    res.status(201).json({ message: 'Sipariş oluşturuldu', order: mapOrderForResponse(createdOrder) });
  } catch (error) {
    res.status(error?.statusCode || 500).json({ message: error?.message || 'Sipariş oluşturulamadı', error: error.message });
  }
});

app.post('/api/orders/:orderId/cancel', requireAuth, async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const order = mockOrders.find((o) => o._id === req.params.orderId);
      if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
      const ownerId = toPlainId(order.userId);
      if (ownerId && ownerId !== toPlainId(req.user?._id)) {
        return res.status(403).json({ message: 'Bu siparişe erişim yok' });
      }
      const currentStatus = asTrimmedString(order.orderStatus || order.status) || 'pending';
      if (currentStatus === 'cancelled') return res.status(409).json({ message: 'Sipariş zaten iptal' });
      if (currentStatus === 'shipped' || currentStatus === 'delivered') return res.status(409).json({ message: 'Kargoya verilen/teslim edilen sipariş iptal edilemez' });

      for (const item of Array.isArray(order.items) ? order.items : []) {
        const productId = extractRefId(item?.productId || item?.product);
        const qty = Math.floor(coerceNumber(item?.quantity, 0));
        if (!productId || qty < 1) continue;
        const product = mockProducts.find((p) => toPlainId(p?._id) === productId);
        if (!product) continue;
        const previousStock = coerceNumber(product.stock, 0);
        const nextStock = previousStock + qty;
        product.stock = nextStock;
        product.updatedAt = new Date();
        createMockInventoryMovement({
          product,
          previousStock,
          newStock: nextStock,
          movementType: 'RELEASE',
          reason: 'Order cancel stock release',
          referenceType: 'ORDER_CANCEL',
          referenceId: toPlainId(order._id),
          actor: req.user,
          source: req.originalUrl,
          metadata: { quantity: qty }
        });
      }

      order.orderStatus = 'cancelled';
      order.status = 'cancelled';
      return res.json({ message: 'Sipariş iptal edildi', order });
    }
    if (!ensureOrdersDbReady(res)) return;

    const useTx = await supportsMongoTransactions();
    if (useTx) {
      const session = await mongoose.startSession();
      try {
        let updatedOrder = null;
        await session.withTransaction(async () => {
          const order = await Order.findById(req.params.orderId).session(session);
          if (!order) {
            const e = new Error('Sipariş bulunamadı');
            e.statusCode = 404;
            throw e;
          }
          const ownerId = toPlainId(order.userId || order.user);
          if (ownerId !== toPlainId(req.user._id)) {
            const e = new Error('Bu siparişe erişim yok');
            e.statusCode = 403;
            throw e;
          }

          const currentStatus = asTrimmedString(order.orderStatus || order.status) || 'pending';
          if (currentStatus === 'cancelled') {
            const e = new Error('Sipariş zaten iptal');
            e.statusCode = 409;
            throw e;
          }
          if (currentStatus === 'shipped' || currentStatus === 'delivered') {
            const e = new Error('Kargoya verilen/teslim edilen sipariş iptal edilemez');
            e.statusCode = 409;
            throw e;
          }

          if (asTrimmedString(order.stockReservationStatus) === 'reserved') {
            for (const item of Array.isArray(order.items) ? order.items : []) {
              const productId = item.productId || item.product;
              const qty = Math.floor(coerceNumber(item.quantity, 0));
              if (!productId || qty < 1) continue;
              await adjustProductStock({
                productId,
                delta: qty,
                movementType: 'RELEASE',
                reason: 'Order cancel stock release',
                referenceType: 'ORDER_CANCEL',
                referenceId: toPlainId(order._id),
                actor: req.user,
                source: req.originalUrl,
                metadata: { orderNumber: order.orderNumber },
                req,
                session
              });
            }
            order.stockReservationStatus = 'released';
          }

          const previousStatus = currentStatus;
          order.orderStatus = 'cancelled';
          order.status = 'cancelled';
          updatedOrder = await order.save({ session });

          writeAdminAudit({
            req,
            action: 'ORDER_CANCEL',
            entityType: 'Order',
            entityId: toPlainId(order._id),
            before: null,
            after: mapOrderForResponse(updatedOrder),
            metadata: buildOrderAuditMetadata({ req, order: updatedOrder, previousStatus, newStatus: 'cancelled' }),
            status: 200,
            session
          });
        });

        res.json({ message: 'Sipariş iptal edildi', order: mapOrderForResponse(updatedOrder) });
      } finally {
        await session.endSession();
      }
      return;
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const ownerId = toPlainId(order.userId || order.user);
    if (ownerId !== toPlainId(req.user._id)) return res.status(403).json({ message: 'Bu siparişe erişim yok' });

    const currentStatus = asTrimmedString(order.orderStatus || order.status) || 'pending';
    if (currentStatus === 'cancelled') return res.status(409).json({ message: 'Sipariş zaten iptal' });
    if (currentStatus === 'shipped' || currentStatus === 'delivered') return res.status(409).json({ message: 'Kargoya verilen/teslim edilen sipariş iptal edilemez' });

    if (asTrimmedString(order.stockReservationStatus) === 'reserved') {
      const released = [];
      try {
        for (const item of Array.isArray(order.items) ? order.items : []) {
          const productId = item.productId || item.product;
          const qty = Math.floor(coerceNumber(item.quantity, 0));
          if (!productId || qty < 1) continue;
          await adjustProductStock({
            productId,
            delta: qty,
            movementType: 'RELEASE',
            reason: 'Order cancel stock release',
            referenceType: 'ORDER_CANCEL',
            referenceId: toPlainId(order._id),
            actor: req.user,
            source: req.originalUrl,
            metadata: { orderNumber: order.orderNumber },
            req
          });
          released.push({ productId, qty });
        }
      } catch (error) {
        for (const r of released) {
          await adjustProductStock({
            productId: r.productId,
            delta: -1 * coerceNumber(r.qty, 0),
            movementType: 'RESERVE',
            reason: 'Order cancel rollback',
            referenceType: 'ORDER_CANCEL_ROLLBACK',
            referenceId: toPlainId(order._id),
            actor: req.user,
            source: req.originalUrl,
            metadata: { cause: error?.message || '' },
            req
          }).catch(() => { });
        }
        throw error;
      }
      order.stockReservationStatus = 'released';
    }

    const previousStatus = currentStatus;
    order.orderStatus = 'cancelled';
    order.status = 'cancelled';
    const saved = await order.save();
    writeAdminAudit({
      req,
      action: 'ORDER_CANCEL',
      entityType: 'Order',
      entityId: toPlainId(order._id),
      before: null,
      after: mapOrderForResponse(saved),
      metadata: buildOrderAuditMetadata({ req, order: saved, previousStatus, newStatus: 'cancelled' }),
      status: 200
    });
    res.json({ message: 'Sipariş iptal edildi', order: mapOrderForResponse(saved) });
  } catch (error) {
    res.status(error?.statusCode || 500).json({ message: error?.message || 'Sipariş iptal edilemedi', error: error.message });
  }
});

app.use('/api/admin', requireAdmin);
app.use('/api/shipping', requireAdmin);
app.use('/api/exports', requireAdmin);
app.use('/api/import', requireAdmin);

// Admin routes
app.get('/api/admin/dashboard', async (req, res) => {
  try {
    reportDebug('C', 'admin dashboard entry', { demoMode: isDemoMode(), dbReady: isDbReady(), userRole: req.user?.role || null });
    if (shouldUseDemoOrdersFallback()) {
      const totalSales = mockOrders.reduce((sum, order) => sum + order.total, 0);
      reportDebug('C', 'admin dashboard demo responding', { totalProducts: mockProducts.length, totalOrders: mockOrders.length, totalUsers: mockUsers.length });
      return res.json({
        stats: {
          totalProducts: mockProducts.length,
          totalOrders: mockOrders.length,
          totalUsers: mockUsers.length,
          totalSales,
          lowStockProducts: mockProducts.filter((p) => p.stock <= 5).length
        },
        recentOrders: mockOrders.slice(-5),
        topProducts: mockProducts.filter((p) => p.isFeatured),
        salesChart: [
          { date: '2024-01-01', sales: 1200 },
          { date: '2024-01-02', sales: 1500 },
          { date: '2024-01-03', sales: 1800 },
          { date: '2024-01-04', sales: 2100 },
          { date: '2024-01-05', sales: 1900 }
        ]
      });
    }
    if (!ensureOrdersDbReady(res)) return;
    const [totalProducts, totalOrders, totalUsers, lowStockProducts, revenueAgg, recentOrders, topProducts] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.aggregate([{ $group: { _id: null, totalSales: { $sum: '$grandTotal' } } }]),
      Order.find({}).sort({ createdAt: -1, _id: -1 }).limit(5).lean(),
      Product.find({ isFeatured: true }).sort({ updatedAt: -1, _id: -1 }).limit(8).lean()
    ]);
    const totalSales = coerceNumber(revenueAgg?.[0]?.totalSales, 0);
    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalSales,
        lowStockProducts
      },
      recentOrders: recentOrders.map(mapOrderForResponse),
      topProducts: topProducts.map(mapProductForPublic),
      salesChart: []
    });
  } catch (error) {
    res.status(500).json({ message: 'Dashboard alınamadı', error: error.message });
  }
});

app.get('/api/admin/audit-logs', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit || '50', 10)));
    const skip = (page - 1) * limit;

    const query = {};
    const action = String(req.query.action || '').trim();
    const entityType = String(req.query.entityType || '').trim();
    const userEmail = String(req.query.userEmail || '').trim();
    const q = String(req.query.q || '').trim();
    const severity = String(req.query.severity || '').trim();

    if (action) query.action = action;
    if (entityType) query.entityType = entityType;
    if (userEmail) query.userEmail = { $regex: userEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (severity && severity !== 'all') query.severity = severity;

    const from = req.query.from ? new Date(String(req.query.from)) : null;
    const to = req.query.to ? new Date(String(req.query.to)) : null;
    if (from && !Number.isNaN(from.getTime())) query.createdAt = { ...(query.createdAt || {}), $gte: from };
    if (to && !Number.isNaN(to.getTime())) query.createdAt = { ...(query.createdAt || {}), $lte: to };

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { action: { $regex: escaped, $options: 'i' } },
        { entityType: { $regex: escaped, $options: 'i' } },
        { entityId: { $regex: escaped, $options: 'i' } },
        { userEmail: { $regex: escaped, $options: 'i' } },
        { path: { $regex: escaped, $options: 'i' } }
      ];
    }

    if (isDemoMode() || !isDbReady()) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const logs = inMemoryAuditLogs
        .filter((log) => (severity && severity !== 'all' ? log.severity === severity : true))
        .filter((log) => {
          if (!q) return true;
          return [
            log.action,
            log.entityType,
            log.entityId,
            log.userEmail,
            log.path
          ].join(' ').match(new RegExp(escaped, 'i'));
        })
        .slice(skip, skip + limit);

      return res.json({
        logs,
        total: logs.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(logs.length / limit))
      });
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query).select('-before -after').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(query)
    ]);

    res.json({
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Audit log listesi alınamadı', error: error.message });
  }
});

app.get('/api/admin/audit-logs/:id', async (req, res) => {
  try {
    if (isDemoMode() || !isDbReady()) {
      const doc = inMemoryAuditLogs.find((item) => String(item._id) === String(req.params.id));
      if (!doc) return res.status(404).json({ message: 'Audit log bulunamadi' });
      return res.json(doc);
    }
    const log = await AuditLog.findById(req.params.id).lean();
    if (!log) return res.status(404).json({ message: 'Audit kaydı bulunamadı' });
    res.json(log);
  } catch (error) {
    res.status(500).json({ message: 'Audit kaydı alınamadı', error: error.message });
  }
});

app.get('/api/admin/products', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const products = [...mockProducts]
        .sort((a, b) => new Date(b?.updatedAt || b?.createdAt || 0) - new Date(a?.updatedAt || a?.createdAt || 0))
        .map(mapProductForAdmin);
      return res.json({ products, total: products.length });
    }
    const products = (await fetchPersistedProducts()).map(mapProductForAdmin);
    res.json({ products, total: products.length });
  } catch (error) {
    res.status(500).json({ message: 'Ürün listesi alınamadı', error: error.message });
  }
});

app.post('/api/admin/products', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const payload = buildMockProductPayload(req.body);
      mockProducts.unshift(payload);
      if (coerceNumber(payload.stock, 0) !== 0) {
        createMockInventoryMovement({
          product: payload,
          previousStock: 0,
          newStock: payload.stock,
          movementType: 'INITIAL',
          reason: 'Admin product create initial stock',
          referenceType: 'PRODUCT_CREATE',
          referenceId: String(payload._id),
          actor: req.user,
          source: req.originalUrl,
          metadata: { requestFields: Object.keys(req.body || {}) }
        });
      }
      const mapped = mapProductForAdmin(payload);
      writeAdminAudit({
        req,
        action: 'PRODUCT_CREATE',
        entityType: 'Product',
        entityId: mapped._id,
        before: null,
        after: mapped,
        status: 201
      });
      return res.status(201).json({ message: 'Ürün eklendi', product: mapped });
    }
    const payload = await buildProductPayload(req.body);
    const created = await Product.create(payload);
    try {
      await createInitialStockMovement({
        product: created,
        movementType: 'INITIAL',
        reason: 'Admin product create initial stock',
        referenceType: 'PRODUCT_CREATE',
        referenceId: String(created._id),
        actor: req.user,
        source: req.originalUrl,
        metadata: { requestFields: Object.keys(req.body || {}) },
        req
      });
    } catch (error) {
      await Product.findByIdAndDelete(created._id).catch(() => { });
      throw error;
    }
    const product = await Product.findById(created._id).populate('category').populate('brand').lean();
    const mapped = mapProductForAdmin(product);
    writeAdminAudit({
      req,
      action: 'PRODUCT_CREATE',
      entityType: 'Product',
      entityId: mapped._id,
      before: null,
      after: mapped,
      status: 201
    });
    res.status(201).json({ message: 'Ürün eklendi', product: mapped });
  } catch (error) {
    res.status(error?.statusCode || 500).json({ message: error?.message || 'Ürün eklenemedi', error: error.message });
  }
});

app.put('/api/admin/products/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockProducts.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Ürün bulunamadı' });
      const existing = mockProducts[index];
      const before = mapProductForAdmin(existing);
      const payload = buildMockProductPayload(req.body, existing);
      const previousStock = coerceNumber(existing.stock, 0);
      const nextStock = coerceNumber(payload.stock, previousStock);
      mockProducts[index] = payload;
      if (nextStock !== previousStock) {
        createMockInventoryMovement({
          product: payload,
          previousStock,
          newStock: nextStock,
          movementType: 'ADJUSTMENT',
          reason: 'Admin stock update',
          referenceType: 'PRODUCT_UPDATE',
          referenceId: req.params.id,
          actor: req.user,
          source: req.originalUrl,
          metadata: { requestFields: Object.keys(req.body || {}) }
        });
      }
      const mapped = mapProductForAdmin(payload);
      writeAdminAudit({
        req,
        action: 'PRODUCT_UPDATE',
        entityType: 'Product',
        entityId: req.params.id,
        before,
        after: mapped,
        status: 200
      });
      return res.json({ message: 'Ürün güncellendi', product: mapped });
    }
    const existing = await Product.findById(req.params.id).populate('category').populate('brand');
    if (!existing) return res.status(404).json({ message: 'Ürün bulunamadı' });
    const before = mapProductForAdmin(existing.toObject({ depopulate: false }));
    const payload = await buildProductPayload(req.body, existing.toObject({ depopulate: false }));
    const previousStock = coerceNumber(existing.stock, 0);
    const nextStock = coerceNumber(payload.stock, previousStock);
    const nonStockPayload = { ...payload };
    delete nonStockPayload.stock;
    await Product.findByIdAndUpdate(req.params.id, nonStockPayload, { runValidators: true });
    if (nextStock !== previousStock) {
      await adjustProductStock({
        productId: req.params.id,
        newStock: nextStock,
        movementType: 'ADJUSTMENT',
        reason: 'Admin stock update',
        referenceType: 'PRODUCT_UPDATE',
        referenceId: req.params.id,
        actor: req.user,
        source: req.originalUrl,
        metadata: { requestFields: Object.keys(req.body || {}) },
        req
      });
    }
    const updated = await Product.findById(req.params.id).populate('category').populate('brand').lean();
    const mapped = mapProductForAdmin(updated);
    writeAdminAudit({
      req,
      action: 'PRODUCT_UPDATE',
      entityType: 'Product',
      entityId: req.params.id,
      before,
      after: mapped,
      status: 200
    });
    res.json({ message: 'Ürün güncellendi', product: mapped });
  } catch (error) {
    res.status(error?.statusCode || 500).json({ message: error?.message || 'Ürün güncellenemedi', error: error.message });
  }
});

app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockProducts.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Ürün bulunamadı' });
      const [removed] = mockProducts.splice(index, 1);
      writeAdminAudit({
        req,
        action: 'PRODUCT_DELETE',
        entityType: 'Product',
        entityId: req.params.id,
        before: mapProductForAdmin(removed),
        after: null,
        status: 200
      });
      return res.json({ message: 'Ürün silindi' });
    }
    const existing = await Product.findById(req.params.id).populate('category').populate('brand').lean();
    if (!existing) return res.status(404).json({ message: 'Ürün bulunamadı' });
    await Product.findByIdAndDelete(req.params.id);
    writeAdminAudit({
      req,
      action: 'PRODUCT_DELETE',
      entityType: 'Product',
      entityId: req.params.id,
      before: mapProductForAdmin(existing),
      after: null,
      status: 200
    });
    res.json({ message: 'Ürün silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Ürün silinemedi', error: error.message });
  }
});

app.get('/api/admin/products/:id/stock-movements', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const skip = (page - 1) * limit;
    const query = { productId: req.params.id };
    const movementType = asTrimmedString(req.query.movementType);
    const dateFrom = req.query.dateFrom ? new Date(String(req.query.dateFrom)) : null;
    const dateTo = req.query.dateTo ? new Date(String(req.query.dateTo)) : null;

    if (movementType) query.movementType = movementType;
    if (dateFrom && !Number.isNaN(dateFrom.getTime())) query.createdAt = { ...(query.createdAt || {}), $gte: dateFrom };
    if (dateTo && !Number.isNaN(dateTo.getTime())) query.createdAt = { ...(query.createdAt || {}), $lte: dateTo };

    if (await shouldUseDemoCatalogFallback()) {
      const movements = inMemoryInventoryLedger
        .filter((item) => String(item?.productId) === String(req.params.id))
        .filter((item) => (query.movementType ? item.movementType === query.movementType : true))
        .filter((item) => {
          if (!query.createdAt) return true;
          const createdAt = new Date(item.createdAt);
          if (query.createdAt.$gte && createdAt < query.createdAt.$gte) return false;
          if (query.createdAt.$lte && createdAt > query.createdAt.$lte) return false;
          return true;
        })
        .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
      const total = movements.length;
      return res.json({
        movements: movements.slice(skip, skip + limit),
        total,
        page,
        pages: Math.ceil(total / limit)
      });
    }

    const [movements, total] = await Promise.all([
      InventoryLedger.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
      InventoryLedger.countDocuments(query)
    ]);

    res.json({
      movements,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Stok hareketleri alınamadı', error: error.message });
  }
});

app.post('/api/admin/products/:id/stock-adjustment', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const mode = asTrimmedString(req.body?.mode || 'delta').toLowerCase();
    const reason = asTrimmedString(req.body?.reason) || 'Manual stock adjustment';
    const hasQuantity = req.body?.quantity !== undefined;
    const hasNewStock = req.body?.newStock !== undefined;

    if (mode === 'set' && !hasNewStock) {
      return res.status(400).json({ message: 'set modu için newStock zorunlu' });
    }
    if (mode === 'delta' && !hasQuantity) {
      return res.status(400).json({ message: 'delta modu için quantity zorunlu' });
    }

    if (await shouldUseDemoCatalogFallback()) {
      const index = mockProducts.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Ürün bulunamadı' });
      const current = mockProducts[index];
      const previousStock = coerceNumber(current.stock, 0);
      const nextStock = mode === 'set'
        ? coerceNumber(req.body.newStock, previousStock)
        : Math.max(0, previousStock + coerceNumber(req.body.quantity, 0));
      mockProducts[index] = {
        ...current,
        stock: nextStock,
        updatedAt: new Date()
      };
      const movement = createMockInventoryMovement({
        product: mockProducts[index],
        previousStock,
        newStock: nextStock,
        movementType: 'ADJUSTMENT',
        reason,
        referenceType: 'MANUAL_STOCK_ADJUSTMENT',
        referenceId: req.params.id,
        actor: req.user,
        source: req.originalUrl,
        metadata: {
          mode,
          quantity: hasQuantity ? coerceNumber(req.body.quantity, 0) : undefined,
          requestedNewStock: hasNewStock ? coerceNumber(req.body.newStock, 0) : undefined
        }
      });
      writeAdminAudit({
        req,
        action: 'STOCK_ADJUSTMENT',
        entityType: 'InventoryLedger',
        entityId: req.params.id,
        before: { stock: previousStock },
        after: { stock: nextStock },
        metadata: movement.metadata,
        status: 200
      });
      return res.json({
        message: 'Stok güncellendi',
        product: mapProductForAdmin(mockProducts[index]),
        movement
      });
    }

    const result = await adjustProductStock({
      productId: req.params.id,
      newStock: mode === 'set' ? req.body.newStock : undefined,
      delta: mode === 'delta' ? req.body.quantity : undefined,
      movementType: 'ADJUSTMENT',
      reason,
      referenceType: 'MANUAL_STOCK_ADJUSTMENT',
      referenceId: req.params.id,
      actor: req.user,
      source: req.originalUrl,
      metadata: {
        mode,
        quantity: hasQuantity ? coerceNumber(req.body.quantity, 0) : undefined,
        requestedNewStock: hasNewStock ? coerceNumber(req.body.newStock, 0) : undefined
      },
      req
    });

    const product = await Product.findById(req.params.id).populate('category').populate('brand').lean();
    res.json({
      message: 'Stok güncellendi',
      product: mapProductForAdmin(product),
      movement: result.movement
    });
  } catch (error) {
    res.status(error?.statusCode || 500).json({ message: error?.message || 'Stok güncellenemedi', error: error.message });
  }
});

app.post('/api/admin/products/bulk-import', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const items = req?.body?.products || req?.body?.items || req?.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'products dizisi bekleniyor' });
    }

    if (await shouldUseDemoCatalogFallback()) {
      const createdIds = [];
      let stockLedgerCount = 0;
      for (const item of items) {
        if (!item || !item.name) continue;
        const payload = buildMockProductPayload(item);
        mockProducts.unshift(payload);
        if (coerceNumber(payload.stock, 0) !== 0) {
          createMockInventoryMovement({
            product: payload,
            previousStock: 0,
            newStock: payload.stock,
            movementType: 'IMPORT',
            reason: 'Bulk import initial stock',
            referenceType: 'PRODUCT_IMPORT_BULK',
            referenceId: 'bulk-import',
            actor: req.user,
            source: req.originalUrl,
            metadata: { fields: Object.keys(item || {}) }
          });
          stockLedgerCount += 1;
        }
        createdIds.push(String(payload._id));
      }

      res.json({ message: 'Toplu urun ice aktarimi tamamlandi', created: createdIds.length });
      writeAdminAudit({
        req,
        action: 'PRODUCT_IMPORT_BULK',
        entityType: 'Product',
        entityId: 'bulk-import',
        before: null,
        after: null,
        metadata: { created: createdIds.length, ids: createdIds, fields: collectPayloadFields(items), stockLedgerCount },
        status: 200
      });
      return;
    }

    const createdIds = [];
    let stockLedgerCount = 0;
    for (const item of items) {
      if (!item || !item.name) continue;
      const payload = await buildProductPayload(item);
      const created = await Product.create(payload);
      try {
        const stockResult = await createInitialStockMovement({
          product: created,
          movementType: 'IMPORT',
          reason: 'Bulk import initial stock',
          referenceType: 'PRODUCT_IMPORT_BULK',
          referenceId: 'bulk-import',
          actor: req.user,
          source: req.originalUrl,
          metadata: { fields: Object.keys(item || {}) },
          req
        });
        if (stockResult.changed) stockLedgerCount += 1;
      } catch (error) {
        await Product.findByIdAndDelete(created._id).catch(() => { });
        throw error;
      }
      createdIds.push(String(created._id));
    }

    res.json({ message: 'Toplu urun ice aktarimi tamamlandi', created: createdIds.length });
    writeAdminAudit({
      req,
      action: 'PRODUCT_IMPORT_BULK',
      entityType: 'Product',
      entityId: 'bulk-import',
      before: null,
      after: null,
      metadata: { created: createdIds.length, ids: createdIds, fields: collectPayloadFields(items), stockLedgerCount },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Toplu ürün içe aktarımı başarısız', error: error.message });
  }
});

app.post('/api/admin/products/bulk-update', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const items = req?.body?.products || req?.body?.items || req?.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'products dizisi bekleniyor' });
    }

    if (await shouldUseDemoCatalogFallback()) {
      let updated = 0;
      let stockAdjusted = 0;
      for (const patch of items) {
        const id = patch?._id || patch?.id;
        if (!id) continue;
        const index = mockProducts.findIndex((item) => String(item?._id) === String(id));
        if (index === -1) continue;
        const existing = mockProducts[index];
        const payload = buildMockProductPayload(patch, existing);
        const previousStock = coerceNumber(existing.stock, 0);
        const nextStock = coerceNumber(payload.stock, previousStock);
        mockProducts[index] = payload;
        if (nextStock !== previousStock) {
          createMockInventoryMovement({
            product: payload,
            previousStock,
            newStock: nextStock,
            movementType: 'BULK_UPDATE',
            reason: 'Bulk update stock change',
            referenceType: 'PRODUCT_BULK_UPDATE',
            referenceId: 'bulk-update',
            actor: req.user,
            source: req.originalUrl,
            metadata: { fields: Object.keys(patch || {}) }
          });
          stockAdjusted += 1;
        }
        updated += 1;
      }

      res.json({ message: 'Toplu urun guncelleme tamamlandi', updated });
      writeAdminAudit({
        req,
        action: 'PRODUCT_UPDATE_BULK',
        entityType: 'Product',
        entityId: 'bulk-update',
        before: null,
        after: null,
        metadata: { updated, fields: collectPayloadFields(items), stockAdjusted },
        status: 200
      });
      return;
    }

    let updated = 0;
    let stockAdjusted = 0;
    for (const patch of items) {
      const id = patch?._id || patch?.id;
      if (!id) continue;
      const existing = await Product.findById(id).populate('category').populate('brand');
      if (!existing) continue;
      const payload = await buildProductPayload(patch, existing.toObject({ depopulate: false }));
      const previousStock = coerceNumber(existing.stock, 0);
      const nextStock = coerceNumber(payload.stock, previousStock);
      const nonStockPayload = { ...payload };
      delete nonStockPayload.stock;
      await Product.findByIdAndUpdate(id, nonStockPayload, { runValidators: true });
      if (nextStock !== previousStock) {
        await adjustProductStock({
          productId: id,
          newStock: nextStock,
          movementType: 'BULK_UPDATE',
          reason: 'Bulk update stock change',
          referenceType: 'PRODUCT_BULK_UPDATE',
          referenceId: 'bulk-update',
          actor: req.user,
          source: req.originalUrl,
          metadata: { fields: Object.keys(patch || {}) },
          req
        });
        stockAdjusted += 1;
      }
      updated += 1;
    }

    res.json({ message: 'Toplu urun guncelleme tamamlandi', updated });
    writeAdminAudit({
      req,
      action: 'PRODUCT_UPDATE_BULK',
      entityType: 'Product',
      entityId: 'bulk-update',
      before: null,
      after: null,
      metadata: { updated, fields: collectPayloadFields(items), stockAdjusted },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Toplu ürün güncelleme başarısız', error: error.message });
  }
});

app.get('/api/exports/products.xml', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const products = (await shouldUseDemoCatalogFallback())
      ? mockProducts.map(mapProductForAdmin)
      : (await fetchPersistedProducts()).map(mapProductForAdmin);
    const items = products.map((p) => {
      const salePrice = p.salePrice ?? '';
      const oemCodes = Array.isArray(p.oemCodes) ? p.oemCodes.join(',') : '';
      const seoKeywords = Array.isArray(p.seoKeywords) ? p.seoKeywords.join(',') : '';
      return [
        '  <product>',
        `    <id>${xmlEscape(p._id)}</id>`,
        `    <name>${xmlEscape(p.name || '')}</name>`,
        `    <brand>${xmlEscape(p.brand || '')}</brand>`,
        `    <category>${xmlEscape(p.category || '')}</category>`,
        `    <sku>${xmlEscape(p.sku || '')}</sku>`,
        `    <stockCode>${xmlEscape(p.stockCode || '')}</stockCode>`,
        `    <supplierCode>${xmlEscape(p.supplierCode || '')}</supplierCode>`,
        `    <supplierName>${xmlEscape(p.supplierName || '')}</supplierName>`,
        `    <oemCode>${xmlEscape(p.oemCode || '')}</oemCode>`,
        `    <oemCodes>${xmlEscape(oemCodes)}</oemCodes>`,
        `    <description>${xmlEscape(p.description || '')}</description>`,
        `    <price>${xmlEscape(p.price ?? 0)}</price>`,
        `    <salePrice>${xmlEscape(salePrice)}</salePrice>`,
        `    <stock>${xmlEscape(p.stock ?? 0)}</stock>`,
        `    <status>${xmlEscape(p.status || 'active')}</status>`,
        `    <image>${xmlEscape(p.image || '')}</image>`,
        `    <qualityType>${xmlEscape(p.qualityType || 'AFTERMARKET')}</qualityType>`,
        `    <partType>${xmlEscape(p.partType || '')}</partType>`,
        `    <warrantyNote>${xmlEscape(p.warrantyNote || '')}</warrantyNote>`,
        `    <slug>${xmlEscape(p.slug || '')}</slug>`,
        `    <seoTitle>${xmlEscape(p.seoTitle || '')}</seoTitle>`,
        `    <seoDescription>${xmlEscape(p.seoDescription || '')}</seoDescription>`,
        `    <seoKeywords>${xmlEscape(seoKeywords)}</seoKeywords>`,
        '  </product>'
      ].join('\n');
    }).join('\n');

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<products>',
      items,
      '</products>'
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(xml);
    writeAdminAudit({
      req,
      action: 'PRODUCT_EXPORT_XML',
      entityType: 'Export',
      entityId: 'products.xml',
      before: null,
      after: null,
      metadata: { count: products.length },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Ürün XML export başarısız', error: error.message });
  }
});

app.post('/api/import/products.xml', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const xml = req?.body?.xml;
    if (!xml || typeof xml !== 'string') {
      return res.status(400).json({ message: 'XML bekleniyor' });
    }

    const blocks = String(xml).match(/<product>([\s\S]*?)<\/product>/gi) || [];
    if (!blocks.length) {
      return res.status(400).json({ message: 'XML icinde <product> bulunamadi' });
    }

    const importedIds = [];
    let updatedCount = 0;
    let stockLedgerCount = 0;
    const useDemoFallback = await shouldUseDemoCatalogFallback();
    for (const block of blocks) {
      const name = extractXmlTag(block, 'name');
      if (!name) continue;
      const xmlInput = {
        name,
        brand: extractXmlTag(block, 'brand'),
        category: extractXmlTag(block, 'category'),
        sku: extractXmlTag(block, 'sku'),
        stockCode: extractXmlTag(block, 'stockCode'),
        supplierCode: extractXmlTag(block, 'supplierCode'),
        supplierName: extractXmlTag(block, 'supplierName'),
        oemCode: extractXmlTag(block, 'oemCode'),
        oemCodes: extractXmlTag(block, 'oemCodes'),
        description: extractXmlTag(block, 'description'),
        image: extractXmlTag(block, 'image'),
        price: parseFloat(extractXmlTag(block, 'price') || '0'),
        salePrice: extractXmlTag(block, 'salePrice'),
        stock: parseInt(extractXmlTag(block, 'stock') || '0', 10),
        status: extractXmlTag(block, 'status') || 'active',
        qualityType: extractXmlTag(block, 'qualityType'),
        partType: extractXmlTag(block, 'partType'),
        warrantyNote: extractXmlTag(block, 'warrantyNote'),
        slug: extractXmlTag(block, 'slug'),
        seoTitle: extractXmlTag(block, 'seoTitle'),
        seoDescription: extractXmlTag(block, 'seoDescription'),
        seoKeywords: extractXmlTag(block, 'seoKeywords')
      };
      const lookupSku = asTrimmedString(xmlInput.sku);
      const lookupStockCode = asTrimmedString(xmlInput.stockCode);
      if (useDemoFallback) {
        const existingIndex = mockProducts.findIndex((item) => (
          (lookupSku && String(item?.sku || '') === lookupSku) ||
          (lookupStockCode && String(item?.stockCode || '') === lookupStockCode)
        ));

        if (existingIndex !== -1) {
          const existing = mockProducts[existingIndex];
          const payload = buildMockProductPayload(xmlInput, existing);
          const previousStock = coerceNumber(existing.stock, 0);
          const nextStock = coerceNumber(payload.stock, previousStock);
          mockProducts[existingIndex] = payload;
          if (nextStock !== previousStock) {
            createMockInventoryMovement({
              product: payload,
              previousStock,
              newStock: nextStock,
              movementType: 'XML_IMPORT',
              reason: 'XML import stock sync',
              referenceType: 'PRODUCT_XML_IMPORT',
              referenceId: 'products.xml',
              actor: req.user,
              source: req.originalUrl,
              metadata: { sku: lookupSku, stockCode: lookupStockCode }
            });
            stockLedgerCount += 1;
          }
          importedIds.push(String(existing._id));
          updatedCount += 1;
          continue;
        }

        const payload = buildMockProductPayload(xmlInput);
        mockProducts.unshift(payload);
        if (coerceNumber(payload.stock, 0) !== 0) {
          createMockInventoryMovement({
            product: payload,
            previousStock: 0,
            newStock: payload.stock,
            movementType: 'XML_IMPORT',
            reason: 'XML import initial stock',
            referenceType: 'PRODUCT_XML_IMPORT',
            referenceId: 'products.xml',
            actor: req.user,
            source: req.originalUrl,
            metadata: { sku: lookupSku, stockCode: lookupStockCode }
          });
          stockLedgerCount += 1;
        }
        importedIds.push(String(payload._id));
        continue;
      }

      const existing = await Product.findOne(
        lookupSku ? { sku: lookupSku } : (lookupStockCode ? { stockCode: lookupStockCode } : null)
      ).populate('category').populate('brand');

      if (existing) {
        const payload = await buildProductPayload(xmlInput, existing.toObject({ depopulate: false }));
        const previousStock = coerceNumber(existing.stock, 0);
        const nextStock = coerceNumber(payload.stock, previousStock);
        const nonStockPayload = { ...payload };
        delete nonStockPayload.stock;
        await Product.findByIdAndUpdate(existing._id, nonStockPayload, { runValidators: true });
        if (nextStock !== previousStock) {
          await adjustProductStock({
            productId: existing._id,
            newStock: nextStock,
            movementType: 'XML_IMPORT',
            reason: 'XML import stock sync',
            referenceType: 'PRODUCT_XML_IMPORT',
            referenceId: 'products.xml',
            actor: req.user,
            source: req.originalUrl,
            metadata: { sku: lookupSku, stockCode: lookupStockCode },
            req
          });
          stockLedgerCount += 1;
        }
        importedIds.push(String(existing._id));
        updatedCount += 1;
        continue;
      }

      const payload = await buildProductPayload(xmlInput);
      const created = await Product.create(payload);
      try {
        const stockResult = await createInitialStockMovement({
          product: created,
          movementType: 'XML_IMPORT',
          reason: 'XML import initial stock',
          referenceType: 'PRODUCT_XML_IMPORT',
          referenceId: 'products.xml',
          actor: req.user,
          source: req.originalUrl,
          metadata: { sku: lookupSku, stockCode: lookupStockCode },
          req
        });
        if (stockResult.changed) stockLedgerCount += 1;
      } catch (error) {
        await Product.findByIdAndDelete(created._id).catch(() => { });
        throw error;
      }
      importedIds.push(String(created._id));
    }

    res.json({ message: 'XML import tamamlandi', imported: importedIds.length, updated: updatedCount });
    writeAdminAudit({
      req,
      action: 'PRODUCT_IMPORT_XML',
      entityType: 'Import',
      entityId: 'products.xml',
      before: null,
      after: null,
      metadata: { imported: importedIds.length, updated: updatedCount, ids: importedIds, stockLedgerCount },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'XML import başarısız', error: error.message });
  }
});

app.get('/api/admin/orders', async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      return res.json({ orders: mockOrders, total: mockOrders.length, page: 1, pages: 1 });
    }
    if (!ensureOrdersDbReady(res)) return;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const skip = (page - 1) * limit;
    const orderStatus = asTrimmedString(req.query.orderStatus);
    const paymentStatus = asTrimmedString(req.query.paymentStatus);
    const search = asTrimmedString(req.query.search || req.query.q);

    const and = [];
    if (orderStatus) and.push({ $or: [{ orderStatus }, { status: orderStatus }] });
    if (paymentStatus) and.push({ paymentStatus });
    if (search) {
      const escaped = escapeRegex(search);
      const rx = { $regex: escaped, $options: 'i' };
      and.push({ $or: [{ orderNumber: rx }, { customerEmail: rx }, { customerName: rx }] });
    }
    const query = and.length ? { $and: and } : {};

    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(query)
    ]);

    res.json({ orders: orders.map(mapOrderForResponse), total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Sipariş listesi alınamadı', error: error.message });
  }
});

app.get('/api/admin/orders/:id', async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const order = mockOrders.find((o) => o._id === req.params.id);
      if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
      return res.json(order);
    }
    if (!ensureOrdersDbReady(res)) return;
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    res.json(mapOrderForResponse(order));
  } catch (error) {
    res.status(500).json({ message: 'Sipariş alınamadı', error: error.message });
  }
});

app.put('/api/admin/orders/:id/status', async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      const order = mockOrders.find((o) => o._id === req.params.id);
      if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
      if (typeof req?.body?.status === 'string') order.status = req.body.status;
      return res.json({ message: 'Sipariş durumu güncellendi', order });
    }
    if (!ensureOrdersDbReady(res)) return;
    const desired = asTrimmedString(req.body?.orderStatus || req.body?.status).toLowerCase();
    const allowed = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'returned'];
    if (!desired || !allowed.includes(desired)) return res.status(400).json({ message: 'Geçersiz orderStatus' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const previousStatus = asTrimmedString(order.orderStatus || order.status) || 'pending';
    if (!validateOrderStatusTransition(previousStatus, desired)) {
      return res.status(400).json({ message: `Status geçişi izinli değil (${previousStatus} -> ${desired})` });
    }
    const before = mapOrderForResponse(order);
    order.orderStatus = desired;
    order.status = desired;
    const saved = await order.save();
    writeAdminAudit({
      req,
      action: 'ORDER_STATUS_UPDATE',
      entityType: 'Order',
      entityId: toPlainId(order._id),
      before,
      after: mapOrderForResponse(saved),
      metadata: buildOrderAuditMetadata({ req, order: saved, previousStatus, newStatus: desired }),
      status: 200
    });
    res.json({ message: 'Sipariş durumu güncellendi', order: mapOrderForResponse(saved) });
  } catch (error) {
    res.status(500).json({ message: 'Sipariş durumu güncellenemedi', error: error.message });
  }
});

app.put('/api/admin/orders/:id/payment-status', async (req, res) => {
  try {
    if (!ensureOrdersDbReady(res)) return;
    const desired = asTrimmedString(req.body?.paymentStatus).toLowerCase();
    const allowed = ['pending', 'paid', 'failed', 'refunded'];
    if (!desired || !allowed.includes(desired)) return res.status(400).json({ message: 'Geçersiz paymentStatus' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const previousPaymentStatus = asTrimmedString(order.paymentStatus) || 'pending';
    const before = mapOrderForResponse(order);
    order.paymentStatus = desired;
    const saved = await order.save();
    writeAdminAudit({
      req,
      action: 'PAYMENT_STATUS_UPDATE',
      entityType: 'Order',
      entityId: toPlainId(order._id),
      before,
      after: mapOrderForResponse(saved),
      metadata: buildOrderAuditMetadata({ req, order: saved, previousPaymentStatus, newPaymentStatus: desired }),
      status: 200
    });
    res.json({ message: 'Ödeme durumu güncellendi', order: mapOrderForResponse(saved) });
  } catch (error) {
    res.status(500).json({ message: 'Ödeme durumu güncellenemedi', error: error.message });
  }
});

app.put('/api/admin/orders/:id/shipping', async (req, res) => {
  try {
    if (!ensureOrdersDbReady(res)) return;
    const desiredStatus = asTrimmedString(req.body?.shippingStatus).toLowerCase();
    const allowed = ['not_shipped', 'preparing', 'shipped', 'delivered'];
    if (desiredStatus && !allowed.includes(desiredStatus)) return res.status(400).json({ message: 'Geçersiz shippingStatus' });
    const cargoCompany = asTrimmedString(req.body?.cargoCompany);
    const trackingNumber = asTrimmedString(req.body?.trackingNumber);
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const previousShippingStatus = asTrimmedString(order.shippingStatus) || 'not_shipped';
    const before = mapOrderForResponse(order);
    if (desiredStatus) order.shippingStatus = desiredStatus;
    if (cargoCompany) order.cargoCompany = cargoCompany;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    const saved = await order.save();
    writeAdminAudit({
      req,
      action: 'ORDER_SHIPPING_UPDATE',
      entityType: 'Order',
      entityId: toPlainId(order._id),
      before,
      after: mapOrderForResponse(saved),
      metadata: buildOrderAuditMetadata({ req, order: saved, previousShippingStatus, newShippingStatus: desiredStatus || previousShippingStatus }),
      status: 200
    });
    res.json({ message: 'Kargo bilgisi güncellendi', order: mapOrderForResponse(saved) });
  } catch (error) {
    res.status(500).json({ message: 'Kargo bilgisi güncellenemedi', error: error.message });
  }
});

app.put('/api/admin/orders/:id/admin-note', async (req, res) => {
  try {
    if (!ensureOrdersDbReady(res)) return;
    const adminNotes = asTrimmedString(req.body?.adminNotes);
    if (!adminNotes) return res.status(400).json({ message: 'adminNotes zorunlu' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    const before = mapOrderForResponse(order);
    order.adminNotes = adminNotes;
    const saved = await order.save();
    writeAdminAudit({
      req,
      action: 'ORDER_ADMIN_NOTE_UPDATE',
      entityType: 'Order',
      entityId: toPlainId(order._id),
      before,
      after: mapOrderForResponse(saved),
      metadata: buildOrderAuditMetadata({ req, order: saved }),
      status: 200
    });
    res.json({ message: 'Admin notu güncellendi', order: mapOrderForResponse(saved) });
  } catch (error) {
    res.status(500).json({ message: 'Admin notu güncellenemedi', error: error.message });
  }
});

app.get('/api/admin/users', (req, res) => {
  const users = mockUsers.map((u) => {
    const createdAt = u?.createdAt ? new Date(u.createdAt) : null;
    const joinDate = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt.toISOString().slice(0, 10) : '';
    const name = `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || u?.name || '';
    const orders = shouldUseDemoOrdersFallback()
      ? mockOrders.filter((o) => o?.userId === u._id || String(o?.email || '').toLowerCase() === String(u?.email || '').toLowerCase()).length
      : 0;
    return {
      _id: u._id,
      name,
      email: u.email,
      role: u.role === 'customer' ? 'user' : u.role,
      status: u.isActive ? 'active' : 'blocked',
      joinDate,
      orders
    };
  });
  res.json({ users, total: users.length });
});

app.post('/api/admin/users', (req, res) => {
  const name = String(req?.body?.name || '').trim();
  const email = String(req?.body?.email || '').trim().toLowerCase();
  const role = String(req?.body?.role || 'user').trim();
  if (!name) return res.status(400).json({ message: 'Ad soyad zorunlu' });
  if (!email) return res.status(400).json({ message: 'E-posta zorunlu' });
  const exists = mockUsers.some((u) => String(u?.email || '').toLowerCase() === email);
  if (exists) return res.status(400).json({ message: 'Bu e-posta zaten kayitli' });
  const [firstName, ...rest] = name.split(' ').filter(Boolean);
  const lastName = rest.join(' ');
  const user = {
    _id: `user_${Date.now()}`,
    firstName: firstName || name,
    lastName: lastName || '',
    email,
    role: role === 'user' ? 'customer' : role,
    isActive: true,
    createdAt: new Date()
  };
  mockUsers.push(user);
  res.json({ message: 'Kullanici eklendi', user });
  writeAdminAudit({
    req,
    action: 'USER_CREATE',
    entityType: 'User',
    entityId: user._id,
    before: null,
    after: user,
    status: 200
  });
});

app.put('/api/admin/users/:id', (req, res) => {
  const idx = mockUsers.findIndex(u => u._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Kullanici bulunamadi' });
  const patch = req.body || {};
  const before = { ...mockUsers[idx] };
  const next = { ...mockUsers[idx] };
  if (typeof patch.name === 'string') {
    const parts = patch.name.trim().split(' ').filter(Boolean);
    next.firstName = parts[0] || next.firstName;
    next.lastName = parts.slice(1).join(' ');
  }
  if (typeof patch.email === 'string') next.email = patch.email.trim().toLowerCase();
  if (typeof patch.role === 'string') next.role = patch.role === 'user' ? 'customer' : patch.role;
  if (typeof patch.status === 'string') next.isActive = patch.status !== 'blocked';
  if (typeof patch.isActive === 'boolean') next.isActive = patch.isActive;
  mockUsers[idx] = next;
  res.json({ message: 'Kullanici guncellendi', user: mockUsers[idx] });
  writeAdminAudit({
    req,
    action: 'USER_UPDATE',
    entityType: 'User',
    entityId: req.params.id,
    before,
    after: mockUsers[idx],
    status: 200
  });
});

app.delete('/api/admin/users/:id', (req, res) => {
  const idx = mockUsers.findIndex((u) => u._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Kullanici bulunamadi' });
  const before = { ...mockUsers[idx] };
  mockUsers = mockUsers.filter((u) => u._id !== req.params.id);
  res.json({ message: 'Kullanici silindi' });
  writeAdminAudit({
    req,
    action: 'USER_DELETE',
    entityType: 'User',
    entityId: req.params.id,
    before,
    after: null,
    status: 200
  });
});

app.get('/api/admin/categories', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const categories = [...mockCategories]
        .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0) || String(a?.name || '').localeCompare(String(b?.name || ''), 'tr'))
        .map(mapCategoryResponse);
      return res.json({ categories, total: categories.length });
    }
    const categories = (await Category.find().sort({ order: 1, name: 1 }).lean()).map(mapCategoryResponse);
    res.json({ categories, total: categories.length });
  } catch (error) {
    res.status(500).json({ message: 'Kategori listesi alınamadı', error: error.message });
  }
});

app.post('/api/admin/categories', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const name = asTrimmedString(req?.body?.name);
    if (!name) return res.status(400).json({ message: 'Kategori adi zorunlu' });
    if (await shouldUseDemoCatalogFallback()) {
      const exists = mockCategories.find((item) => String(item?.name || '').trim().toLowerCase() === name.toLowerCase());
      if (exists) return res.status(400).json({ message: 'Kategori zaten var' });
      const created = {
        _id: createDemoId('cat'),
        name,
        isActive: req?.body?.isActive !== false,
        description: '',
        image: '',
        order: mockCategories.length + 1,
        createdAt: new Date()
      };
      mockCategories.push(created);
      const mapped = mapCategoryResponse(created);
      res.status(201).json({ message: 'Kategori eklendi', category: mapped });
      writeAdminAudit({
        req,
        action: 'CATEGORY_CREATE',
        entityType: 'Category',
        entityId: mapped._id,
        before: null,
        after: mapped,
        status: 201
      });
      return;
    }
    const exists = await Category.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } }).lean();
    if (exists) return res.status(400).json({ message: 'Kategori zaten var' });
    const created = await Category.create({ name, isActive: req?.body?.isActive !== false });
    const mapped = mapCategoryResponse(created.toObject());
    res.status(201).json({ message: 'Kategori eklendi', category: mapped });
    writeAdminAudit({
      req,
      action: 'CATEGORY_CREATE',
      entityType: 'Category',
      entityId: mapped._id,
      before: null,
      after: mapped,
      status: 201
    });
  } catch (error) {
    res.status(500).json({ message: 'Kategori eklenemedi', error: error.message });
  }
});

app.put('/api/admin/categories/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockCategories.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Kategori bulunamadi' });
      const before = mapCategoryResponse(mockCategories[index]);
      const nextName = asTrimmedString(req?.body?.name);
      if (nextName) {
        const duplicate = mockCategories.find((item) => String(item?._id) !== String(req.params.id) && String(item?.name || '').trim().toLowerCase() === nextName.toLowerCase());
        if (duplicate) return res.status(400).json({ message: 'Kategori zaten var' });
        mockCategories[index].name = nextName;
      }
      if (typeof req?.body?.isActive === 'boolean') mockCategories[index].isActive = req.body.isActive;
      const mapped = mapCategoryResponse(mockCategories[index]);
      res.json({ message: 'Kategori guncellendi', category: mapped });
      writeAdminAudit({
        req,
        action: 'CATEGORY_UPDATE',
        entityType: 'Category',
        entityId: req.params.id,
        before,
        after: mapped,
        status: 200
      });
      return;
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Kategori bulunamadi' });
    const before = mapCategoryResponse(category.toObject());
    const nextName = asTrimmedString(req?.body?.name);
    if (nextName) {
      const duplicate = await Category.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' }
      }).lean();
      if (duplicate) return res.status(400).json({ message: 'Kategori zaten var' });
      category.name = nextName;
    }
    if (typeof req?.body?.isActive === 'boolean') category.isActive = req.body.isActive;
    await category.save();
    const mapped = mapCategoryResponse(category.toObject());
    res.json({ message: 'Kategori guncellendi', category: mapped });
    writeAdminAudit({
      req,
      action: 'CATEGORY_UPDATE',
      entityType: 'Category',
      entityId: req.params.id,
      before,
      after: mapped,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Kategori güncellenemedi', error: error.message });
  }
});

app.delete('/api/admin/categories/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockCategories.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Kategori bulunamadi' });
      const category = mockCategories[index];
      const linkedProducts = mockProducts.filter((item) => (
        String(item?.category?._id || '') === String(req.params.id) ||
        String(item?.category?.name || '').trim().toLowerCase() === String(category?.name || '').trim().toLowerCase()
      )).length;
      if (linkedProducts > 0) {
        return res.status(409).json({ message: 'Bu kategoriye bağlı ürün var. Önce ürünleri taşıyın veya silin.' });
      }
      mockCategories.splice(index, 1);
      res.json({ message: 'Kategori silindi' });
      writeAdminAudit({
        req,
        action: 'CATEGORY_DELETE',
        entityType: 'Category',
        entityId: req.params.id,
        before: mapCategoryResponse(category),
        after: null,
        metadata: { linkedProducts },
        status: 200
      });
      return;
    }
    const category = await Category.findById(req.params.id).lean();
    if (!category) return res.status(404).json({ message: 'Kategori bulunamadi' });
    const linkedProducts = await Product.countDocuments({ category: req.params.id });
    if (linkedProducts > 0) {
      return res.status(409).json({ message: 'Bu kategoriye bağlı ürün var. Önce ürünleri taşıyın veya silin.' });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Kategori silindi' });
    writeAdminAudit({
      req,
      action: 'CATEGORY_DELETE',
      entityType: 'Category',
      entityId: req.params.id,
      before: mapCategoryResponse(category),
      after: null,
      metadata: { linkedProducts },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Kategori silinemedi', error: error.message });
  }
});

app.get('/api/admin/brands', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const brands = [...mockBrands]
        .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0) || String(a?.name || '').localeCompare(String(b?.name || ''), 'tr'))
        .map(mapBrandResponse);
      return res.json({ brands, total: brands.length });
    }
    const brands = (await Brand.find().sort({ order: 1, name: 1 }).lean()).map(mapBrandResponse);
    res.json({ brands, total: brands.length });
  } catch (error) {
    res.status(500).json({ message: 'Marka listesi alınamadı', error: error.message });
  }
});

app.post('/api/admin/brands', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    const name = asTrimmedString(req?.body?.name);
    if (!name) return res.status(400).json({ message: 'Marka adi zorunlu' });
    if (await shouldUseDemoCatalogFallback()) {
      const exists = mockBrands.find((item) => String(item?.name || '').trim().toLowerCase() === name.toLowerCase());
      if (exists) return res.status(400).json({ message: 'Marka zaten var' });
      const created = {
        _id: createDemoId('brand'),
        name,
        isActive: req?.body?.isActive !== false,
        description: '',
        logo: '',
        website: '',
        order: mockBrands.length + 1,
        createdAt: new Date()
      };
      mockBrands.push(created);
      const mapped = mapBrandResponse(created);
      res.status(201).json({ message: 'Marka eklendi', brand: mapped });
      writeAdminAudit({
        req,
        action: 'BRAND_CREATE',
        entityType: 'Brand',
        entityId: mapped._id,
        before: null,
        after: mapped,
        status: 201
      });
      return;
    }
    const exists = await Brand.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } }).lean();
    if (exists) return res.status(400).json({ message: 'Marka zaten var' });
    const created = await Brand.create({ name, isActive: req?.body?.isActive !== false });
    const mapped = mapBrandResponse(created.toObject());
    res.status(201).json({ message: 'Marka eklendi', brand: mapped });
    writeAdminAudit({
      req,
      action: 'BRAND_CREATE',
      entityType: 'Brand',
      entityId: mapped._id,
      before: null,
      after: mapped,
      status: 201
    });
  } catch (error) {
    res.status(500).json({ message: 'Marka eklenemedi', error: error.message });
  }
});

app.put('/api/admin/brands/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockBrands.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Marka bulunamadi' });
      const before = mapBrandResponse(mockBrands[index]);
      const nextName = asTrimmedString(req?.body?.name);
      if (nextName) {
        const duplicate = mockBrands.find((item) => String(item?._id) !== String(req.params.id) && String(item?.name || '').trim().toLowerCase() === nextName.toLowerCase());
        if (duplicate) return res.status(400).json({ message: 'Marka zaten var' });
        mockBrands[index].name = nextName;
      }
      if (typeof req?.body?.isActive === 'boolean') mockBrands[index].isActive = req.body.isActive;
      const mapped = mapBrandResponse(mockBrands[index]);
      res.json({ message: 'Marka guncellendi', brand: mapped });
      writeAdminAudit({
        req,
        action: 'BRAND_UPDATE',
        entityType: 'Brand',
        entityId: req.params.id,
        before,
        after: mapped,
        status: 200
      });
      return;
    }
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ message: 'Marka bulunamadi' });
    const before = mapBrandResponse(brand.toObject());
    const nextName = asTrimmedString(req?.body?.name);
    if (nextName) {
      const duplicate = await Brand.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' }
      }).lean();
      if (duplicate) return res.status(400).json({ message: 'Marka zaten var' });
      brand.name = nextName;
    }
    if (typeof req?.body?.isActive === 'boolean') brand.isActive = req.body.isActive;
    await brand.save();
    const mapped = mapBrandResponse(brand.toObject());
    res.json({ message: 'Marka guncellendi', brand: mapped });
    writeAdminAudit({
      req,
      action: 'BRAND_UPDATE',
      entityType: 'Brand',
      entityId: req.params.id,
      before,
      after: mapped,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Marka güncellenemedi', error: error.message });
  }
});

app.delete('/api/admin/brands/:id', async (req, res) => {
  try {
    if (!ensureCatalogDbReady(res)) return;
    if (await shouldUseDemoCatalogFallback()) {
      const index = mockBrands.findIndex((item) => String(item?._id) === String(req.params.id));
      if (index === -1) return res.status(404).json({ message: 'Marka bulunamadi' });
      const brand = mockBrands[index];
      const linkedProducts = mockProducts.filter((item) => (
        String(item?.brand?._id || '') === String(req.params.id) ||
        String(item?.brand?.name || '').trim().toLowerCase() === String(brand?.name || '').trim().toLowerCase()
      )).length;
      if (linkedProducts > 0) {
        return res.status(409).json({ message: 'Bu markaya bağlı ürün var. Önce ürünleri taşıyın veya silin.' });
      }
      mockBrands.splice(index, 1);
      res.json({ message: 'Marka silindi' });
      writeAdminAudit({
        req,
        action: 'BRAND_DELETE',
        entityType: 'Brand',
        entityId: req.params.id,
        before: mapBrandResponse(brand),
        after: null,
        metadata: { linkedProducts },
        status: 200
      });
      return;
    }
    const brand = await Brand.findById(req.params.id).lean();
    if (!brand) return res.status(404).json({ message: 'Marka bulunamadi' });
    const linkedProducts = await Product.countDocuments({ brand: req.params.id });
    if (linkedProducts > 0) {
      return res.status(409).json({ message: 'Bu markaya bağlı ürün var. Önce ürünleri taşıyın veya silin.' });
    }
    await Brand.findByIdAndDelete(req.params.id);
    res.json({ message: 'Marka silindi' });
    writeAdminAudit({
      req,
      action: 'BRAND_DELETE',
      entityType: 'Brand',
      entityId: req.params.id,
      before: mapBrandResponse(brand),
      after: null,
      metadata: { linkedProducts },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Marka silinemedi', error: error.message });
  }
});

app.get('/api/admin/campaigns', (req, res) => {
  res.json({ campaigns: mockCampaigns, total: mockCampaigns.length });
});

app.post('/api/admin/campaigns', (req, res) => {
  const name = String(req?.body?.name || '').trim();
  const code = String(req?.body?.code || '').trim().toUpperCase();
  const type = String(req?.body?.type || 'percentage').trim();
  const discount = String(req?.body?.discount || '').trim();
  const maxUses = Number(req?.body?.maxUses ?? 0);
  const validUntil = String(req?.body?.validUntil || '').trim();
  if (!name) return res.status(400).json({ message: 'Kampanya adi zorunlu' });
  if (!code) return res.status(400).json({ message: 'Kod zorunlu' });
  const exists = mockCampaigns.some((c) => String(c.code || '').toUpperCase() === code);
  if (exists) return res.status(400).json({ message: 'Bu kod zaten kullaniliyor' });
  const campaign = {
    _id: `camp_${Date.now()}`,
    name,
    code,
    discount,
    type,
    active: Boolean(req?.body?.active ?? true),
    uses: Number(req?.body?.uses ?? 0),
    maxUses: Number.isFinite(maxUses) ? maxUses : 0,
    validUntil: validUntil || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  };
  mockCampaigns.push(campaign);
  res.json({ message: 'Kampanya eklendi', campaign });
  writeAdminAudit({
    req,
    action: 'CAMPAIGN_CREATE',
    entityType: 'Campaign',
    entityId: campaign._id,
    before: null,
    after: campaign,
    status: 200
  });
});

app.put('/api/admin/campaigns/:id', (req, res) => {
  const idx = mockCampaigns.findIndex((c) => c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Kampanya bulunamadi' });
  const patch = req.body || {};
  const before = { ...mockCampaigns[idx] };
  const next = { ...mockCampaigns[idx] };
  if (typeof patch.name === 'string') next.name = patch.name.trim();
  if (typeof patch.code === 'string') next.code = patch.code.trim().toUpperCase();
  if (typeof patch.discount === 'string') next.discount = patch.discount.trim();
  if (typeof patch.type === 'string') next.type = patch.type.trim();
  if (typeof patch.active === 'boolean') next.active = patch.active;
  if (typeof patch.uses === 'number') next.uses = patch.uses;
  if (typeof patch.maxUses === 'number') next.maxUses = patch.maxUses;
  if (typeof patch.validUntil === 'string') next.validUntil = patch.validUntil.trim();
  mockCampaigns[idx] = next;
  res.json({ message: 'Kampanya guncellendi', campaign: mockCampaigns[idx] });
  writeAdminAudit({
    req,
    action: 'CAMPAIGN_UPDATE',
    entityType: 'Campaign',
    entityId: req.params.id,
    before,
    after: mockCampaigns[idx],
    status: 200
  });
});

app.delete('/api/admin/campaigns/:id', (req, res) => {
  const idx = mockCampaigns.findIndex((c) => c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Kampanya bulunamadi' });
  const before = { ...mockCampaigns[idx] };
  mockCampaigns = mockCampaigns.filter((c) => c._id !== req.params.id);
  res.json({ message: 'Kampanya silindi' });
  writeAdminAudit({
    req,
    action: 'CAMPAIGN_DELETE',
    entityType: 'Campaign',
    entityId: req.params.id,
    before,
    after: null,
    status: 200
  });
});

app.get('/api/admin/banners', (req, res) => {
  const banners = getSortedDemoBanners();
  res.json({ banners, total: banners.length });
});

app.post('/api/admin/banners', (req, res) => {
  const title = String(req?.body?.title || '').trim();
  if (!title) return res.status(400).json({ message: 'Baslik zorunlu' });
  const banner = {
    _id: `ban_${Date.now()}`,
    title,
    subtitle: String(req?.body?.subtitle || '').trim(),
    cta: String(req?.body?.cta || '').trim(),
    link: String(req?.body?.link || '/products').trim(),
    gradient: String(req?.body?.gradient || 'linear-gradient(135deg, #1976d2, #0d47a1)').trim(),
    active: Boolean(req?.body?.active ?? true),
    order: Number(req?.body?.order ?? (mockBanners.length + 1))
  };
  mockBanners.push(banner);
  res.json({ message: 'Banner eklendi', banner });
  writeAdminAudit({
    req,
    action: 'BANNER_CREATE',
    entityType: 'Banner',
    entityId: banner._id,
    before: null,
    after: banner,
    status: 200
  });
});

app.put('/api/admin/banners/:id', (req, res) => {
  const idx = mockBanners.findIndex((b) => b._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Banner bulunamadi' });
  const patch = req.body || {};
  const before = { ...mockBanners[idx] };
  const next = { ...mockBanners[idx] };
  if (typeof patch.title === 'string') next.title = patch.title.trim();
  if (typeof patch.subtitle === 'string') next.subtitle = patch.subtitle.trim();
  if (typeof patch.cta === 'string') next.cta = patch.cta.trim();
  if (typeof patch.link === 'string') next.link = patch.link.trim();
  if (typeof patch.gradient === 'string') next.gradient = patch.gradient.trim();
  if (typeof patch.active === 'boolean') next.active = patch.active;
  if (typeof patch.order === 'number') next.order = patch.order;
  mockBanners[idx] = next;
  res.json({ message: 'Banner guncellendi', banner: mockBanners[idx] });
  writeAdminAudit({
    req,
    action: 'BANNER_UPDATE',
    entityType: 'Banner',
    entityId: req.params.id,
    before,
    after: mockBanners[idx],
    status: 200
  });
});

app.delete('/api/admin/banners/:id', (req, res) => {
  const idx = mockBanners.findIndex((b) => b._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Banner bulunamadi' });
  const before = { ...mockBanners[idx] };
  mockBanners = mockBanners.filter((b) => b._id !== req.params.id);
  res.json({ message: 'Banner silindi' });
  writeAdminAudit({
    req,
    action: 'BANNER_DELETE',
    entityType: 'Banner',
    entityId: req.params.id,
    before,
    after: null,
    status: 200
  });
});

app.get('/api/admin/settings', async (req, res) => {
  try {
    const settings = await getOrCreateState('adminSettings', mockAdminSettings);
    res.json({ settings });
  } catch (error) {
    res.status(500).json({ message: 'Ayarlar alınamadı', error: error.message });
  }
});

app.put('/api/admin/settings', async (req, res) => {
  try {
    const before = await getOrCreateState('adminSettings', mockAdminSettings);
    const patch = req.body || {};
    const next = { ...before };
    const stringKeys = ['siteName', 'supportEmail', 'phone', 'address', 'currency', 'language'];
    for (const key of stringKeys) {
      if (typeof patch[key] === 'string') next[key] = patch[key];
    }
    const boolKeys = ['maintenance', 'registration', 'guestCheckout'];
    for (const key of boolKeys) {
      if (typeof patch[key] === 'boolean') next[key] = patch[key];
    }
    const numKeys = ['freeShippingThreshold', 'taxRate', 'returnDays'];
    for (const key of numKeys) {
      if (patch[key] !== undefined && patch[key] !== null && patch[key] !== '') {
        const n = Number(patch[key]);
        if (!Number.isNaN(n)) next[key] = n;
      }
    }
    if (patch.footer && typeof patch.footer === 'object') {
      next.footer = normalizeFooterSettings(
        { ...(before.footer || defaultFooterSettings), ...patch.footer },
        before.footer || defaultFooterSettings
      );
    }
    const saved = await upsertState('adminSettings', next);
    res.json({ message: 'Ayarlar guncellendi', settings: saved });
    writeAdminAudit({
      req,
      action: 'ADMIN_SETTINGS_UPDATE',
      entityType: 'AdminSettings',
      entityId: 'singleton',
      before,
      after: saved,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Ayarlar güncellenemedi', error: error.message });
  }
});

app.get('/api/admin/content-pages', async (req, res) => {
  try {
    const pages = await getOrCreateState('managedPages', mockManagedPages);
    res.json({ pages: normalizeManagedPagesState(pages, defaultManagedPages) });
  } catch (error) {
    res.status(500).json({ message: 'Icerik sayfalari alinamadi', error: error.message });
  }
});

app.put('/api/admin/content-pages/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!defaultManagedPages[slug]) {
      return res.status(404).json({ message: 'Sayfa bulunamadi' });
    }
    const beforeAll = await getOrCreateState('managedPages', mockManagedPages);
    const beforePage = beforeAll[slug] || defaultManagedPages[slug];
    const nextAll = {
      ...beforeAll,
      [slug]: normalizeManagedPage({ ...beforePage, ...(req.body || {}), slug }, defaultManagedPages[slug])
    };
    const savedAll = await upsertState('managedPages', normalizeManagedPagesState(nextAll, defaultManagedPages));
    const savedPage = savedAll[slug];
    res.json({ message: 'Icerik sayfasi guncellendi', page: savedPage, pages: savedAll });
    writeAdminAudit({
      req,
      action: 'ADMIN_CONTENT_PAGE_UPDATE',
      entityType: 'ManagedPage',
      entityId: slug,
      before: beforePage,
      after: savedPage,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Icerik sayfasi guncellenemedi', error: error.message });
  }
});

app.get('/api/admin/support/settings', async (req, res) => {
  try {
    const state = await getOrCreateState('supportSettings', { settings: mockSupportSettings, agents: mockSupportAgents, queue: mockSupportQueue });
    res.json({ settings: state.settings, agents: state.agents, queue: state.queue });
  } catch (error) {
    res.status(500).json({ message: 'Destek ayarları alınamadı', error: error.message });
  }
});

app.put('/api/admin/support/settings', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('supportSettings', { settings: mockSupportSettings, agents: mockSupportAgents, queue: mockSupportQueue });
    const patch = req.body || {};
    const nextSettings = { ...(beforeState.settings || {}) };
    for (const key of Object.keys(nextSettings)) {
      if (typeof patch[key] === 'boolean') nextSettings[key] = patch[key];
    }
    const nextState = { ...beforeState, settings: nextSettings };
    const saved = await upsertState('supportSettings', nextState);
    res.json({ message: 'Destek ayarlari guncellendi', settings: saved.settings });
    writeAdminAudit({
      req,
      action: 'SUPPORT_SETTINGS_UPDATE',
      entityType: 'SupportSettings',
      entityId: 'singleton',
      before: beforeState.settings,
      after: saved.settings,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Destek ayarları güncellenemedi', error: error.message });
  }
});

app.get('/api/admin/support/agents', async (req, res) => {
  try {
    const state = await getOrCreateState('supportSettings', { settings: mockSupportSettings, agents: mockSupportAgents, queue: mockSupportQueue });
    res.json({ agents: state.agents || [] });
  } catch (error) {
    res.status(500).json({ message: 'Ajanlar alınamadı', error: error.message });
  }
});

app.put('/api/admin/support/agents/:id', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('supportSettings', { settings: mockSupportSettings, agents: mockSupportAgents, queue: mockSupportQueue });
    const agents = Array.isArray(beforeState.agents) ? [...beforeState.agents] : [];
    const idx = agents.findIndex((a) => a?._id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Ajan bulunamadi' });
    const before = { ...agents[idx] };
    const patch = req.body || {};
    const next = { ...agents[idx] };
    if (typeof patch.name === 'string') next.name = patch.name.trim();
    if (typeof patch.isActive === 'boolean') next.isActive = patch.isActive;
    agents[idx] = next;
    const saved = await upsertState('supportSettings', { ...beforeState, agents });
    res.json({ message: 'Ajan guncellendi', agent: next });
    writeAdminAudit({
      req,
      action: 'SUPPORT_AGENT_UPDATE',
      entityType: 'SupportAgent',
      entityId: req.params.id,
      before,
      after: next,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Ajan güncellenemedi', error: error.message });
  }
});

app.get('/api/admin/operations/modules', async (req, res) => {
  try {
    const modules = await getOrCreateState('operationSettings', mockOperationsModules);
    res.json({ modules });
  } catch (error) {
    res.status(500).json({ message: 'Operasyon modülleri alınamadı', error: error.message });
  }
});

app.put('/api/admin/operations/modules', async (req, res) => {
  try {
    const before = await getOrCreateState('operationSettings', mockOperationsModules);
    const patch = req.body || {};
    const next = { ...before };
    for (const key of Object.keys(next)) {
      if (typeof patch[key] === 'boolean') next[key] = patch[key];
    }
    const saved = await upsertState('operationSettings', next);
    res.json({ message: 'Operasyon modulleri guncellendi', modules: saved });
    writeAdminAudit({
      req,
      action: 'OPERATION_SETTINGS_UPDATE',
      entityType: 'OperationSettings',
      entityId: 'singleton',
      before,
      after: saved,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Operasyon modülleri güncellenemedi', error: error.message });
  }
});

app.post('/api/admin/operations/bulk-products-sync', (req, res) => {
  const touched = Math.min(mockProducts.length, 8);
  for (let i = 0; i < touched; i += 1) {
    const idx = Math.floor(Math.random() * mockProducts.length);
    const p = mockProducts[idx];
    if (!p) continue;
    const delta = Math.floor(Math.random() * 7) - 3;
    const nextStock = Math.max(0, Number(p.stock ?? 0) + delta);
    p.stock = nextStock;
  }
  res.json({ message: 'Toplu urun sync baslatildi', touched });
  writeAdminAudit({
    req,
    action: 'OPERATION_BULK_PRODUCTS_SYNC',
    entityType: 'Operation',
    entityId: 'bulk-products-sync',
    before: null,
    after: null,
    metadata: { touched },
    status: 200
  });
});

app.get('/api/admin/seo-social', async (req, res) => {
  try {
    const state = await getOrCreateState('seoSocialSettings', mockSeoSocialState);
    res.json(state);
  } catch (error) {
    res.status(500).json({ message: 'SEO / sosyal durumu alınamadı', error: error.message });
  }
});

app.put('/api/admin/seo-social/settings', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('seoSocialSettings', mockSeoSocialState);
    const patch = req.body || {};
    const nextSettings = { ...(beforeState.settings || {}) };
    for (const key of Object.keys(nextSettings)) {
      if (typeof patch[key] === 'boolean') nextSettings[key] = patch[key];
    }
    const nextState = { ...beforeState, settings: nextSettings, updatedAt: new Date() };
    const saved = await upsertState('seoSocialSettings', nextState);
    res.json({ message: 'SEO / sosyal ayarlari guncellendi', state: saved });
    writeAdminAudit({
      req,
      action: 'SEO_SOCIAL_SETTINGS_UPDATE',
      entityType: 'SeoSocialSettings',
      entityId: 'singleton',
      before: beforeState.settings,
      after: saved.settings,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'SEO / sosyal ayarları güncellenemedi', error: error.message });
  }
});

app.post('/api/admin/seo-social/competitors/refresh', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('seoSocialSettings', mockSeoSocialState);
    const refreshed = (beforeState.competitors || []).map((c) => {
      const visibility = Math.max(35, Math.min(95, Number(c.visibility) + (Math.random() > 0.5 ? 3 : -3)));
      const keywords = Math.max(100, Number(c.keywords) + (Math.random() > 0.5 ? 40 : -30));
      return { ...c, visibility, keywords };
    });
    const nextState = { ...beforeState, competitors: refreshed, updatedAt: new Date() };
    const saved = await upsertState('seoSocialSettings', nextState);
    res.json({ message: 'Rakip analizi yenilendi', state: saved });
    writeAdminAudit({
      req,
      action: 'SEO_SOCIAL_COMPETITORS_REFRESH',
      entityType: 'SeoSocialSettings',
      entityId: 'competitors',
      before: beforeState.competitors,
      after: saved.competitors,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Rakip analizi yenilenemedi', error: error.message });
  }
});

app.get('/api/admin/integrations/state', async (req, res) => {
  try {
    const state = await getOrCreateState('integrationSettings', mockIntegrationState);
    res.json(state);
  } catch (error) {
    res.status(500).json({ message: 'Entegrasyon durumu alınamadı', error: error.message });
  }
});

app.put('/api/admin/integrations/toggles', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const patch = req.body || {};
    const nextToggles = { ...(beforeState.toggles || {}) };
    for (const key of Object.keys(nextToggles)) {
      if (typeof patch[key] === 'boolean') nextToggles[key] = patch[key];
    }
    const nextState = { ...beforeState, toggles: nextToggles };
    const saved = await upsertState('integrationSettings', nextState);
    res.json({ message: 'Entegrasyon ayarlari guncellendi', state: saved });
    writeAdminAudit({
      req,
      action: 'INTEGRATION_TOGGLES_UPDATE',
      entityType: 'IntegrationSettings',
      entityId: 'toggles',
      before: beforeState.toggles,
      after: saved.toggles,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Entegrasyon ayarları güncellenemedi', error: error.message });
  }
});

app.put('/api/admin/integrations/catalog-settings', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const patch = req.body || {};
    const nextCatalogSettings = { ...(beforeState.catalogSettings || {}) };
    for (const key of Object.keys(nextCatalogSettings)) {
      if (typeof patch[key] === 'boolean') nextCatalogSettings[key] = patch[key];
    }
    const nextState = { ...beforeState, catalogSettings: nextCatalogSettings };
    const saved = await upsertState('integrationSettings', nextState);
    res.json({ message: 'Katalog ayarlari guncellendi', state: saved });
    writeAdminAudit({
      req,
      action: 'INTEGRATION_CATALOG_SETTINGS_UPDATE',
      entityType: 'IntegrationSettings',
      entityId: 'catalog-settings',
      before: beforeState.catalogSettings,
      after: saved.catalogSettings,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Katalog ayarlari guncellenemedi', error: error.message });
  }
});

app.put('/api/admin/integrations/marketplaces/:name', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const targetName = decodeURIComponent(String(req.params.name || '').trim());
    const marketplaces = Array.isArray(beforeState.marketplaces) ? [...beforeState.marketplaces] : [];
    const index = marketplaces.findIndex((item) => item.name === targetName);
    if (index === -1) return res.status(404).json({ message: 'Pazaryeri bulunamadi' });

    const patch = req.body || {};
    const before = { ...marketplaces[index] };
    const next = { ...before };
    if (typeof patch.commissionRate === 'number') next.commissionRate = Math.max(0, patch.commissionRate);
    if (typeof patch.priceMarkup === 'number') next.priceMarkup = Math.max(0, patch.priceMarkup);
    if (typeof patch.warehouse === 'string') next.warehouse = patch.warehouse.trim();
    if (typeof patch.cargoTemplate === 'string') next.cargoTemplate = patch.cargoTemplate.trim();
    ['syncStock', 'syncPrice', 'syncOrders', 'plateLookup', 'oemLookup'].forEach((key) => {
      if (typeof patch[key] === 'boolean') next[key] = patch[key];
    });
    next.connectionMessage = 'Ayarlar guncellendi';
    marketplaces[index] = next;

    const saved = await upsertState('integrationSettings', { ...beforeState, marketplaces });
    res.json({ message: 'Pazaryeri ayarlari kaydedildi', marketplace: next, state: saved });
    writeAdminAudit({
      req,
      action: 'INTEGRATION_MARKETPLACE_UPDATE',
      entityType: 'IntegrationMarketplace',
      entityId: targetName,
      before,
      after: next,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Pazaryeri ayarlari kaydedilemedi', error: error.message });
  }
});

app.post('/api/admin/integrations/test', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const targetName = String(req.body?.name || '').trim();
    const marketplaces = Array.isArray(beforeState.marketplaces) ? [...beforeState.marketplaces] : [];
    const index = marketplaces.findIndex((item) => item.name === targetName);
    if (index === -1) return res.status(404).json({ message: 'Pazaryeri bulunamadi' });

    const healthBoost = Math.floor(Math.random() * 6) + 2;
    const statuses = ['Bagli', 'Bagli', 'Bagli', 'Pilot'];
    marketplaces[index] = {
      ...marketplaces[index],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      color: 'success',
      health: Math.min(99, Number(marketplaces[index].health || 0) + healthBoost),
      lastSync: 'Simdi',
      connectionMessage: 'Baglanti testi basarili'
    };

    const syncLogs = [
      { channel: targetName, action: 'Baglanti testi calistirildi', result: 'Basarili', time: 'Simdi' },
      ...(beforeState.syncLogs || [])
    ].slice(0, 10);

    const nextState = { ...beforeState, marketplaces, syncLogs };
    const saved = await upsertState('integrationSettings', nextState);
    res.json({ message: 'Baglanti testi basarili', state: saved, marketplace: marketplaces[index] });
  } catch (error) {
    res.status(500).json({ message: 'Baglanti testi calistirilamadi', error: error.message });
  }
});

app.post('/api/admin/integrations/sync', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const name = String(req?.body?.name || '').trim();
    const all = Boolean(req?.body?.all);
    const targets = all ? (beforeState.marketplaces || []).map((m) => m.name) : (name ? [name] : []);
    if (!targets.length) return res.status(400).json({ message: 'name veya all gerekli' });
    const nowLabel = 'Simdi';
    const marketplaces = (beforeState.marketplaces || []).map((m) => {
      if (!targets.includes(m.name)) return m;
      const nextProducts = Number(m.products || 0) + (m.status === 'Hazir' ? 18 : 4);
      const nextOrders = Number(m.orders || 0) + 1;
      return {
        ...m,
        status: 'Bagli',
        color: 'success',
        products: nextProducts,
        orders: nextOrders,
        health: Math.min(Number(m.health || 0) + 12, 99),
        lastSync: nowLabel,
        connectionMessage: 'Stok, fiyat ve siparis senkronu guncel'
      };
    });
    const first = targets[0];
    const syncLogs = [
      { channel: all ? 'Toplu Sync' : first, action: 'Manuel senkronizasyon calistirildi', result: 'Basarili', time: nowLabel },
      ...(beforeState.syncLogs || [])
    ].slice(0, 8);
    const feedExports = Array.isArray(beforeState.feedExports)
      ? beforeState.feedExports.map((feed) => ({
        ...feed,
        lastRun: targets.includes('Trendyol') || all ? nowLabel : feed.lastRun,
        status: targets.length ? 'Guncel' : feed.status
      }))
      : beforeState.feedExports;
    const nextState = { ...beforeState, marketplaces, syncLogs, feedExports };
    const saved = await upsertState('integrationSettings', nextState);
    res.json({ message: 'Sync tamamlandi', state: saved });
    writeAdminAudit({
      req,
      action: 'INTEGRATION_SYNC',
      entityType: 'IntegrationSettings',
      entityId: all ? 'all' : first,
      before: null,
      after: null,
      metadata: { targets },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Sync çalıştırılamadı', error: error.message });
  }
});

app.post('/api/admin/integrations/feeds/:key/run', async (req, res) => {
  try {
    const beforeState = await getOrCreateState('integrationSettings', mockIntegrationState);
    const key = String(req.params.key || '').trim();
    const feedExports = Array.isArray(beforeState.feedExports) ? [...beforeState.feedExports] : [];
    const index = feedExports.findIndex((item) => item.key === key);
    if (index === -1) return res.status(404).json({ message: 'Feed bulunamadi' });

    const updatedFeed = {
      ...feedExports[index],
      status: 'Guncel',
      lastRun: 'Simdi',
      productCount: mockProducts.length
    };
    feedExports[index] = updatedFeed;
    const syncLogs = [
      { channel: updatedFeed.label, action: `${updatedFeed.type} feed yeniden olusturuldu`, result: 'Basarili', time: 'Simdi' },
      ...(beforeState.syncLogs || [])
    ].slice(0, 10);
    const saved = await upsertState('integrationSettings', { ...beforeState, feedExports, syncLogs });
    res.json({ message: 'Feed yeniden olusturuldu', state: saved, feed: updatedFeed });
  } catch (error) {
    res.status(500).json({ message: 'Feed calistirilamadi', error: error.message });
  }
});

app.get('/api/admin/integrations/api-keys', async (req, res) => {
  try {
    const keys = await getOrCreateState('integrationApiKeys', mockIntegrationApiKeys);
    res.json({ keys });
  } catch (error) {
    res.status(500).json({ message: 'API anahtarları alınamadı', error: error.message });
  }
});

app.put('/api/admin/integrations/api-keys', async (req, res) => {
  try {
    const before = await getOrCreateState('integrationApiKeys', mockIntegrationApiKeys);
    const patch = req.body || {};
    const next = { ...before };
    const changed = [];
    for (const key of Object.keys(next)) {
      if (typeof patch[key] === 'string') {
        next[key] = patch[key].trim();
        changed.push(key);
      }
    }
    const saved = await upsertState('integrationApiKeys', next);
    res.json({ message: 'API anahtarlari guncellendi', keys: saved });

    const toPresenceMap = (obj) => Object.fromEntries(
      Object.entries(obj || {}).map(([k, v]) => [k, v ? 'SET' : ''])
    );
    writeAdminAudit({
      req,
      action: 'INTEGRATION_API_KEYS_UPDATE',
      entityType: 'IntegrationSettings',
      entityId: 'api-keys',
      before: toPresenceMap(before),
      after: toPresenceMap(saved),
      metadata: { changed },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'API anahtarları güncellenemedi', error: error.message });
  }
});

app.get('/api/integrations/google-merchant/feed.xml', (req, res) => {
  const items = mockProducts.map((p) => {
    const brand = p?.brand?.name || p?.brand || '';
    const category = p?.category?.name || p?.category || '';
    const image = Array.isArray(p?.images) ? p.images[0] : p?.image || '';
    const sku = p?.sku || `SKU-${p._id}`;
    const price = p?.salePrice || p?.price || 0;
    return [
      '  <item>',
      `    <id>${xmlEscape(p._id)}</id>`,
      `    <title>${xmlEscape(p.name || '')}</title>`,
      `    <brand>${xmlEscape(brand)}</brand>`,
      `    <category>${xmlEscape(category)}</category>`,
      `    <sku>${xmlEscape(sku)}</sku>`,
      `    <price>${xmlEscape(price)}</price>`,
      `    <image_link>${xmlEscape(image)}</image_link>`,
      '  </item>'
    ].join('\n');
  }).join('\n');
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<feed>', items, '</feed>'].join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send(xml);
});

app.get('/api/integrations/facebook-catalog/feed.xml', (req, res) => {
  const items = mockProducts.map((p) => {
    const brand = p?.brand?.name || p?.brand || '';
    const category = p?.category?.name || p?.category || '';
    const image = Array.isArray(p?.images) ? p.images[0] : p?.image || '';
    const sku = p?.sku || `SKU-${p._id}`;
    const price = p?.salePrice || p?.price || 0;
    return [
      '  <product>',
      `    <id>${xmlEscape(p._id)}</id>`,
      `    <name>${xmlEscape(p.name || '')}</name>`,
      `    <brand>${xmlEscape(brand)}</brand>`,
      `    <category>${xmlEscape(category)}</category>`,
      `    <sku>${xmlEscape(sku)}</sku>`,
      `    <price>${xmlEscape(price)}</price>`,
      `    <image>${xmlEscape(image)}</image>`,
      '  </product>'
    ].join('\n');
  }).join('\n');
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<catalog>', items, '</catalog>'].join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send(xml);
});

app.get('/api/integrations/price-comparison/xml/:site', (req, res) => {
  const site = String(req.params.site || '').trim() || 'site';
  const items = mockProducts.slice(0, 200).map((p) => {
    const brand = p?.brand?.name || p?.brand || '';
    const category = p?.category?.name || p?.category || '';
    const image = Array.isArray(p?.images) ? p.images[0] : p?.image || '';
    const price = p?.salePrice || p?.price || 0;
    return [
      '  <product>',
      `    <id>${xmlEscape(p._id)}</id>`,
      `    <name>${xmlEscape(p.name || '')}</name>`,
      `    <brand>${xmlEscape(brand)}</brand>`,
      `    <category>${xmlEscape(category)}</category>`,
      `    <price>${xmlEscape(price)}</price>`,
      `    <image>${xmlEscape(image)}</image>`,
      '  </product>'
    ].join('\n');
  }).join('\n');
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', `<priceComparison site="${xmlEscape(site)}">`, items, '</priceComparison>'].join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send(xml);
});

app.get('/api/exports/users.csv', (req, res) => {
  const header = ['id', 'name', 'email', 'role', 'status', 'joinDate', 'orders'].join(',');
  const users = mockUsers.map((u) => {
    const createdAt = u?.createdAt ? new Date(u.createdAt) : null;
    const joinDate = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt.toISOString().slice(0, 10) : '';
    const name = `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || u?.name || '';
    const orders = shouldUseDemoOrdersFallback()
      ? mockOrders.filter((o) => o?.userId === u._id || String(o?.email || '').toLowerCase() === String(u?.email || '').toLowerCase()).length
      : 0;
    const role = u.role === 'customer' ? 'user' : u.role;
    const status = u.isActive ? 'active' : 'blocked';
    const row = [u._id, name, u.email, role, status, joinDate, orders].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
    return row;
  });
  const csv = [header, ...users].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="users.csv"');
  res.setHeader('Cache-Control', 'no-store');
  res.send(csv);
  writeAdminAudit({
    req,
    action: 'USER_EXPORT_CSV',
    entityType: 'Export',
    entityId: 'users.csv',
    before: null,
    after: null,
    metadata: { count: mockUsers.length },
    status: 200
  });
});

// Analytics routes
app.get('/api/analytics/overview', (req, res) => {
  res.json({
    totalVisitors: 1250,
    totalPageViews: 5400,
    bounceRate: 35.2,
    avgSessionDuration: 185,
    topPages: [
      { path: '/', views: 2100 },
      { path: '/products', views: 1500 },
      { path: '/product/1', views: 800 }
    ]
  });
});

app.get('/api/analytics/sales', async (req, res) => {
  try {
    if (shouldUseDemoOrdersFallback()) {
      return res.json({
        dailySales: [
          { date: '2024-01-01', sales: 1200, orders: 5 },
          { date: '2024-01-02', sales: 1500, orders: 7 },
          { date: '2024-01-03', sales: 1800, orders: 8 }
        ],
        totalRevenue: mockOrders.reduce((sum, o) => sum + o.total, 0),
        avgOrderValue: mockOrders.length ? mockOrders.reduce((sum, o) => sum + o.total, 0) / mockOrders.length : 0
      });
    }
    if (!isDbReady()) {
      return res.json({ dailySales: [], totalRevenue: 0, avgOrderValue: 0 });
    }
    const [totalAgg, count] = await Promise.all([
      Order.aggregate([{ $group: { _id: null, totalRevenue: { $sum: '$grandTotal' } } }]),
      Order.countDocuments()
    ]);
    const totalRevenue = coerceNumber(totalAgg?.[0]?.totalRevenue, 0);
    const avgOrderValue = count ? totalRevenue / count : 0;
    res.json({ dailySales: [], totalRevenue, avgOrderValue });
  } catch (error) {
    res.status(500).json({ message: 'Sales analytics alınamadı', error: error.message });
  }
});

// SEO routes
app.get('/api/seo/settings', (req, res) => {
  res.json({
    siteTitle: '2T E-Ticaret',
    siteDescription: 'Modern e-ticaret platformu',
    keywords: ['e-ticaret', 'alışveriş'],
    robotsTxt: 'User-agent: *\nAllow: /',
    sitemapUrl: '/sitemap.xml'
  });
});

// Shipping routes
app.get('/api/shipping/providers', async (req, res) => {
  try {
    const providers = await getOrCreateState('shippingProviders', mockShippingProviders);
    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: 'Kargo sağlayıcıları alınamadı', error: error.message });
  }
});

app.get('/api/shipping/rates', async (req, res) => {
  try {
    const rates = await getOrCreateState('shippingRates', mockShippingRates);
    res.json(rates);
  } catch (error) {
    res.status(500).json({ message: 'Kargo ücretleri alınamadı', error: error.message });
  }
});

app.put('/api/shipping/providers/:id', async (req, res) => {
  try {
    const beforeProviders = await getOrCreateState('shippingProviders', mockShippingProviders);
    const providers = Array.isArray(beforeProviders) ? [...beforeProviders] : [];
    const idx = providers.findIndex((p) => p?._id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Saglayici bulunamadi' });
    const before = { ...providers[idx] };
    const patch = req.body || {};
    providers[idx] = {
      ...providers[idx],
      ...patch,
      rates: { ...(providers[idx].rates || {}), ...(patch.rates || {}) }
    };
    const saved = await upsertState('shippingProviders', providers);
    const provider = saved.find((p) => p?._id === req.params.id) || providers[idx];
    res.json({ message: 'Saglayici guncellendi', provider });
    writeAdminAudit({
      req,
      action: 'SHIPPING_PROVIDER_UPDATE',
      entityType: 'ShippingProvider',
      entityId: req.params.id,
      before,
      after: provider,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Saglayici guncellenemedi', error: error.message });
  }
});

app.put('/api/shipping/rates', async (req, res) => {
  try {
    const before = await getOrCreateState('shippingRates', mockShippingRates);
    const patch = req.body || {};
    const next = {
      ...before,
      freeShippingThreshold: Number(patch.freeShippingThreshold ?? before.freeShippingThreshold),
      baseRate: Number(patch.baseRate ?? before.baseRate),
      expressRate: Number(patch.expressRate ?? before.expressRate),
    };
    const saved = await upsertState('shippingRates', next);
    res.json({ message: 'Kargo ucretleri guncellendi', rates: saved });
    writeAdminAudit({
      req,
      action: 'SHIPPING_RATE_UPDATE',
      entityType: 'ShippingRate',
      entityId: 'singleton',
      before,
      after: saved,
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Kargo ücretleri güncellenemedi', error: error.message });
  }
});

app.get('/api/admin/payments/methods', async (req, res) => {
  try {
    const methods = await getPaymentMethodsState();
    res.json({ methods: sanitizePaymentMethodsForClient(methods, true) });
  } catch (error) {
    res.status(500).json({ message: 'Odeme yontemleri alinamadi', error: error.message });
  }
});

app.put('/api/admin/payments/methods/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim();
    const beforeState = await getPaymentMethodsState();
    const methods = Array.isArray(beforeState) ? [...beforeState] : [];
    const index = methods.findIndex((method) => String(method?.code || '').trim() === code);
    if (index === -1) return res.status(404).json({ message: 'Odeme yontemi bulunamadi' });

    const before = { ...methods[index] };
    const patch = req.body || {};
    const next = {
      ...before,
      config: {
        apiKey: before?.config?.apiKey || '',
        secretKey: before?.config?.secretKey || '',
        webhookUrl: before?.config?.webhookUrl || ''
      }
    };

    if (typeof patch.isActive === 'boolean') {
      const activeCount = methods.filter((method) => method?.isActive).length;
      if (!patch.isActive && before.isActive && activeCount <= 1) {
        return res.status(400).json({ message: 'En az bir odeme yontemi aktif kalmalidir' });
      }
      next.isActive = patch.isActive;
    }

    if (patch.config && typeof patch.config === 'object') {
      ['apiKey', 'secretKey', 'webhookUrl'].forEach((key) => {
        if (typeof patch.config[key] === 'string') {
          next.config[key] = patch.config[key].trim();
        }
      });
    }

    methods[index] = next;
    const saved = await upsertState('paymentMethods', methods);
    res.json({
      message: 'Odeme yontemi guncellendi',
      method: sanitizePaymentMethodsForClient([next], true)[0],
      methods: sanitizePaymentMethodsForClient(saved, true)
    });
    writeAdminAudit({
      req,
      action: 'PAYMENT_METHOD_UPDATE',
      entityType: 'PaymentMethod',
      entityId: code,
      before: sanitizePaymentMethodsForClient([before], false)[0],
      after: sanitizePaymentMethodsForClient([next], false)[0],
      metadata: { configUpdated: Boolean(patch?.config) },
      status: 200
    });
  } catch (error) {
    res.status(500).json({ message: 'Odeme yontemi guncellenemedi', error: error.message });
  }
});

// Payment routes (standalone mock)
app.get('/api/payments/methods', async (req, res) => {
  try {
    const methods = await getPaymentMethodsState();
    res.json(sanitizePaymentMethodsForClient(methods, false));
  } catch (error) {
    res.status(500).json({ message: 'Odeme yontemleri alinamadi', error: error.message });
  }
});

app.get('/api/payments/installment-options/:amount', (req, res) => {
  const amount = parseFloat(req.params.amount);
  res.json([
    { installment: 1, rate: 0, totalAmount: amount, monthlyAmount: amount },
    { installment: 2, rate: 2.5, totalAmount: amount * 1.025, monthlyAmount: (amount * 1.025) / 2 },
    { installment: 3, rate: 4, totalAmount: amount * 1.04, monthlyAmount: (amount * 1.04) / 3 },
    { installment: 6, rate: 8, totalAmount: amount * 1.08, monthlyAmount: (amount * 1.08) / 6 },
    { installment: 12, rate: 16, totalAmount: amount * 1.16, monthlyAmount: (amount * 1.16) / 12 }
  ]);
});

// Integrations routes
app.get('/api/integrations', (req, res) => {
  res.json({
    marketplaces: [
      { name: 'Trendyol', isActive: false, lastSync: null },
      { name: 'N11', isActive: false, lastSync: null },
      { name: 'Hepsiburada', isActive: false, lastSync: null }
    ],
    paymentGateways: [
      { name: 'Stripe', isActive: false },
      { name: 'Iyzico', isActive: false },
      { name: 'PayTR', isActive: false }
    ]
  });
});

// Demo data endpoint
app.get('/api/demo-data', (req, res) => {
  if (!isDemoMode()) return res.status(404).json({ message: 'Not found' });
  res.json({
    message: 'Demo veriler hazır!',
    data: {
      products: mockProducts.length,
      orders: mockOrders.length,
      users: mockUsers.length,
      sampleProduct: mockProducts[0]
    }
  });
});

// Sitemap page - shows all available React routes and API endpoints
app.get('/_sitemap', (req, res) => {
  const reactRoutes = [
    { path: '/', name: 'Ana Sayfa (Home)', desc: 'Banner slider, öne çıkan ürünler, kategoriler' },
    { path: '/products', name: 'Ürün Listesi', desc: 'Filtreleme, sıralama, sayfalama' },
    { path: '/product/1', name: 'Ürün Detay', desc: 'iPhone 15 Pro detay sayfası' },
    { path: '/cart', name: 'Sepetim', desc: 'Sepet yönetimi, kupon' },
    { path: '/checkout', name: 'Ödeme', desc: 'Sipariş tamamlama' },
    { path: '/favorites', name: 'Favorilerim', desc: 'Favori ürünler' },
    { path: '/login', name: 'Giriş Yap', desc: 'Kullanıcı girişi' },
    { path: '/register', name: 'Kayıt Ol', desc: 'Yeni hesap oluşturma' },
    { path: '/profile', name: 'Profilim', desc: 'Profil, siparişler, şifre' },
    { path: '/dashboard', name: 'Dashboard (Kullanıcı)', desc: 'İstatistikler, grafikler' },
    { path: '/admin', name: 'Admin Paneli', desc: 'Admin dashboard' },
    { path: '/admin/products', name: 'Admin - Ürün Yönetimi', desc: 'CRUD ürünler' },
    { path: '/admin/orders', name: 'Admin - Sipariş Yönetimi', desc: 'Siparişler' },
    { path: '/admin/users', name: 'Admin - Kullanıcı Yönetimi', desc: 'Kullanıcılar' },
    { path: '/admin/campaigns', name: 'Admin - Kampanyalar', desc: 'Kampanya yönetimi' },
    { path: '/admin/banners', name: 'Admin - Banner Yönetimi', desc: 'Banner yönetimi' },
    { path: '/admin/analytics', name: 'Admin - Analitik', desc: 'Analitik ve raporlar' },
    { path: '/admin/settings', name: 'Admin - Ayarlar', desc: 'Sistem ayarları' },
    { path: '/order-tracking', name: 'Sipariş Takibi', desc: 'Sipariş durum takibi' },
    { path: '/categories', name: 'Kategoriler', desc: 'Tüm kategoriler' },
    { path: '/brands', name: 'Markalar', desc: 'Tüm markalar' },
    { path: '/reports', name: 'Raporlar', desc: 'İş raporları' },
    { path: '/payment-integrations', name: 'Ödeme Entegrasyonları', desc: 'Iyzico, PayTR, Stripe' },
    { path: '/shipping-integrations', name: 'Kargo Entegrasyonları', desc: 'Aras, Yurtiçi, MNG' },
    { path: '/campaigns', name: 'Kampanyalar (Genel)', desc: 'Genel kampanya sayfası' },
    { path: '/contact', name: 'İletişim', desc: 'İletişim formu' },
    { path: '/about', name: 'Hakkımızda', desc: 'Şirket bilgileri' },
    { path: '/faq', name: 'SSS', desc: 'Sıkça sorulan sorular' },
    { path: '/privacy', name: 'Gizlilik Politikası', desc: 'KVKK' },
    { path: '/terms', name: 'Kullanım Koşulları', desc: 'Hizmet şartları' },
  ];
  const apiEndpoints = [
    { method: 'GET', path: '/api/products', desc: 'Ürün listesi' },
    { method: 'GET', path: '/api/products/featured', desc: 'Öne çıkan ürünler' },
    { method: 'GET', path: '/api/products/bestsellers', desc: 'Çok satanlar' },
    { method: 'GET', path: '/api/categories', desc: 'Kategoriler' },
    { method: 'GET', path: '/api/brands', desc: 'Markalar' },
    { method: 'GET', path: '/api/admin/dashboard', desc: 'Admin dashboard verisi' },
    { method: 'POST', path: '/api/auth/login', desc: 'Giriş (body: email, password)' },
    { method: 'POST', path: '/api/auth/register', desc: 'Kayıt' },
    { method: 'GET', path: '/api/auth/verify', desc: 'Token doğrulama' },
  ];
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8"><title>2T E-Ticaret - Site Haritası</title>
<style>
body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; background: #f4f6f8; }
h1 { color: #1976d2; border-bottom: 3px solid #1976d2; padding-bottom: 10px; }
h2 { color: #2e7d32; margin-top: 30px; }
.section { background: white; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #eee; }
th { background: #f5f5f5; font-weight: 600; }
a { color: #1976d2; text-decoration: none; font-family: 'Consolas', monospace; }
a:hover { text-decoration: underline; }
.method { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 700; color: white; }
.get { background: #4caf50; }
.post { background: #ff9800; }
.put { background: #2196f3; }
.delete { background: #f44336; }
.note { background: #fff3cd; border-left: 4px solid #ff9800; padding: 12px; border-radius: 4px; margin: 10px 0; }
</style>
</head>
<body>
<h1>🗺️ 2T E-Ticaret Platformu - Site Haritası</h1>
<div class="note">
<strong>⚠️ Önemli Not:</strong> API endpoint'leri (<code>/api/*</code>) JSON veri döndürür. React arayüz sayfaları (<code>/admin</code>, <code>/dashboard</code> vs.) HTML arayüz gösterir. 
İkisi farklı şeylerdir. React arayüzünü görmek için aşağıdaki <strong>React Sayfaları</strong> bölümündeki linklere tıklayın.
</div>
<h2>🎨 React Arayüz Sayfaları (UI)</h2>
<div class="section">
<table>
<tr><th>Sayfa</th><th>Açıklama</th><th>Link</th></tr>
${reactRoutes.map(r => `<tr><td><strong>${r.name}</strong></td><td>${r.desc}</td><td><a href="http://localhost:5000${r.path}" target="_blank">${r.path}</a></td></tr>`).join('')}
</table>
</div>
<h2>🔌 API Endpoint'leri (JSON)</h2>
<div class="section">
<table>
<tr><th>Method</th><th>Endpoint</th><th>Açıklama</th><th>Test</th></tr>
${apiEndpoints.map(e => `<tr><td><span class="method ${e.method.toLowerCase()}">${e.method}</span></td><td><code>${e.path}</code></td><td>${e.desc}</td><td><a href="http://localhost:5000${e.path}" target="_blank">Test Et</a></td></tr>`).join('')}
</table>
</div>
</body>
</html>`);
});

app.get('/__debug/admin-fallback', (req, res, next) => {
  if (!isLocalDebugRequest(req)) {
    return res.status(403).json({ message: 'Debug endpoint sadece localhost icin acik' });
  }
  if (!isDemoMode()) {
    return next();
  }

  reportDebug('F', 'direct admin html rendered', {
    path: req.originalUrl,
    products: mockProducts.length,
    orders: mockOrders.length,
    users: mockUsers.length
  });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).send(renderDirectAdminPage());
});

// 404 handler
app.use('*', (req, res) => {
  // Eğer React build varsa ve istek /api ile başlamıyorsa, React index.html'i döndür (SPA routing)
  if (!req.originalUrl.startsWith('/api') && !req.originalUrl.startsWith('/health')) {
    if (isAssetRequest(req.path)) {
      return res.status(404).json({ message: 'Static asset bulunamadi' });
    }
    const indexPath = path.join(buildPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      // #region debug-point P2:spa-fallback
      reportDebug('P2', 'spa fallback serving index', {
        path: req.path,
        originalUrl: req.originalUrl,
        indexPath,
        accept: req.headers.accept || ''
      });
      // #endregion
      applySpaDocumentHeaders(res);
      return res.sendFile(indexPath);
    }
  }
  res.status(404).json({
    message: 'Endpoint bulunamadı',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/products',
      'GET /api/products/:id',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/orders',
      'POST /api/orders',
      'GET /api/admin/dashboard',
      'GET /api/demo-data'
    ]
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    message: 'Sunucu hatası',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Bir hata oluştu'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`\n🚀 E-Ticaret Platformu (Standalone) ${PORT} portunda çalışıyor`);
  console.log(`📍 Ana URL: http://localhost:${PORT}`);
  console.log(`🔍 Health Check: http://localhost:${PORT}/health`);
  console.log(`🛒 Products API: http://localhost:${PORT}/api/products`);
  console.log(`👤 Demo Data: http://localhost:${PORT}/api/demo-data`);
  console.log(`📊 Admin Dashboard: http://localhost:${PORT}/api/admin/dashboard`);
  console.log(`\n🔐 Admin API: JWT (Authorization: Bearer <token>) + role=admin zorunlu`);
  console.log(`� Admin settings / audit log: MongoDB bağlantısı gerektirir\n`);
}); 
