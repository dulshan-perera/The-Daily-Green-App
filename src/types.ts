export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: 'kg' | 'pack' | 'piece' | 'bunch';
  category: string;
  image: string;
  organic: boolean;
  stock: number;
  badge?: 'Best Seller' | 'New' | 'Seasonal' | 'Discounted';
  color: string; // Tailwind bg-color class (e.g., 'bg-red-50')
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryDate: string;
  deliverySlot: string; // e.g. 'Morning (8 AM - 12 PM)', 'Afternoon (1 PM - 5 PM)'
  paymentMethod: 'cod' | 'bank_transfer' | 'card';
  specialNotes?: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    unit: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  couponCode?: string;
  discount: number;
  total: number;
  status: 'pending' | 'preparing' | 'shipping' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend: number;
  description: string;
}
