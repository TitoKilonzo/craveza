import './env.js';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { createOrder, demoMode, findUserByEmail, findUserById, getCatalog, getOrderByNumber, getOverview, insertUser, listOrders, listProductsForAdmin, mutateProduct, prisma, updateOrderStatus, updatePaymentResult, attachMpesaRequest, listCustomerOrders } from './store.js';
import type { OrderStatus, Role } from './types.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'local-development-secret-change-before-deployment');
if (!jwtSecret) throw new Error('JWT_SECRET is required in production.');

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = (process.env.WEB_ORIGIN || 'http://localhost:5173').split(',').map(v => v.trim());
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') return callback(null, true); return callback(new Error('Origin not allowed by CORS.')); }, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/orders', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false }));

interface AuthedRequest extends Request { user?: { id: string; role: Role; email: string; name: string } }
function tokenFor(user: { id: string; role: Role; email: string; name: string }) { return jwt.sign({ sub: user.id, role: user.role, email: user.email, name: user.name }, jwtSecret, { expiresIn: '2h', issuer: 'ember-saffron-api', audience: 'ember-saffron-web' }); }
function authenticate(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(header.slice(7), jwtSecret, { issuer: 'ember-saffron-api', audience: 'ember-saffron-web' }) as jwt.JwtPayload;
    req.user = { id: String(payload.sub), role: payload.role as Role, email: String(payload.email), name: String(payload.name) };
    return next();
  } catch { return res.status(401).json({ message: 'Your session has expired. Please sign in again.' }); }
}
function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user || !['admin','staff'].includes(req.user.role)) return res.status(403).json({ message: 'You do not have permission to access this area.' });
  return next();
}
const registerSchema = z.object({ name: z.string().trim().min(2).max(120), email: z.string().trim().email().max(255), phone: z.string().trim().max(24).optional(), password: z.string().min(8).max(72) });
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72) });
const orderSchema = z.object({ customerName: z.string().trim().min(2).max(120), customerPhone: z.string().trim().min(9).max(24), customerEmail: z.string().email().optional().or(z.literal('')), deliveryType: z.enum(['delivery','pickup']), deliveryAddress: z.string().trim().max(500).optional(), deliveryInstructions: z.string().trim().max(500).optional(), paymentMethod: z.enum(['mpesa','cash']), couponCode: z.string().trim().max(32).optional(), items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1).max(30) }).superRefine((value, ctx) => { if (value.deliveryType === 'delivery' && !value.deliveryAddress?.trim()) ctx.addIssue({ code: 'custom', path: ['deliveryAddress'], message: 'Delivery address is required.' }); if (new Set(value.items.map(item => item.productId)).size !== value.items.length) ctx.addIssue({ code: 'custom', path: ['items'], message: 'Each menu item should appear once in the cart.' }); });
const productSchema = z.object({ name: z.string().trim().min(2).max(140), slug: z.string().trim().max(160).optional(), description: z.string().trim().min(10).max(1000), categoryId: z.string().min(1), price: z.number().int().min(0).max(1000000), imageUrl: z.string().url(), badge: z.string().max(40).optional(), isFeatured: z.boolean().optional(), isAvailable: z.boolean().optional(), prepMinutes: z.number().int().min(1).max(180).optional() });

function normalizeKenyanPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `254${digits.slice(1)}`;
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) return `254${digits}`;
  throw new Error('Enter a valid Kenyan phone number, for example 0712 345 678.');
}
function darajaBase() { return process.env.MPESA_ENV === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke'; }
async function initiateMpesa(order: any, phone: string) {
  const { MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL } = process.env;
  if (!prisma) return { configured: false, message: 'Your order is saved. M-Pesa STK push requires PostgreSQL to be connected so payment callbacks can be recorded.' };
  if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET || !MPESA_SHORTCODE || !MPESA_PASSKEY || !MPESA_CALLBACK_URL) return { configured: false, message: 'M-Pesa is in setup mode. Your order is saved; complete Daraja sandbox configuration to send an STK push.' };
  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
  const tokenResponse = await fetch(`${darajaBase()}/oauth/v1/generate?grant_type=client_credentials`, { headers: { Authorization: `Basic ${auth}` }, signal: AbortSignal.timeout(10_000) });
  const tokenBody: any = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenBody.access_token) throw new Error('Could not authenticate with Safaricom Daraja. Check your M-Pesa API credentials.');
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const part = (key: string) => parts.find(p => p.type === key)?.value || '00';
  const timestamp = `${part('year')}${part('month')}${part('day')}${part('hour')}${part('minute')}${part('second')}`;
  const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`).toString('base64');
  const payload = { BusinessShortCode: MPESA_SHORTCODE, Password: password, Timestamp: timestamp, TransactionType: process.env.MPESA_TRANSACTION_TYPE || 'CustomerPayBillOnline', Amount: Math.max(1, Math.round(order.total)), PartyA: phone, PartyB: MPESA_SHORTCODE, PhoneNumber: phone, CallBackURL: MPESA_CALLBACK_URL, AccountReference: order.orderNumber, TransactionDesc: `Payment for ${order.orderNumber}` };
  const response = await fetch(`${darajaBase()}/mpesa/stkpush/v1/processrequest`, { method: 'POST', headers: { Authorization: `Bearer ${tokenBody.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10_000) });
  const body: any = await response.json();
  if (!response.ok || body.ResponseCode !== '0') throw new Error(body.errorMessage || body.ResponseDescription || 'Safaricom could not initiate the payment.');
  await attachMpesaRequest(order.id, { merchantRequestId: body.MerchantRequestID, checkoutRequestId: body.CheckoutRequestID, raw: body });
  return { configured: true, message: body.CustomerMessage || 'Check your phone and enter your M-Pesa PIN to complete payment.', checkoutRequestId: body.CheckoutRequestID };
}

app.get('/api/health', async (_req, res) => {
  let database = 'demo-memory';
  if (prisma) { try { await prisma.$queryRaw`SELECT 1`; database = 'connected'; } catch { database = 'unavailable'; } }
  res.json({ status: 'ok', service: 'craveza-restaurant-ordering-api', database, timestamp: new Date().toISOString() });
});
app.get('/api/catalog', async (_req, res, next) => { try { res.json(await getCatalog()); } catch (e) { next(e); } });

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Check the details and try again.', errors: parsed.error.flatten().fieldErrors });
    const email = parsed.data.email.toLowerCase();
    if (await findUserByEmail(email)) return res.status(409).json({ message: 'An account with that email already exists.' });
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await insertUser({ name: parsed.data.name, email, phone: parsed.data.phone || null, passwordHash, role: 'customer' });
    const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    res.status(201).json({ token: tokenFor(safeUser), user: safeUser });
  } catch (e: any) { if (e.code === 'P2002' || e.code === '23505') return res.status(409).json({ message: 'An account with that email already exists.' }); next(e); }
});
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password.' });
    const user = await findUserByEmail(parsed.data.email.toLowerCase());
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    res.json({ token: tokenFor(safeUser), user: safeUser });
  } catch (e) { next(e); }
});
app.get('/api/auth/me', authenticate, async (req: AuthedRequest, res, next) => {
  try { const user = await findUserById(req.user!.id); if (!user) return res.status(404).json({ message: 'Account not found.' }); res.json({ id:user.id,name:user.name,email:user.email,phone:user.phone,role:user.role }); }
  catch (e) { next(e); }
});


app.get('/api/account/orders', authenticate, async (req: AuthedRequest, res, next) => {
  try {
    if (req.user!.role !== 'customer') return res.status(403).json({ message: 'Customer account access is required.' });
    const orders = await listCustomerOrders(req.user!.id, 30);
    res.json({ orders });
  } catch (e) { next(e); }
});

app.post('/api/orders', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Please check your checkout details.', errors: parsed.error.flatten().fieldErrors });
    let phone: string;
    try { phone = normalizeKenyanPhone(parsed.data.customerPhone); } catch (e: any) { return res.status(400).json({ message: e.message }); }
    const authHeader = req.headers.authorization;
    let userId: string | null = null;
    if (authHeader?.startsWith('Bearer ')) {
      try { const p = jwt.verify(authHeader.slice(7), jwtSecret, { issuer:'ember-saffron-api',audience:'ember-saffron-web' }) as jwt.JwtPayload; userId = String(p.sub); } catch { /* guest checkout remains available */ }
    }
    const order = await createOrder({ ...parsed.data, customerPhone: phone, customerEmail: parsed.data.customerEmail || undefined, userId });
    let payment: any = null;
    if (parsed.data.paymentMethod === 'mpesa') {
      try { payment = await initiateMpesa(order, phone); }
      catch (e: any) { payment = { configured: true, message: e.message }; }
    }
    res.status(201).json({ order, payment, demoMode });
  } catch (e: any) { if (e.message?.includes('available') || e.message?.includes('promo code') || e.message?.includes('stock') || e.message?.includes('cart')) return res.status(400).json({ message:e.message }); next(e); }
});
app.get('/api/orders/track/:orderNumber', async (req, res, next) => {
  try {
    const phone = typeof req.query.phone === 'string' ? req.query.phone : undefined;
    if (!phone) return res.status(400).json({ message: 'Enter the phone number used for this order.' });
    const order = await getOrderByNumber(req.params.orderNumber, phone);
    if (!order) return res.status(404).json({ message: 'We could not find an order with those details.' });
    res.json({ order });
  } catch (e) { next(e); }
});

