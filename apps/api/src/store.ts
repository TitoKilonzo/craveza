import { randomUUID } from 'node:crypto';
import { Prisma } from './generated/prisma/client.js';
import { demoMode, prisma } from './db/prisma.js';
import type { CreateOrderInput, OrderStatus, ProductRecord, UserRecord } from './types.js';

export { demoMode, prisma };

const categories = [
  { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', sortOrder: 1 },
  { id: 'cat-pizza', name: 'Pizza', slug: 'pizza', sortOrder: 2 },
  { id: 'cat-mains', name: 'Mains', slug: 'mains', sortOrder: 3 },
  { id: 'cat-sides', name: 'Sides', slug: 'sides', sortOrder: 4 },
  { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', sortOrder: 5 },
  { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', sortOrder: 6 },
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
  { id: 'dish-milkshake', name: 'Salted Caramel Shake', slug: 'salted-caramel-shake', description: 'Thick vanilla bean milkshake, salted caramel and whipped cream.', categoryId: 'cat-drinks', categoryName: 'Drinks', price: 420, imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85', badge: null, isFeatured: false, isAvailable: true, stockQuantity: null, prepMinutes: 5, rating: 4.8, reviewCount: 27 },
];

const demoUsers: UserRecord[] = [];
const demoOrders: any[] = [];
const demoOrderItems: any[] = [];

function mapProduct(row: any): ProductRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    categoryId: row.categoryId ?? row.category_id,
    categoryName: row.category?.name ?? row.category_name,
    price: Number(row.priceKes ?? row.price_kes),
    imageUrl: row.imageUrl ?? row.image_url,
    badge: row.badge,
    isFeatured: row.isFeatured ?? row.is_featured,
    isAvailable: row.isAvailable ?? row.is_available,
    stockQuantity: (row.stockQuantity !== undefined ? row.stockQuantity : row.stock_quantity) == null ? null : Number(row.stockQuantity !== undefined ? row.stockQuantity : row.stock_quantity),
    prepMinutes: Number(row.prepMinutes ?? row.prep_minutes),
    rating: Number(row.rating),
    reviewCount: Number(row.reviewCount ?? row.review_count),
  };
}

function mapUser(row: any): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    passwordHash: row.passwordHash ?? row.password_hash,
    role: row.role,
  };
}

function orderNumber() {
  return `CR${Date.now().toString(36).toUpperCase().slice(-6)}${randomUUID().slice(0, 4).toUpperCase()}`;
}

function phoneDigits(phone: string) {
  return phone.replace(/\D/g, '').slice(-9);
}

function mapOrderItems(items: any[]) {
  return items.map((item) => ({
    productId: item.productId ?? item.product_id ?? null,
    productName: item.productName ?? item.product_name,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPriceKes ?? item.unit_price_kes ?? item.unitPrice ?? 0),
    lineTotal: Number(item.lineTotalKes ?? item.line_total_kes ?? item.lineTotal ?? 0),
  }));
}

function mapAdminOrder(row: any) {
  return {
    id: row.id,
    orderNumber: row.orderNumber ?? row.order_number,
    customerName: row.customerName ?? row.customer_name,
    customerPhone: row.customerPhone ?? row.customer_phone,
    deliveryType: row.deliveryType ?? row.delivery_type,
    deliveryAddress: row.deliveryAddress ?? row.delivery_address,
    status: row.status,
    paymentMethod: row.paymentMethod ?? row.payment_method,
    paymentStatus: row.paymentStatus ?? row.payment_status,
    subtotal: Number(row.subtotalKes ?? row.subtotal_kes ?? row.subtotal ?? 0),
    discount: Number(row.discountKes ?? row.discount_kes ?? row.discount ?? 0),
    deliveryFee: Number(row.deliveryFeeKes ?? row.delivery_fee_kes ?? row.deliveryFee ?? 0),
    serviceFee: Number(row.serviceFeeKes ?? row.service_fee_kes ?? row.serviceFee ?? 0),
    total: Number(row.totalKes ?? row.total_kes ?? row.total ?? 0),
    createdAt: row.createdAt ?? row.created_at,
    items: mapOrderItems(row.items ?? []),
  };
}

