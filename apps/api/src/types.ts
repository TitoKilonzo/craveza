export type Role = 'customer' | 'admin' | 'staff';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled';
export type PaymentMethod = 'mpesa' | 'cash';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: Role;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  imageUrl: string;
  badge: string | null;
  isFeatured: boolean;
  isAvailable: boolean;
  stockQuantity: number | null;
  prepMinutes: number;
  rating: number;
  reviewCount: number;
}

export interface OrderLineInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryAddress?: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  userId?: string | null;
  items: OrderLineInput[];
}