app.post('/api/payments/mpesa/callback', async (req, res, next) => {
  try {
    const callback = req.body?.Body?.stkCallback;
    if (callback?.CheckoutRequestID) {
      const items = callback.CallbackMetadata?.Item || [];
      const receipt = items.find((i: any) => i.Name === 'MpesaReceiptNumber')?.Value;
      await updatePaymentResult(callback.CheckoutRequestID, Number(callback.ResultCode), receipt, callback);
    }
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (e) { next(e); }
});

app.get('/api/admin/overview', authenticate, requireAdmin, async (_req, res, next) => { try { res.json(await getOverview()); } catch (e) { next(e); } });
app.get('/api/admin/orders', authenticate, requireAdmin, async (req, res, next) => { try { const page=Math.max(1,Number(req.query.page)||1); const limit=Math.min(100,Math.max(1,Number(req.query.limit)||25)); const result=await listOrders(page,limit); res.json({ orders:result.orders, pagination:{page,limit,totalItems:result.total,totalPages:Math.max(1,Math.ceil(result.total/limit))} }); } catch (e) { next(e); } });
app.patch('/api/admin/orders/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const allowed: OrderStatus[] = ['confirmed','preparing','ready','out_for_delivery','completed','cancelled'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Choose a valid order status.' });
    const order = await updateOrderStatus(req.params.id, req.body.status);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (e: any) { if (e.message?.includes('closed')) return res.status(409).json({ message:e.message }); next(e); }
});
app.get('/api/admin/products', authenticate, requireAdmin, async (_req, res, next) => { try { res.json({ products: await listProductsForAdmin() }); } catch (e) { next(e); } });
app.post('/api/admin/products', authenticate, requireAdmin, async (req, res, next) => {
  try { const parsed = productSchema.safeParse(req.body); if(!parsed.success) return res.status(400).json({ message:'Check the menu item details.',errors:parsed.error.flatten().fieldErrors }); const product = await mutateProduct('create',parsed.data); res.status(201).json({ product }); } catch(e) { next(e); }
});
app.put('/api/admin/products/:id', authenticate, requireAdmin, async (req, res, next) => {
  try { const parsed = productSchema.safeParse(req.body); if(!parsed.success) return res.status(400).json({ message:'Check the menu item details.',errors:parsed.error.flatten().fieldErrors }); const product = await mutateProduct('update',parsed.data,req.params.id); if(!product) return res.status(404).json({message:'Menu item not found.'}); res.json({product}); } catch(e) { next(e); }
});
app.delete('/api/admin/products/:id', authenticate, requireAdmin, async (req,res,next) => { try { await mutateProduct('delete',{},req.params.id); res.status(204).end(); } catch(e) { next(e); } });

app.use((_req, res) => res.status(404).json({ message: 'That endpoint does not exist.' }));
app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = Number(error.status) || 500;
  if (status >= 500) console.error('[api-error]', error);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong. Please try again.' : error.message || 'Request failed.' });
});

if (demoMode && !(await findUserByEmail((process.env.ADMIN_EMAIL || 'admin@craveza.co.ke').toLowerCase()))) {
  const demoAdminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeThisBeforeDeployment123!', 12);
  await insertUser({ name: 'Craveza Admin', email: (process.env.ADMIN_EMAIL || 'admin@craveza.co.ke').toLowerCase(), phone: null, passwordHash: demoAdminHash, role: 'admin' });
}
if (prisma) {
  try {
    await prisma.$connect();
    console.log('[database] Prisma Postgres connection established.');
  } catch (error) {
    console.error('[database] Could not connect to Prisma Postgres. Check DATABASE_URL and network access.', error);
    process.exit(1);
  }
}
const server = app.listen(port, () => console.log(`Craveza API listening on :${port} (${demoMode ? 'DEMO MODE' : 'Prisma Postgres'})`));
async function shutdown() { server.close(); if (prisma) await prisma.$disconnect(); process.exit(0); }
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