function jsonValue(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull {
  return value === undefined || value === null ? Prisma.DbNull : value as Prisma.InputJsonValue;
}

export async function getCatalog() {
  if (!prisma) return { categories, products: demoProducts.filter((product) => product.isAvailable) };
  const [categoryRows, productRows] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, slug: true, sortOrder: true },
    }),
    prisma.product.findMany({
      where: { isAvailable: true, category: { isActive: true } },
      include: { category: { select: { name: true } } },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    }),
  ]);
  return {
    categories: categoryRows,
    products: productRows.map(mapProduct),
  };
}

export async function findUserByEmail(email: string) {
  if (!prisma) return demoUsers.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
  const row = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' }, isActive: true },
  });
  return row ? mapUser(row) : null;
}

export async function findUserById(id: string) {
  if (!prisma) return demoUsers.find((user) => user.id === id) || null;
  const row = await prisma.user.findFirst({ where: { id, isActive: true } });
  return row ? mapUser(row) : null;
}

export async function insertUser(input: Omit<UserRecord, 'id'>) {
  if (!prisma) {
    const user = { ...input, id: randomUUID() };
    demoUsers.push(user);
    return user;
  }
  const row = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      phone: input.phone,
      passwordHash: input.passwordHash,
      role: input.role,
    },
  });
  return mapUser(row);
}

