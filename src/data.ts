import { Product, Coupon } from './types';

export const CATEGORIES = [
  'All Produce',
  'Leafy Greens',
  'Roots & Tubers',
  'Nightshades & Pods',
  'Alliums & Brassicas',
  'Fresh Fruits',
  'Herbs & Extras'
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Roma Tomatoes',
    description: 'Vibrant, sun-ripened red tomatoes. Sweet, juicy, and perfect for fresh salads, homemade sauces, or roasting.',
    price: 3.49,
    unit: 'kg',
    category: 'Nightshades & Pods',
    image: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 45,
    badge: 'Best Seller',
    color: 'bg-red-50'
  },
  {
    id: 'p2',
    name: 'Organic Sweet Carrots',
    description: 'Freshly pulled from local organic soils. Crisp, sweet, and packed with vitamins. Great for snacking or stews.',
    price: 2.89,
    unit: 'kg',
    category: 'Roots & Tubers',
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 60,
    badge: 'Seasonal',
    color: 'bg-orange-50'
  },
  {
    id: 'p3',
    name: 'Pre-Washed Baby Spinach',
    description: 'Tender baby spinach leaves, triple-washed and spin-dried. Ready to eat as a salad base or sautéed in seconds.',
    price: 3.99,
    unit: 'pack',
    category: 'Leafy Greens',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 25,
    badge: 'Best Seller',
    color: 'bg-emerald-50'
  },
  {
    id: 'p4',
    name: 'Crisp Bell Peppers (Mix)',
    description: 'A colorful pack of vibrant red, yellow, and green bell peppers. Crunchy flesh with a sweet, mild flavor.',
    price: 4.29,
    unit: 'pack',
    category: 'Nightshades & Pods',
    image: 'https://images.unsplash.com/photo-1566393028639-d108a42c46a7?w=600&auto=format&fit=crop&q=80',
    organic: false,
    stock: 35,
    color: 'bg-amber-50'
  },
  {
    id: 'p5',
    name: 'Farm-Fresh Broccoli',
    description: 'Dense, tight green crowns on crisp stalks. Rich in fiber, iron, and vitamin C. Ideal for steaming or roasting.',
    price: 2.49,
    unit: 'piece',
    category: 'Alliums & Brassicas',
    image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 40,
    badge: 'New',
    color: 'bg-green-50'
  },
  {
    id: 'p6',
    name: 'Premium Hass Avocados',
    description: 'Creamy and buttery avocados with a rich flavor. Perfect for fresh guacamole, toast toppings, or salads.',
    price: 1.79,
    unit: 'piece',
    category: 'Fresh Fruits',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&auto=format&fit=crop&q=80',
    organic: false,
    stock: 50,
    badge: 'Best Seller',
    color: 'bg-teal-50'
  },
  {
    id: 'p7',
    name: 'Crisp Gala Apples',
    description: 'Crisp, sweet, and aromatic. These red-striped Gala apples make a fantastic healthy snack or salad addition.',
    price: 3.19,
    unit: 'kg',
    category: 'Fresh Fruits',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 75,
    color: 'bg-red-50'
  },
  {
    id: 'p8',
    name: 'Purple-Skin Red Onions',
    description: 'Plump, crispy red onions with a mild, sweet-spicy bite. Excellent raw in sandwiches or caramelized in pans.',
    price: 1.99,
    unit: 'kg',
    category: 'Alliums & Brassicas',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83766a4?w=600&auto=format&fit=crop&q=80',
    organic: false,
    stock: 90,
    color: 'bg-fuchsia-50'
  },
  {
    id: 'p9',
    name: 'Aromatic White Garlic',
    description: 'Heirloom garlic bulbs with powerful, rich essential oils. Elevates any culinary dish instantly.',
    price: 1.25,
    unit: 'pack',
    category: 'Alliums & Brassicas',
    image: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 80,
    color: 'bg-stone-50'
  },
  {
    id: 'p10',
    name: 'Gold Yukon Potatoes',
    description: 'Creamy, buttery texture with yellow flesh. Ideal for mashing, baking golden-brown wedges, or boiling in soups.',
    price: 2.29,
    unit: 'kg',
    category: 'Roots & Tubers',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80',
    organic: false,
    stock: 120,
    color: 'bg-yellow-50'
  },
  {
    id: 'p11',
    name: 'Sweet Blueberries',
    description: 'Fresh, juicy, and packed with vital antioxidants. Enjoy by the handful, in smoothies, or over yogurt breakfast bowls.',
    price: 4.49,
    unit: 'pack',
    category: 'Fresh Fruits',
    image: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 30,
    badge: 'Seasonal',
    color: 'bg-blue-50'
  },
  {
    id: 'p12',
    name: 'Fragrant Fresh Cilantro',
    description: 'Crisp green herbs with a bright, citrusy-pepper fragrance. Picked daily, perfect for fresh garnishes and salsas.',
    price: 1.20,
    unit: 'bunch',
    category: 'Herbs & Extras',
    image: 'https://images.unsplash.com/photo-1514944224746-6bba5b09e5c2?w=600&auto=format&fit=crop&q=80',
    organic: true,
    stock: 35,
    badge: 'New',
    color: 'bg-emerald-50'
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'FRESH10',
    discountType: 'percentage',
    value: 10,
    minSpend: 15,
    description: '10% OFF on fresh vegetables (minimum spend $15)'
  },
  {
    code: 'VEGLOVE5',
    discountType: 'fixed',
    value: 5.00,
    minSpend: 25,
    description: '$5.00 OFF on orders over $25'
  },
  {
    code: 'FREEVEG',
    discountType: 'percentage',
    value: 100, // We will interpret this to make delivery fee $0.00
    minSpend: 20,
    description: 'Free Delivery for orders above $20'
  }
];
