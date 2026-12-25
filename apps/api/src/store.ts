import { Pool, PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';
import type { CreateOrderInput, OrderStatus, ProductRecord, UserRecord } from './types.js';

const databaseUrl = process.env.DATABASE_URL;
export const pool = databaseUrl ? new Pool({
  connectionString: databaseUrl,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl: process.env.NODE_ENV === 'production' && process.env.DB_SSL !== 'false' ? { rejectUnauthorized: false } : undefined
}) : null;
export const demoMode = !pool;

const categories = [
  { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', sortOrder: 1 },
  { id: 'cat-pizza', name: 'Pizza', slug: 'pizza', sortOrder: 2 },
  { id: 'cat-mains', name: 'Mains', slug: 'mains', sortOrder: 3 },
  { id: 'cat-sides', name: 'Sides', slug: 'sides', sortOrder: 4 },
  { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', sortOrder: 5 },
  { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', sortOrder: 6 }
];
const demoProducts: ProductRecord[] = [
  { id: 'dish-ember-burger', name: 'Craveza Signature Burger', slug: 'the-ember-burger', description: 'Smoky grilled beef, mature cheddar, caramelised onion, crisp lettuce and our signature Craveza sauce.', categoryId: 'cat-burgers', categoryName: 'Burgers', price: 850, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85', badge: 'Bestseller', isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 18, rating: 4.9, reviewCount: 128 },
  { id: 'dish-double-smoke', name: 'Double Smoke Stack', slug: 'double-smoke-stack', description: 'Two flame-seared patties, smoked cheese, pickles and smoky house relish.', categoryId: 'cat-burgers', categoryName: 'Burgers', price: 1190, imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=900&q=85', badge: 'For the hungry', isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 20, rating: 4.8, reviewCount: 86 },
  { id: 'dish-margherita', name: 'Garden Margherita', slug: 'garden-margherita', description: 'Slow-fermented crust, tomato sugo, mozzarella, basil and extra virgin olive oil.', categoryId: 'cat-pizza', categoryName: 'Pizza', price: 1050, imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85', badge: 'Vegetarian', isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 22, rating: 4.7, reviewCount: 73 },
  { id: 'dish-pepperoni', name: 'Firehouse Pepperoni', slug: 'firehouse-pepperoni', description: 'A generous layer of pepperoni, mozzarella and a little chilli honey on a crisp crust.', categoryId: 'cat-pizza', categoryName: 'Pizza', price: 1350, imageUrl: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85', badge: 'Popular', isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 24, rating: 4.8, reviewCount: 61 },
  { id: 'dish-biryani', name: 'Coastal Chicken Biryani', slug: 'coastal-chicken-biryani', description: 'Fragrant basmati rice, warmly spiced chicken, kachumbari and a cooling yoghurt dip.', categoryId: 'cat-mains', categoryName: 'Mains', price: 780, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85', badge: 'Kenyan favourite', isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 25, rating: 4.9, reviewCount: 152 },
  { id: 'dish-crispy-chicken', name: 'Crispy Buttermilk Chicken', slug: 'crispy-buttermilk-chicken', description: 'Crunchy, juicy chicken pieces with seasoned fries and a house-made dip.', categoryId: 'cat-mains', categoryName: 'Mains', price: 920, imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85', badge: "Chef's pick", isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 20, rating: 4.8, reviewCount: 94 },
  { id: 'dish-fries', name: 'Truffle Parmesan Fries', slug: 'truffle-parmesan-fries', description: 'Golden hand-cut fries tossed with parmesan, herbs and a light truffle drizzle.', categoryId: 'cat-sides', categoryName: 'Sides', price: 390, imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85', badge: null, isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 12, rating: 4.7, reviewCount: 47 },
  { id: 'dish-salad', name: 'Avocado Garden Bowl', slug: 'avocado-garden-bowl', description: 'Avocado, cherry tomatoes, mixed greens, cucumber and citrus herb dressing.', categoryId: 'cat-sides', categoryName: 'Sides', price: 540, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', badge: 'Fresh', isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 10, rating: 4.6, reviewCount: 38 },
  { id: 'dish-cheesecake', name: 'Classic Cheesecake', slug: 'classic-cheesecake', description: 'Silky vanilla cheesecake on a buttery biscuit base with berry compote.', categoryId: 'cat-desserts', categoryName: 'Desserts', price: 460, imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85', badge: null, isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 5, rating: 4.9, reviewCount: 58 },
  { id: 'dish-chocolate', name: 'Warm Chocolate Fondant', slug: 'warm-chocolate-fondant', description: 'Dark chocolate cake with a soft molten centre, served warm.', categoryId: 'cat-desserts', categoryName: 'Desserts', price: 520, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85', badge: 'Indulgent', isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 8, rating: 4.8, reviewCount: 42 },
  { id: 'dish-juice', name: 'Fresh Passion Cooler', slug: 'fresh-passion-cooler', description: 'Fresh passion fruit, a squeeze of lime and just the right amount of sparkle.', categoryId: 'cat-drinks', categoryName: 'Drinks', price: 260, imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85', badge: 'Refreshing', isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 4, rating: 4.7, reviewCount: 31 },
  { id: 'dish-combo', name: 'Craveza House Combo', slug: 'ember-house-combo', description: 'Our signature Craveza Signature Burger with golden fries and a chilled passion cooler. The little feast that makes a big moment.', categoryId: 'cat-mains', categoryName: 'Mains', price: 1190, imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&q=85', badge: 'Combo deal', isFeatured: true, isAvailable: true, stockQuantity: null, prepMinutes: 22, rating: 4.9, reviewCount: 64 },
  { id: 'dish-milkshake', name: 'Salted Caramel Shake', slug: 'salted-caramel-shake', description: 'Thick vanilla bean milkshake, salted caramel and whipped cream.', categoryId: 'cat-drinks', categoryName: 'Drinks', price: 420, imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85', badge: null, isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 5, rating: 4.8, reviewCount: 27 }
];

const demoUsers: UserRecord[] = [];
const demoOrders: any[] = [];
const demoOrderItems: any[] = [];

function mapProduct(row: any): ProductRecord {
  return { id: row.id, name: row.name, slug: row.slug, description: row.description, categoryId: row.category_id, categoryName: row.category_name, price: Number(row.price_kes), imageUrl: row.image_url, badge: row.badge, isFeatured: row.is_featured, isAvailable: row.is_available, stockQuantity: row.stock_quantity === null ? null : Number(row.stock_quantity), prepMinutes: Number(row.prep_minutes), rating: Number(row.rating), reviewCount: Number(row.review_count) };
}
function mapUser(row: any): UserRecord {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone, passwordHash: row.password_hash, role: row.role };
}
function orderNumber() {
  return `ES${new Date().toISOString().slice(2, 10).replaceAll('-', '')}${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function getCatalog() {
  if (!pool) return { categories, products: demoProducts.filter(p => p.isAvailable) };
  const [catResult, productResult] = await Promise.all([
    pool.query('SELECT id, name, slug, sort_order FROM categories WHERE is_active = TRUE ORDER BY sort_order, name'),
    pool.query(`SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id WHERE p.is_available=TRUE AND c.is_active=TRUE ORDER BY p.is_featured DESC, p.created_at DESC`)
  ]);
  return { categories: catResult.rows.map(r => ({ id: r.id, name: r.name, slug: r.slug, sortOrder: r.sort_order })), products: productResult.rows.map(mapProduct) };
}
export async function findUserByEmail(email: string) {
  if (!pool) return demoUsers.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  const result = await pool.query('SELECT * FROM users WHERE LOWER(email)=LOWER($1) AND is_active=TRUE LIMIT 1', [email]);
  return result.rows[0] ? mapUser(result.rows[0]) : null;
}
export async function findUserById(id: string) {
  if (!pool) return demoUsers.find(u => u.id === id) || null;
  const result = await pool.query('SELECT * FROM users WHERE id=$1 AND is_active=TRUE LIMIT 1', [id]);
  return result.rows[0] ? mapUser(result.rows[0]) : null;
}
export async function insertUser(input: Omit<UserRecord, 'id'>) {
  if (!pool) {
    const user = { ...input, id: randomUUID() };
    demoUsers.push(user);
    return user;
  }
  const result = await pool.query('INSERT INTO users(name,email,phone,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING *', [input.name, input.email, input.phone, input.passwordHash, input.role]);
  return mapUser(result.rows[0]);
}

export async function createOrder(input: CreateOrderInput) {
  if (!pool) {
    const requested = input.items.map(line => {
      const product = demoProducts.find(p => p.id === line.productId && p.isAvailable);
      if (!product) throw new Error('One of the selected dishes is no longer available. Please refresh your menu.');
      if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new Error('Each item quantity must be between 1 and 20.');
      return { product, quantity: line.quantity };
    });
    if (!requested.length) throw new Error('Your cart is empty.');
    const subtotal = requested.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    let discount = 0;
    if (input.couponCode?.toUpperCase() === 'CRAVEZA10' && subtotal >= 1000) discount = Math.min(500, Math.round(subtotal * .1));
    else if (input.couponCode) throw new Error('That promo code is invalid or does not apply to this order.');
    const delivery = input.deliveryType === 'delivery' && subtotal < 2500 ? 250 : 0;
    const service = 40;
    const order = { id: randomUUID(), userId: input.userId || null, orderNumber: orderNumber(), customerName: input.customerName, customerPhone: input.customerPhone, customerEmail: input.customerEmail || null, deliveryType: input.deliveryType, deliveryAddress: input.deliveryAddress || null, deliveryInstructions: input.deliveryInstructions || null, status: 'pending' as OrderStatus, paymentMethod: input.paymentMethod, paymentStatus: 'pending', subtotal, discount, deliveryFee: delivery, serviceFee: service, total: subtotal - discount + delivery + service, createdAt: new Date().toISOString() };
    demoOrders.unshift(order);
    for (const line of requested) demoOrderItems.push({ orderId: order.id, productId: line.product.id, productName: line.product.name, unitPrice: line.product.price, quantity: line.quantity, lineTotal: line.product.price * line.quantity });
    return { ...order, items: demoOrderItems.filter(x => x.orderId === order.id) };
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ids = input.items.map(i => i.productId);
    if (!ids.length) throw new Error('Your cart is empty.');
    for (const line of input.items) if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new Error('Each item quantity must be between 1 and 20.');
    const result = await client.query(`SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id = ANY($1::uuid[]) AND p.is_available=TRUE FOR UPDATE OF p`, [ids]);
    if (result.rows.length !== new Set(ids).size) throw new Error('One of the selected dishes is no longer available. Please refresh your menu.');
    const productMap = new Map<string, ProductRecord>(result.rows.map((row: any): [string, ProductRecord] => [String(row.id), mapProduct(row)]));
    const lines = input.items.map(line => {
      const product = productMap.get(line.productId);
      if (!product) throw new Error('A selected dish could not be found.');
      if (product.stockQuantity !== null && product.stockQuantity < line.quantity) throw new Error(`${product.name} does not have enough stock.`);
      return { product, quantity: line.quantity };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    let discount = 0;
    if (input.couponCode) {
      const couponResult = await client.query(`SELECT * FROM coupons WHERE code=UPPER($1) AND is_active=TRUE AND starts_at<=NOW() AND (expires_at IS NULL OR expires_at>NOW()) AND (usage_limit IS NULL OR usage_count<usage_limit) FOR UPDATE`, [input.couponCode]);
      const coupon = couponResult.rows[0];
      if (!coupon || subtotal < Number(coupon.min_order_kes)) throw new Error('That promo code is invalid or does not apply to this order.');
      discount = coupon.discount_type === 'percent' ? Math.round(subtotal * Number(coupon.discount_value) / 100) : Number(coupon.discount_value);
      if (coupon.max_discount_kes) discount = Math.min(discount, Number(coupon.max_discount_kes));
      discount = Math.min(discount, subtotal);
      await client.query('UPDATE coupons SET usage_count=usage_count+1 WHERE id=$1', [coupon.id]);
    }
    const delivery = input.deliveryType === 'delivery' && subtotal < 2500 ? 250 : 0;
    const service = 40;
    const total = subtotal - discount + delivery + service;
    const number = orderNumber();
    const orderResult = await client.query(`INSERT INTO orders(order_number,user_id,customer_name,customer_phone,customer_email,delivery_type,delivery_address,delivery_instructions,payment_method,subtotal_kes,discount_kes,delivery_fee_kes,service_fee_kes,total_kes,coupon_code) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`, [number, input.userId || null, input.customerName, input.customerPhone, input.customerEmail || null, input.deliveryType, input.deliveryAddress || null, input.deliveryInstructions || null, input.paymentMethod, subtotal, discount, delivery, service, total, input.couponCode?.toUpperCase() || null]);
    const order = orderResult.rows[0];
    const items = [];
    for (const line of lines) {
      const itemResult = await client.query('INSERT INTO order_items(order_id,product_id,product_name,unit_price_kes,quantity,line_total_kes) VALUES($1,$2,$3,$4,$5,$6) RETURNING *', [order.id, line.product.id, line.product.name, line.product.price, line.quantity, line.product.price * line.quantity]);
      items.push(itemResult.rows[0]);
      if (line.product.stockQuantity !== null) await client.query('UPDATE products SET stock_quantity=stock_quantity-$1, updated_at=NOW() WHERE id=$2', [line.quantity, line.product.id]);
    }
    await client.query('INSERT INTO payments(order_id,provider,amount_kes,phone,status) VALUES($1,$2,$3,$4,$5)', [order.id, input.paymentMethod === 'mpesa' ? 'mpesa' : 'cash', total, input.customerPhone, 'pending']);
    await client.query('COMMIT');
    return { id: order.id, orderNumber: order.order_number, customerName: order.customer_name, customerPhone: order.customer_phone, deliveryType: order.delivery_type, deliveryAddress: order.delivery_address, status: order.status, paymentMethod: order.payment_method, paymentStatus: order.payment_status, subtotal: Number(order.subtotal_kes), discount: Number(order.discount_kes), deliveryFee: Number(order.delivery_fee_kes), serviceFee: Number(order.service_fee_kes), total: Number(order.total_kes), createdAt: order.created_at, items: items.map(i => ({ productId: i.product_id, productName: i.product_name, unitPrice: Number(i.unit_price_kes), quantity: i.quantity, lineTotal: Number(i.line_total_kes) })) };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

export async function listOrders(page = 1, limit = 25) {
  const offset = (page - 1) * limit;
  if (!pool) {
    return { orders: demoOrders.slice(offset, offset + limit).map(order => ({ ...order, items: demoOrderItems.filter(i => i.orderId === order.id) })), total: demoOrders.length };
  }
  const [count, result] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS total FROM orders'),
    pool.query(`SELECT o.*, COALESCE(json_agg(json_build_object('productName',oi.product_name,'quantity',oi.quantity,'unitPrice',oi.unit_price_kes,'lineTotal',oi.line_total_kes)) FILTER (WHERE oi.id IS NOT NULL),'[]') AS items FROM orders o LEFT JOIN order_items oi ON oi.order_id=o.id GROUP BY o.id ORDER BY o.created_at DESC LIMIT $1 OFFSET $2`, [limit, offset])
  ]);
  return { orders: result.rows.map((r: any) => ({ id: r.id, orderNumber: r.order_number, customerName: r.customer_name, customerPhone: r.customer_phone, deliveryType: r.delivery_type, deliveryAddress: r.delivery_address, status: r.status, paymentMethod: r.payment_method, paymentStatus: r.payment_status, subtotal: Number(r.subtotal_kes), discount: Number(r.discount_kes), deliveryFee: Number(r.delivery_fee_kes), serviceFee: Number(r.service_fee_kes), total: Number(r.total_kes), createdAt: r.created_at, items: r.items })), total: Number(count.rows[0].total) };
}

export async function listCustomerOrders(userId: string, limit = 30) {
  if (!pool) {
    const orders = demoOrders.filter(order => order.userId === userId).slice(0, limit).map(order => ({
      ...order,
      items: demoOrderItems.filter(item => item.orderId === order.id)
    }));
    return orders;
  }
  const result = await pool.query(`
    SELECT o.id, o.order_number, o.customer_name, o.status, o.payment_method, o.payment_status,
           o.total_kes, o.created_at,
           COALESCE(json_agg(json_build_object('productName', oi.product_name, 'quantity', oi.quantity, 'lineTotal', oi.line_total_kes))
             FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = $1
    GROUP BY o.id
    ORDER BY o.created_at DESC
    LIMIT $2
  `, [userId, limit]);
  return result.rows.map((row: any) => ({
    id: row.id, orderNumber: row.order_number, customerName: row.customer_name, status: row.status,
    paymentMethod: row.payment_method, paymentStatus: row.payment_status, total: Number(row.total_kes),
    createdAt: row.created_at, items: row.items
  }));
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (!pool) {
    const order = demoOrders.find(o => o.id === id || o.orderNumber === id);
    if (!order) return null;
    if (order.status === 'cancelled' || order.status === 'completed') throw new Error('This order is already closed and cannot be changed.');
    order.status = status;
    if (status === 'completed' && order.paymentMethod === 'cash') order.paymentStatus = 'paid';
    return order;
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]);
    if (!found.rows[0]) { await client.query('ROLLBACK'); return null; }
    const current = found.rows[0];
    if (['cancelled','completed'].includes(current.status)) throw new Error('This order is already closed and cannot be changed.');
    if (status === 'cancelled') {
      const items = await client.query('SELECT product_id,quantity FROM order_items WHERE order_id=$1 AND product_id IS NOT NULL', [id]);
      for (const item of items.rows) await client.query('UPDATE products SET stock_quantity=stock_quantity+$1 WHERE id=$2 AND stock_quantity IS NOT NULL', [item.quantity, item.product_id]);
    }
    const updated = await client.query(`UPDATE orders SET status=$1,payment_status=CASE WHEN $1='completed' AND payment_method='cash' THEN 'paid' ELSE payment_status END,updated_at=NOW() WHERE id=$2 RETURNING *`, [status, id]);
    if (status === 'completed' && current.payment_method === 'cash') await client.query(`UPDATE payments SET status='paid',updated_at=NOW() WHERE order_id=$1`, [id]);
    await client.query('INSERT INTO audit_logs(action,entity_type,entity_id,metadata) VALUES($1,$2,$3,$4)', ['order.status.updated','order',id,JSON.stringify({ from: current.status, to: status })]);
    await client.query('COMMIT');
    const r = updated.rows[0];
    return { id: r.id, orderNumber: r.order_number, status: r.status, total: Number(r.total_kes) };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
export async function getOverview() {
  if (!pool) {
    const today = new Date().toDateString();
    return { ordersToday: demoOrders.filter(o => new Date(o.createdAt).toDateString() === today).length, revenueToday: demoOrders.filter(o => new Date(o.createdAt).toDateString() === today && o.paymentStatus === 'paid').reduce((s,o) => s+o.total,0), pendingOrders: demoOrders.filter(o => ['pending','confirmed','preparing'].includes(o.status)).length, totalOrders: demoOrders.length, popularItems: demoProducts.filter(p => p.isFeatured).slice(0,4).map(p => ({ name:p.name, price:p.price })) };
  }
  const result = await pool.query(`SELECT COUNT(*) FILTER (WHERE created_at::date=CURRENT_DATE)::int AS orders_today, COALESCE(SUM(total_kes) FILTER (WHERE created_at::date=CURRENT_DATE AND payment_status='paid'),0)::int AS revenue_today, COUNT(*) FILTER (WHERE status IN ('pending','confirmed','preparing'))::int AS pending_orders, COUNT(*)::int AS total_orders FROM orders`);
  const popular = await pool.query(`SELECT product_name AS name,SUM(quantity)::int AS quantity FROM order_items GROUP BY product_name ORDER BY quantity DESC LIMIT 5`);
  const r = result.rows[0];
  return { ordersToday: r.orders_today, revenueToday: r.revenue_today, pendingOrders: r.pending_orders, totalOrders: r.total_orders, popularItems: popular.rows };
}
export async function getOrderByNumber(number: string, phone?: string) {
  if (!pool) {
    const order = demoOrders.find(o => o.orderNumber.toLowerCase() === number.toLowerCase() && (!phone || o.customerPhone.replace(/\D/g,'').slice(-9) === phone.replace(/\D/g,'').slice(-9)));
    return order ? { ...order, items: demoOrderItems.filter(i => i.orderId === order.id) } : null;
  }
  const result = await pool.query(`SELECT o.*,COALESCE(json_agg(json_build_object('productName',oi.product_name,'quantity',oi.quantity,'unitPrice',oi.unit_price_kes,'lineTotal',oi.line_total_kes)) FILTER(WHERE oi.id IS NOT NULL),'[]') AS items FROM orders o LEFT JOIN order_items oi ON oi.order_id=o.id WHERE UPPER(o.order_number)=UPPER($1) AND ($2::text IS NULL OR RIGHT(regexp_replace(o.customer_phone,'[^0-9]','','g'),9)=RIGHT(regexp_replace($2,'[^0-9]','','g'),9)) GROUP BY o.id LIMIT 1`, [number, phone || null]);
  const r = result.rows[0];
  return r ? { id:r.id, orderNumber:r.order_number, customerName:r.customer_name, status:r.status, paymentMethod:r.payment_method, paymentStatus:r.payment_status, total:Number(r.total_kes), createdAt:r.created_at, items:r.items } : null;
}
export async function listProductsForAdmin() {
  if (!pool) return demoProducts;
  const result = await pool.query('SELECT p.*,c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.created_at DESC');
  return result.rows.map(mapProduct);
}
export async function mutateProduct(action: 'create'|'update'|'delete', input: any, id?: string) {
  if (!pool) {
    if (action === 'delete') { const index = demoProducts.findIndex(p => p.id===id); if(index>=0) demoProducts.splice(index,1); return true; }
    if (action === 'update') { const product = demoProducts.find(p=>p.id===id); if(!product) return null; Object.assign(product,input); return product; }
    const category = categories.find(c=>c.id===input.categoryId) || categories[0];
    const product = { id:`dish-${randomUUID()}`, name:input.name, slug:input.slug || input.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'), description:input.description, categoryId:input.categoryId || category.id, categoryName:category.name, price:input.price, imageUrl:input.imageUrl, badge:input.badge || null, isFeatured:!!input.isFeatured, isAvailable:input.isAvailable !== false, stockQuantity:null, prepMinutes:input.prepMinutes || 20, rating:4.7, reviewCount:0 } as ProductRecord;
    demoProducts.unshift(product); return product;
  }
  if (action === 'delete') { await pool.query('DELETE FROM products WHERE id=$1',[id]); return true; }
  if (action === 'update') {
    const result = await pool.query(`UPDATE products SET name=$1,description=$2,category_id=$3,price_kes=$4,image_url=$5,badge=$6,is_featured=$7,is_available=$8,updated_at=NOW() WHERE id=$9 RETURNING *`, [input.name,input.description,input.categoryId,input.price,input.imageUrl,input.badge || null,!!input.isFeatured,input.isAvailable !== false,id]);
    if(!result.rows[0]) return null;
    const cat = await pool.query('SELECT name FROM categories WHERE id=$1',[input.categoryId]);
    return mapProduct({...result.rows[0],category_name:cat.rows[0]?.name || 'Menu'});
  }
  const result = await pool.query(`INSERT INTO products(name,slug,description,category_id,price_kes,image_url,badge,is_featured,is_available,prep_minutes) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,[input.name,input.slug || `${input.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now()}`,input.description,input.categoryId,input.price,input.imageUrl,input.badge || null,!!input.isFeatured,input.isAvailable !== false,input.prepMinutes || 20]);
  const cat = await pool.query('SELECT name FROM categories WHERE id=$1',[input.categoryId]);
  return mapProduct({...result.rows[0],category_name:cat.rows[0]?.name || 'Menu'});
}
export async function updatePaymentResult(checkoutRequestId: string, resultCode: number, receipt?: string, raw?: unknown) {
  if (!pool) return false;
  const status = resultCode === 0 ? 'paid' : 'failed';
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const payment = await client.query('UPDATE payments SET status=$1,provider_receipt=$2,raw_response=$3,updated_at=NOW() WHERE checkout_request_id=$4 RETURNING order_id', [status, receipt || null, raw ? JSON.stringify(raw) : null, checkoutRequestId]);
    if (payment.rows[0]) await client.query('UPDATE orders SET payment_status=$1,updated_at=NOW() WHERE id=$2', [status, payment.rows[0].order_id]);
    await client.query('COMMIT');
    return !!payment.rows[0];
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
export async function attachMpesaRequest(orderId: string, data: { merchantRequestId?: string; checkoutRequestId?: string; raw?: unknown }) {
  if (!pool) return;
  await pool.query('UPDATE payments SET merchant_request_id=$1,checkout_request_id=$2,raw_response=$3,updated_at=NOW() WHERE order_id=$4', [data.merchantRequestId || null,data.checkoutRequestId || null,data.raw ? JSON.stringify(data.raw) : null,orderId]);
}