export async function createOrder(input: CreateOrderInput) {
  if (!prisma) {
    const requested = input.items.map((line) => {
      const product = demoProducts.find((item) => item.id === line.productId && item.isAvailable);
      if (!product) throw new Error('One of the selected dishes is no longer available. Please refresh your menu.');
      if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new Error('Each item quantity must be between 1 and 20.');
      return { product, quantity: line.quantity };
    });
    if (!requested.length) throw new Error('Your cart is empty.');
    const subtotal = requested.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    let discount = 0;
    if (input.couponCode?.toUpperCase() === 'CRAVEZA10' && subtotal >= 1000) discount = Math.min(500, Math.round(subtotal * 0.1));
    else if (input.couponCode) throw new Error('That promo code is invalid or does not apply to this order.');
    const delivery = input.deliveryType === 'delivery' && subtotal < 2500 ? 250 : 0;
    const service = 40;
    const order = {
      id: randomUUID(), userId: input.userId || null, orderNumber: orderNumber(), customerName: input.customerName,
      customerPhone: input.customerPhone, customerEmail: input.customerEmail || null, deliveryType: input.deliveryType,
      deliveryAddress: input.deliveryAddress || null, deliveryInstructions: input.deliveryInstructions || null,
      status: 'pending' as OrderStatus, paymentMethod: input.paymentMethod, paymentStatus: 'pending', subtotal,
      discount, deliveryFee: delivery, serviceFee: service, total: subtotal - discount + delivery + service, createdAt: new Date().toISOString(),
    };
    demoOrders.unshift(order);
    for (const line of requested) {
      demoOrderItems.push({ orderId: order.id, productId: line.product.id, productName: line.product.name, unitPrice: line.product.price, quantity: line.quantity, lineTotal: line.product.price * line.quantity });
    }
    return { ...order, items: demoOrderItems.filter((item) => item.orderId === order.id) };
  }

  return prisma.$transaction(async (tx) => {
    const ids = input.items.map((item) => item.productId);
    if (!ids.length) throw new Error('Your cart is empty.');
    for (const line of input.items) {
      if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new Error('Each item quantity must be between 1 and 20.');
    }

    // Lock menu rows in a deterministic order so concurrent checkouts cannot oversell stock.
    const lockedProducts = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT id FROM products
      WHERE id IN (${Prisma.join(ids)}) AND is_available = TRUE
      ORDER BY id
      FOR UPDATE
    `);
    if (lockedProducts.length !== new Set(ids).size) throw new Error('One of the selected dishes is no longer available. Please refresh your menu.');

    const productRows = await tx.product.findMany({
      where: { id: { in: ids }, isAvailable: true },
      include: { category: { select: { name: true } } },
    });
    const productMap = new Map<string, ProductRecord>(productRows.map((row) => [row.id, mapProduct(row)]));
    const lines = input.items.map((line) => {
      const product = productMap.get(line.productId);
      if (!product) throw new Error('A selected dish could not be found.');
      if (product.stockQuantity !== null && product.stockQuantity < line.quantity) throw new Error(`${product.name} does not have enough stock.`);
      return { product, quantity: line.quantity };
    });

    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    let discount = 0;
    const couponCode = input.couponCode?.trim().toUpperCase();
    if (couponCode) {
      // Coupon usage is locked and incremented in the same transaction as the order.
      const lockedCoupons = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
        SELECT id FROM coupons
        WHERE code = ${couponCode}
          AND is_active = TRUE
          AND starts_at <= NOW()
          AND (expires_at IS NULL OR expires_at > NOW())
          AND (usage_limit IS NULL OR usage_count < usage_limit)
        FOR UPDATE
      `);
      const coupon = lockedCoupons[0] ? await tx.coupon.findUnique({ where: { id: lockedCoupons[0].id } }) : null;
      if (!coupon || subtotal < coupon.minOrderKes) throw new Error('That promo code is invalid or does not apply to this order.');
      discount = coupon.discountType === 'percent' ? Math.round(subtotal * coupon.discountValue / 100) : coupon.discountValue;
      if (coupon.maxDiscountKes !== null) discount = Math.min(discount, coupon.maxDiscountKes);
      discount = Math.min(discount, subtotal);
      await tx.coupon.update({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } });
    }

    const delivery = input.deliveryType === 'delivery' && subtotal < 2500 ? 250 : 0;
    const service = 40;
    const total = subtotal - discount + delivery + service;
    const order = await tx.order.create({
      data: {
        orderNumber: orderNumber(),
        userId: input.userId || null,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        deliveryType: input.deliveryType,
        deliveryAddress: input.deliveryAddress || null,
        deliveryInstructions: input.deliveryInstructions || null,
        paymentMethod: input.paymentMethod,
        subtotalKes: subtotal,
        discountKes: discount,
        deliveryFeeKes: delivery,
        serviceFeeKes: service,
        totalKes: total,
        couponCode: couponCode || null,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            productName: line.product.name,
            unitPriceKes: line.product.price,
            quantity: line.quantity,
            lineTotalKes: line.product.price * line.quantity,
          })),
        },
        payments: {
          create: {
            provider: input.paymentMethod === 'mpesa' ? 'mpesa' : 'cash',
            amountKes: total,
            phone: input.customerPhone,
            status: 'pending',
          },
        },
      },
      include: { items: true },
    });

    for (const line of lines) {
      if (line.product.stockQuantity !== null) {
        await tx.product.update({ where: { id: line.product.id }, data: { stockQuantity: { decrement: line.quantity } } });
      }
    }

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryType: order.deliveryType,
      deliveryAddress: order.deliveryAddress,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotal: order.subtotalKes,
      discount: order.discountKes,
      deliveryFee: order.deliveryFeeKes,
      serviceFee: order.serviceFeeKes,
      total: order.totalKes,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({ productId: item.productId, productName: item.productName, unitPrice: item.unitPriceKes, quantity: item.quantity, lineTotal: item.lineTotalKes })),
    };
  }, { maxWait: 10_000, timeout: 20_000 });
}

export async function listOrders(page = 1, limit = 25) {
  const skip = (page - 1) * limit;
  if (!prisma) {
    return { orders: demoOrders.slice(skip, skip + limit).map((order) => ({ ...order, items: demoOrderItems.filter((item) => item.orderId === order.id) })), total: demoOrders.length };
  }
  const [total, rows] = await Promise.all([
    prisma.order.count(),
    prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
  ]);
  return { orders: rows.map(mapAdminOrder), total };
}

