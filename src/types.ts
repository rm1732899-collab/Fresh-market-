export interface Product {
  id: string;
  name: string;
  bengaliName: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  unit: string;
  stock: number;
  description: string;
  featured: boolean;
  bestSeller: boolean;
  rating: number;
  isOrganic?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  icon?: string;
}

export interface OrderItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerMobile: string;
  address: string;
  landmark?: string;
  paymentMode: 'UPI' | 'Razorpay' | 'COD';
  deliverySlot: string;
  deliveryDate: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  couponDiscount: number;
  totalPrice: number;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Out for Delivery' | 'Delivered';
  createdAt: string;
  deliveryBoyName?: string;
  deliveryBoyMobile?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  description: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  type: 'hero' | 'promo' | 'flash';
}

export interface UserProfile {
  mobile: string;
  name?: string;
  email?: string;
  addresses?: string[];
  referralCode?: string;
  referredBy?: string;
  savedAddresses?: Array<{ id: string; type: string; address: string; landmark: string }>;
  role: 'customer' | 'admin' | 'driver';
  createdAt: string;
}

export interface AppSettings {
  deliveryCharges: number;
  freeDeliveryThreshold: number;
  deliverySlotTimes: string[];
  deliveryAreas: string[];
  whatsAppNumber: string;
  paymentGatewayKey: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
}