export async function listCustomerOrders(userId: string, limit = 30) {
  if (!prisma) {
    return demoOrders.filter((order) => order.userId === userId).slice(0, limit).map((order) => ({
      ...order,
      items: demoOrderItems.filter((item) => item.orderId === order.id),
    }));
  }
  const rows = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus,
    total: row.totalKes,
    createdAt: row.createdAt,
    items: row.items.map((item) => ({ productName: item.productName, quantity: item.quantity, lineTotal: item.lineTotalKes })),
  }));
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (!prisma) {
    const order = demoOrders.find((item) => item.id === id || item.orderNumber === id);
    if (!order) return null;
    if (order.status === 'cancelled' || order.status === 'completed') throw new Error('This order is already closed and cannot be changed.');
    order.status = status;
    if (status === 'completed' && order.paymentMethod === 'cash') order.paymentStatus = 'paid';
    return order;
  }

  return prisma.$transaction(async (tx) => {
    const locks = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`SELECT id FROM orders WHERE id = ${id}::uuid FOR UPDATE`);
    if (!locks.length) return null;
    const current = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!current) return null;
    if (['cancelled', 'completed'].includes(current.status)) throw new Error('This order is already closed and cannot be changed.');

    if (status === 'cancelled') {
      for (const item of current.items) {
        if (item.productId) {
          await tx.product.updateMany({
            where: { id: item.productId, stockQuantity: { not: null } },
            data: { stockQuantity: { increment: item.quantity } },
          });
        }
      }
    }

    const markCashPaid = status === 'completed' && current.paymentMethod === 'cash';
    const updated = await tx.order.update({
      where: { id },
      data: { status, ...(markCashPaid ? { paymentStatus: 'paid' } : {}) },
    });
    if (markCashPaid) await tx.payment.updateMany({ where: { orderId: id }, data: { status: 'paid' } });
    await tx.auditLog.create({
      data: { action: 'order.status.updated', entityType: 'order', entityId: id, metadata: { from: current.status, to: status } },
    });
    return { id: updated.id, orderNumber: updated.orderNumber, status: updated.status, total: updated.totalKes };
  }, { maxWait: 10_000, timeout: 20_000 });
}

function nairobiDayStart() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value || '00';
  return new Date(`${value('year')}-${value('month')}-${value('day')}T00:00:00+03:00`);
}

export async function getOverview() {
  if (!prisma) {
    const today = new Date().toDateString();
    return {
      ordersToday: demoOrders.filter((order) => new Date(order.createdAt).toDateString() === today).length,
      revenueToday: demoOrders.filter((order) => new Date(order.createdAt).toDateString() === today && order.paymentStatus === 'paid').reduce((sum, order) => sum + order.total, 0),
      pendingOrders: demoOrders.filter((order) => ['pending', 'confirmed', 'preparing'].includes(order.status)).length,
      totalOrders: demoOrders.length,
      popularItems: demoProducts.filter((product) => product.isFeatured).slice(0, 4).map((product) => ({ name: product.name, price: product.price })),
    };
  }
  const start = nairobiDayStart();
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const todayFilter = { createdAt: { gte: start, lt: end } };
  const [ordersToday, revenue, pendingOrders, totalOrders, popular] = await Promise.all([
    prisma.order.count({ where: todayFilter }),
    prisma.order.aggregate({ where: { ...todayFilter, paymentStatus: 'paid' }, _sum: { totalKes: true } }),
    prisma.order.count({ where: { status: { in: ['pending', 'confirmed', 'preparing'] } } }),
    prisma.order.count(),
    prisma.orderItem.groupBy({ by: ['productName'], _sum: { quantity: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 5 }),
  ]);
  return {
    ordersToday,
    revenueToday: revenue._sum.totalKes ?? 0,
    pendingOrders,
    totalOrders,
    popularItems: popular.map((item) => ({ name: item.productName, quantity: item._sum.quantity ?? 0 })),
  };
}

export async function getOrderByNumber(number: string, phone?: string) {
  if (!prisma) {
    const order = demoOrders.find((item) => item.orderNumber.toLowerCase() === number.toLowerCase() && (!phone || phoneDigits(item.customerPhone) === phoneDigits(phone)));
    return order ? { ...order, items: demoOrderItems.filter((item) => item.orderId === order.id) } : null;
  }
  const row = await prisma.order.findFirst({
    where: { orderNumber: { equals: number, mode: 'insensitive' } },
    include: { items: true },
  });
  if (!row || (phone && phoneDigits(row.customerPhone) !== phoneDigits(phone))) return null;
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus,
    total: row.totalKes,
    createdAt: row.createdAt,
    items: row.items.map((item) => ({ productName: item.productName, quantity: item.quantity, unitPrice: item.unitPriceKes, lineTotal: item.lineTotalKes })),
  };
}

export async function listProductsForAdmin() {
  if (!prisma) return demoProducts;
  const rows = await prisma.product.findMany({ include: { category: { select: { name: true } } }, orderBy: { createdAt: 'desc' } });
  return rows.map(mapProduct);
}

export async function mutateProduct(action: 'create' | 'update' | 'delete', input: any, id?: string) {
  if (!prisma) {
    if (action === 'delete') { const index = demoProducts.findIndex((product) => product.id === id); if (index >= 0) demoProducts.splice(index, 1); return true; }
    if (action === 'update') { const product = demoProducts.find((item) => item.id === id); if (!product) return null; Object.assign(product, input); return product; }
    const category = categories.find((item) => item.id === input.categoryId) || categories[0];
    const product = {
      id: `dish-${randomUUID()}`, name: input.name, slug: input.slug || input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: input.description, categoryId: input.categoryId || category.id, categoryName: category.name,
      price: input.price, imageUrl: input.imageUrl, badge: input.badge || null, isFeatured: !!input.isFeatured,
      isAvailable: input.isAvailable !== false, stockQuantity: null, prepMinutes: input.prepMinutes || 20, rating: 4.7, reviewCount: 0,
    } as ProductRecord;
    demoProducts.unshift(product);
    return product;
  }

  if (action === 'delete') {
    if (!id) return false;
    await prisma.product.deleteMany({ where: { id } });
    return true;
  }
  if (action === 'update') {
    if (!id) return null;
    const result = await prisma.product.updateMany({
      where: { id },
      data: {
        name: input.name, description: input.description, categoryId: input.categoryId, priceKes: input.price,
        imageUrl: input.imageUrl, badge: input.badge || null, isFeatured: !!input.isFeatured,
        isAvailable: input.isAvailable !== false,
      },
    });
    if (!result.count) return null;
    const row = await prisma.product.findUnique({ where: { id }, include: { category: { select: { name: true } } } });
    return row ? mapProduct(row) : null;
  }
  const row = await prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug || `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      description: input.description,
      categoryId: input.categoryId,
      priceKes: input.price,
      imageUrl: input.imageUrl,
      badge: input.badge || null,
      isFeatured: !!input.isFeatured,
      isAvailable: input.isAvailable !== false,
      prepMinutes: input.prepMinutes || 20,
    },
    include: { category: { select: { name: true } } },
  });
  return mapProduct(row);
}

export async function updatePaymentResult(checkoutRequestId: string, resultCode: number, receipt?: string, raw?: unknown) {
  if (!prisma) return false;
  const status = resultCode === 0 ? 'paid' : 'failed';
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findFirst({ where: { checkoutRequestId } });
    if (!payment) return false;
    await tx.payment.update({
      where: { id: payment.id },
      data: { status, providerReceipt: receipt || null, rawResponse: jsonValue(raw) },
    });
    await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: status } });
    return true;
  });
}

export async function attachMpesaRequest(orderId: string, data: { merchantRequestId?: string; checkoutRequestId?: string; raw?: unknown }) {
  if (!prisma) return;
  await prisma.payment.updateMany({
    where: { orderId },
    data: {
      merchantRequestId: data.merchantRequestId || null,
      checkoutRequestId: data.checkoutRequestId || null,
      rawResponse: jsonValue(data.raw),
    },
  });
}
