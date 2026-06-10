import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { Product, Category, Order, Coupon, Banner, AppSettings, UserProfile } from './src/types';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Path for persistent data storage
const DB_FILE_PATH = path.join(__dirname, 'db_data.json');

// Initial default settings
const defaultSettings: AppSettings = {
  deliveryCharges: 40,
  freeDeliveryThreshold: 500,
  deliverySlotTimes: [
    'Morning: 8:00 AM - 11:00 AM',
    'Evening: 5:00 PM - 10:00 PM'
  ],
  deliveryAreas: ['Jadavpur', 'Santoshpur', 'Garia', 'Dhakuria', 'Tollygunge', 'Baghajatin', 'Selimpur'],
  whatsAppNumber: '8013422821',
  paymentGatewayKey: 'rzp_test_freshmarket123',
  emailNotifications: true,
  smsNotifications: true
};

// Initial default categories
const defaultCategories: Category[] = [
  { id: 'fresh-fish', name: 'Fresh Fish', slug: 'fresh-fish', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600&auto=format&fit=crop', icon: 'Fish' },
  { id: 'fresh-meat', name: 'Fresh Meat', slug: 'fresh-meat', image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=600&auto=format&fit=crop', icon: 'Beef' },
  { id: 'chicken', name: 'Chicken', slug: 'chicken', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=600&auto=format&fit=crop', icon: 'Egg' },
  { id: 'prawns', name: 'Prawns', slug: 'prawns', image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?q=80&w=600&auto=format&fit=crop', icon: 'Waves' },
  { id: 'eggs', name: 'Eggs', slug: 'eggs', image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?q=80&w=600&auto=format&fit=crop', icon: 'Disc' },
  { id: 'fruits', name: 'Fruits', slug: 'fruits', image: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?q=80&w=600&auto=format&fit=crop', icon: 'Apple' },
  { id: 'vegetables', name: 'Vegetables', slug: 'vegetables', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop', icon: 'Leaf' },
  { id: 'combo-offers', name: 'Combo Offers', slug: 'combo-offers', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop', icon: 'Gift' }
];

// Initial default products
const defaultProducts: Product[] = [
  {
    id: 'p1',
    name: 'Rui Fish Medium Cut',
    bengaliName: 'রুই মাছ কাটা',
    price: 320,
    originalPrice: 380,
    category: 'fresh-fish',
    image: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 15,
    description: 'Freshwater Rohu (Rui) cleaned and neatly cut into curry pieces. Sourced daily from local Kolkata bheris. Perfect for Bengali Macher Jhol.',
    featured: true,
    bestSeller: true,
    rating: 4.8,
    isOrganic: true
  },
  {
    id: 'p2',
    name: 'Vetki Fillet Premium',
    bengaliName: 'ভেটকি ফিলেট',
    price: 780,
    originalPrice: 850,
    category: 'fresh-fish',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 8,
    description: 'Boneless and skinless high-quality Basa/Kolkata Vetki fillets. Ideal for crispy fish fries, baked fish, or traditional fish fingers.',
    featured: true,
    bestSeller: false,
    rating: 4.9,
    isOrganic: false
  },
  {
    id: 'p3',
    name: 'Ganga Pabda Medium',
    bengaliName: 'পাবদা মাছ',
    price: 490,
    originalPrice: 550,
    category: 'fresh-fish',
    image: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 12,
    description: 'Exquisite freshwater Pabda fish, known for its sweet taste and delicate single-centered bone structure. Best enjoyed with mustard/poppy paste.',
    featured: false,
    bestSeller: true,
    rating: 4.7,
    isOrganic: true
  },
  {
    id: 'p4',
    name: 'Kolkata Bagda Prawns Jumbo',
    bengaliName: 'বাগদা চিংড়ি',
    price: 690,
    originalPrice: 750,
    category: 'prawns',
    image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 10,
    description: 'Premium Tiger Prawns (Bagda Chingri). Intact head-on, extremely juicy, and sourced directly from fresh coastal estuary waters of Bengal.',
    featured: true,
    bestSeller: true,
    rating: 4.9
  },
  {
    id: 'p5',
    name: 'Premium Bengali Mutton Curry Cut',
    bengaliName: 'পাঁঠা বা খাসির মাংস',
    price: 790,
    originalPrice: 840,
    category: 'fresh-meat',
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 20,
    description: 'Tender and juicy Bengal goat meat. Carefully selected lean cuts, bones, and fatty pieces chopped into bite-sized curry cuts. Handcrafted for Sunday family lunch.',
    featured: true,
    bestSeller: true,
    rating: 4.9,
    isOrganic: true
  },
  {
    id: 'p6',
    name: 'Fresh Chicken Curry Cut (Skinless)',
    bengaliName: 'মুরগির মাংস',
    price: 210,
    originalPrice: 240,
    category: 'chicken',
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 35,
    description: 'Farm-fresh, clean, hormone-free chicken cut into premium pieces. High protein, juicy, perfect for traditional chicken curry or Kosha prep.',
    featured: false,
    bestSeller: true,
    rating: 4.6
  },
  {
    id: 'p7',
    name: 'Hormone-Free Chicken Breast Boneless',
    bengaliName: 'চিকেন ব্রেস্ট বোনলেস',
    price: 290,
    originalPrice: 340,
    category: 'chicken',
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 18,
    description: 'Rich, tender, boneless breast pieces ideal for baking, salads, grills, kebab skewers, or continental chicken steaks.',
    featured: true,
    bestSeller: false,
    rating: 4.7
  },
  {
    id: 'p8',
    name: 'Premium White Farm Eggs',
    bengaliName: 'ফার্মের ডিম',
    price: 80,
    originalPrice: 90,
    category: 'eggs',
    image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?q=80&w=600&auto=format&fit=crop',
    unit: '12 Pcs',
    stock: 100,
    description: 'Healthy, nutrient-packed White eggs sourced from high-quality farms. Handpicked, disinfected, and wrapped securely in pulp cases.',
    featured: false,
    bestSeller: true,
    rating: 4.8
  },
  {
    id: 'p9',
    name: 'Himsagar Mangoes (Premium)',
    bengaliName: 'হিমসাগর আম',
    price: 110,
    originalPrice: 150,
    category: 'fruits',
    image: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 25,
    description: 'The golden sweet treasure of West Bengal. Premium, non-carbide naturally ripened Himsagar mangoes with zero fibrous pulp. Extremely aromatic.',
    featured: true,
    bestSeller: true,
    rating: 4.9,
    isOrganic: true
  },
  {
    id: 'p10',
    name: 'Jyoti Potatoes Premium',
    bengaliName: 'জ্যোতি আলু',
    price: 28,
    originalPrice: 35,
    category: 'vegetables',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 150,
    description: 'Freshly harvested Jyoti potatoes from farmers in Hooghly. Perfect shape, thin-skinned, ideal for all regular curries or fried Alu Bhaja.',
    featured: false,
    bestSeller: true,
    rating: 4.5
  },
  {
    id: 'p11',
    name: 'Local Red Onion (Peaj)',
    bengaliName: 'পেঁয়াজ',
    price: 45,
    originalPrice: 55,
    category: 'vegetables',
    image: 'https://images.unsplash.com/photo-1508747703725-719ae257c14a?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 120,
    description: 'Crisp, pungent red onions sourced from local markets. Hand-graded, dry-cured, and highly vital for culinary bases and fish/meat curries.',
    featured: false,
    bestSeller: false,
    rating: 4.6
  },
  {
    id: 'p12',
    name: 'Fresh Deshi Tomato',
    bengaliName: 'দেশি টমেটো',
    price: 35,
    originalPrice: 45,
    category: 'vegetables',
    image: 'https://images.unsplash.com/photo-1595855759920-86582396756a?q=80&w=600&auto=format&fit=crop',
    unit: '1 kg',
    stock: 80,
    description: 'Naturally sun-ripened, tangy red tomatoes. Grown locally, high moisture, filled with antioxidants. Essential for Kolkata Mutton curry base.',
    featured: false,
    bestSeller: true,
    rating: 4.7,
    isOrganic: true
  },
  {
    id: 'p13',
    name: 'Sunday Special Mutton & Veg Feast Combo',
    bengaliName: 'রবিবারের খাসির মাংস কম্বো',
    price: 849,
    originalPrice: 950,
    category: 'combo-offers',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop',
    unit: '1 Pack',
    stock: 12,
    description: 'Includes 1kg Bengal Premium Mutton Cut, 1kg Hooghly Jyoti Potatoes, 500g Red Onions, and 1 Pack of Premium Garam Masala. Complete set for a super dinner!',
    featured: true,
    bestSeller: true,
    rating: 4.95,
    isOrganic: true
  },
  {
    id: 'p14',
    name: 'Super Healthy Veggie Basket',
    bengaliName: 'সবজি ঝুড়ি কম্বো অফার',
    price: 249,
    originalPrice: 320,
    category: 'combo-offers',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop',
    unit: '1 Basket',
    stock: 18,
    description: 'Contains 2kg Potatoes, 1kg Onions, 1kg Tangy Tomatoes, 500g Cucumbers, 500g Pointed Gourd (Patol), and 250g Green Chillies. Cleaned and hygiene-packed.',
    featured: true,
    bestSeller: false,
    rating: 4.8,
    isOrganic: true
  }
];

const defaultCoupons: Coupon[] = [
  { id: 'c1', code: 'FRESH50', discountType: 'fixed', discountValue: 50, minOrderAmount: 499, description: '₹50 Flat OFF on fresh products for orders above ₹499' },
  { id: 'c2', code: 'KOLKATA15', discountType: 'percentage', discountValue: 15, minOrderAmount: 799, description: '15% Off on premium Fish & Meat orders above ₹799 (Max ₹150 discount)' },
  { id: 'c3', code: 'FREEWELCOME', discountType: 'percentage', discountValue: 10, minOrderAmount: 299, description: '10% instant discount on your first online order' }
];

const defaultBanners: Banner[] = [
  { id: 'b1', title: 'FRESH FISH & PREMIUM MEAT', subtitle: 'Sourced daily from bheris & local farms. Same day express delivery in Jadavpur!', image: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?q=80&w=1200&auto=format&fit=crop', type: 'hero', link: '#categories' },
  { id: 'b2', title: 'SUNDAY MUTTON & CHICKEN FEAST', subtitle: 'Flat 15% OFF on Combo packs. Check best prices today.', image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=1200&auto=format&fit=crop', type: 'promo', link: '/category/combo-offers' },
  { id: 'b3', title: '100% Organic Local Vegetables', subtitle: 'Directly from Hooghly farm beds to Kolkata tables.', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1200&auto=format&fit=crop', type: 'flash', link: '/category/vegetables' }
];

// Initial mock orders
const defaultOrders: Order[] = [
  {
    id: 'FMOD-8321',
    customerName: 'Aritra Sen',
    customerMobile: '9830012345',
    address: '24B Raja S.C. Mullick Road, Jadavpur',
    landmark: 'Near Jadavpur University Gate 3',
    paymentMode: 'UPI',
    deliverySlot: 'Morning: 8:00 AM - 11:00 AM',
    deliveryDate: '2026-06-09',
    items: [
      { product: defaultProducts[0], quantity: 1 }, // Rui Cut
      { product: defaultProducts[11], quantity: 2 } // Tomato
    ],
    subtotal: 390,
    deliveryCharges: 40,
    couponDiscount: 0,
    totalPrice: 430,
    status: 'Pending',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  },
  {
    id: 'FMOD-7842',
    customerName: 'Mousumi Das',
    customerMobile: '8013422821',
    address: 'Flat 3C, Santoshpur Avenue',
    landmark: 'Opposite Santoshpur Lake',
    paymentMode: 'COD',
    deliverySlot: 'Evening: 5:00 PM - 10:00 PM',
    deliveryDate: '2026-06-09',
    items: [
      { product: defaultProducts[4], quantity: 1 }, // Mutton
      { product: defaultProducts[9], quantity: 3 }  // Potato
    ],
    subtotal: 874,
    deliveryCharges: 0,
    couponDiscount: 50, // Coupon code used
    totalPrice: 824,
    status: 'Delivered',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 24 hours ago
    deliveryBoyName: 'Subhasish Haldar',
    deliveryBoyMobile: '9007623412'
  }
];

// Initial User Profiles
const defaultUsers: UserProfile[] = [
  {
    mobile: '8013422821',
    name: 'Rajesh Mondal',
    email: 'rajeshmondal200011@gmail.com',
    addresses: ['Jadavpur Station Road, Kolkata', '4/1 Baghajatin, Kolkata'],
    savedAddresses: [
      { id: '1', type: 'Home', address: 'Jadavpur Station Road, Kolkata', landmark: 'Near Kali Temple' },
      { id: '2', type: 'Office', address: '4/1 Baghajatin, Kolkata', landmark: 'Near Baghajatin Crossing' }
    ],
    referralCode: 'FRESHRAJ7',
    role: 'customer',
    createdAt: new Date().toISOString()
  },
  {
    mobile: '9999999999',
    name: 'Fresh Market Admin',
    email: 'admin@freshmarket.in',
    role: 'admin',
    createdAt: new Date().toISOString()
  },
  {
    mobile: '8888888888',
    name: 'Joy Gopal (Deliverer)',
    email: 'joygopal@freshmarket.in',
    role: 'driver',
    createdAt: new Date().toISOString()
  }
];

interface DBStructure {
  products: Product[];
  categories: Category[];
  orders: Order[];
  coupons: Coupon[];
  banners: Banner[];
  settings: AppSettings;
  users: UserProfile[];
}

// Memory database loaded on demand
let db: DBStructure = {
  products: defaultProducts,
  categories: defaultCategories,
  orders: defaultOrders,
  coupons: defaultCoupons,
  banners: defaultBanners,
  settings: defaultSettings,
  users: defaultUsers
};

// Functions to load and save data
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      db = JSON.parse(data);
    } else {
      saveDB();
    }
  } catch (error) {
    console.error("Error reading database file, using fallback in-memory state:", error);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// Initial DB load
loadDB();

// API ENDPOINTS

// 1. App Configuration and settings
app.get('/api/settings', (req, res) => {
  res.json(db.settings);
});

app.post('/api/settings', (req, res) => {
  db.settings = { ...db.settings, ...req.body };
  saveDB();
  res.json({ message: 'Settings updated successfully', settings: db.settings });
});

// 2. Categories Ends
app.get('/api/categories', (req, res) => {
  res.json(db.categories);
});

app.post('/api/categories', (req, res) => {
  const newCat: Category = {
    id: req.body.id || `category-${Date.now()}`,
    name: req.body.name,
    slug: req.body.slug || req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    image: req.body.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop',
    icon: req.body.icon || 'Leaf'
  };
  db.categories.push(newCat);
  saveDB();
  res.status(201).json({ message: 'Category added successfully', category: newCat });
});

app.put('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.categories.findIndex(c => c.id === id);
  if (idx !== -1) {
    db.categories[idx] = { ...db.categories[idx], ...req.body };
    saveDB();
    res.json({ message: 'Category updated', category: db.categories[idx] });
  } else {
    res.status(404).json({ error: 'Category not found' });
  }
});

app.delete('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  db.categories = db.categories.filter(c => c.id !== id);
  saveDB();
  res.json({ message: 'Category deleted' });
});

// 3. Products Ends
app.get('/api/products', (req, res) => {
  res.json(db.products);
});

app.post('/api/products', (req, res) => {
  const newProd: Product = {
    id: req.body.id || `p-${Date.now()}`,
    name: req.body.name,
    bengaliName: req.body.bengaliName || '',
    price: Number(req.body.price),
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    category: req.body.category,
    image: req.body.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop',
    unit: req.body.unit || '1 kg',
    stock: Number(req.body.stock ?? 20),
    description: req.body.description || '',
    featured: !!req.body.featured,
    bestSeller: !!req.body.bestSeller,
    rating: Number(req.body.rating ?? 4.5),
    isOrganic: !!req.body.isOrganic
  };
  db.products.push(newProd);
  saveDB();
  res.status(201).json({ message: 'Product added successfully', product: newProd });
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.products.findIndex(p => p.id === id);
  if (idx !== -1) {
    db.products[idx] = {
      ...db.products[idx],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : db.products[idx].price,
      originalPrice: req.body.originalPrice !== undefined ? (req.body.originalPrice ? Number(req.body.originalPrice) : undefined) : db.products[idx].originalPrice,
      stock: req.body.stock !== undefined ? Number(req.body.stock) : db.products[idx].stock,
    };
    saveDB();
    res.json({ message: 'Product updated', product: db.products[idx] });
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  db.products = db.products.filter(p => p.id !== id);
  saveDB();
  res.json({ message: 'Product deleted' });
});

// 4. Coupons Ends
app.get('/api/coupons', (req, res) => {
  res.json(db.coupons);
});

app.post('/api/coupons', (req, res) => {
  const newCoupon: Coupon = {
    id: `coupon-${Date.now()}`,
    code: req.body.code.toUpperCase(),
    discountType: req.body.discountType || 'fixed',
    discountValue: Number(req.body.discountValue),
    minOrderAmount: Number(req.body.minOrderAmount ?? 0),
    description: req.body.description || ''
  };
  db.coupons.push(newCoupon);
  saveDB();
  res.status(201).json({ message: 'Coupon added successfully', coupon: newCoupon });
});

app.delete('/api/coupons/:id', (req, res) => {
  const { id } = req.params;
  db.coupons = db.coupons.filter(c => c.id !== id);
  saveDB();
  res.json({ message: 'Coupon deleted' });
});

// 5. Orders Ends
app.get('/api/orders', (req, res) => {
  const { mobile } = req.query;
  if (mobile) {
    const mobileStr = String(mobile).trim();
    // Return orders belonging to custom user
    const filtered = db.orders.filter(o => o.customerMobile.replace(/\s+/g,'').includes(mobileStr.replace(/\s+/g,'')) || o.customerMobile.includes(mobileStr));
    return res.json(filtered);
  }
  res.json(db.orders);
});

app.post('/api/orders', (req, res) => {
  const { customerName, customerMobile, address, landmark, paymentMode, deliverySlot, deliveryDate, items, subtotal, deliveryCharges, couponDiscount, totalPrice } = req.body;
  
  if (!customerName || !customerMobile || !address || !items || items.length === 0) {
    return res.status(400).json({ error: 'Required fields missing' });
  }

  // Create clean order object
  const newOrder: Order = {
    id: `FMOD-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName,
    customerMobile,
    address,
    landmark,
    paymentMode,
    deliverySlot,
    deliveryDate: deliveryDate || new Date().toISOString().split('T')[0],
    items,
    subtotal: Number(subtotal),
    deliveryCharges: Number(deliveryCharges),
    couponDiscount: Number(couponDiscount ?? 0),
    totalPrice: Number(totalPrice),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  // Dedulgent stock counting
  newOrder.items.forEach(orderItem => {
    const prodIdx = db.products.findIndex(p => p.id === orderItem.product.id);
    if (prodIdx !== -1) {
      db.products[prodIdx].stock = Math.max(0, db.products[prodIdx].stock - orderItem.quantity);
    }
  });

  db.orders.push(newOrder);
  saveDB();

  res.status(201).json({ message: 'Order placed successfully', order: newOrder });
});

app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.orders.findIndex(o => o.id === id);
  if (idx !== -1) {
    db.orders[idx] = {
      ...db.orders[idx],
      ...req.body
    };
    saveDB();
    res.json({ message: 'Order updated', order: db.orders[idx] });
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  db.orders = db.orders.filter(o => o.id !== id);
  saveDB();
  res.json({ message: 'Order deleted' });
});

// 6. Banners
app.get('/api/banners', (req, res) => {
  res.json(db.banners);
});

app.post('/api/banners', (req, res) => {
  const newBanner: Banner = {
    id: `banner-${Date.now()}`,
    title: req.body.title,
    subtitle: req.body.subtitle,
    image: req.body.image,
    link: req.body.link,
    type: req.body.type || 'hero'
  };
  db.banners.push(newBanner);
  saveDB();
  res.status(201).json({ message: 'Banner added successfully', banner: newBanner });
});

app.delete('/api/banners/:id', (req, res) => {
  const { id } = req.params;
  db.banners = db.banners.filter(b => b.id !== id);
  saveDB();
  res.json({ message: 'Banner deleted' });
});

// 7. OTP Logins and Auth Actions
app.post('/api/auth/otp-send', (req, res) => {
  const { mobile } = req.body;
  if (!mobile) {
    return res.status(400).json({ error: 'Mobile number is required' });
  }
  // Behave realistically, any number can receive verification. Send back code "123456" for ease-of-use
  res.json({ success: true, message: 'OTP sent successfully to ' + mobile, otpCode: '123456' });
});

app.post('/api/auth/otp-verify', (req, res) => {
  const { mobile, otpCode, name, email } = req.body;
  if (!mobile || !otpCode) {
    return res.status(400).json({ error: 'Mobile and OTP required' });
  }

  if (otpCode !== '123456') {
    return res.status(400).json({ error: 'Invalid OTP code. Please use "123456" for testing.' });
  }

  // Find or create profile
  let user = db.users.find(u => u.mobile === mobile);
  if (!user) {
    // Create new profile
    const refCode = `FRESH${mobile.slice(-4)}${Math.floor(100 + Math.random() * 900)}`;
    user = {
      mobile,
      name: name || 'Fresh Customer',
      email: email || '',
      addresses: [],
      savedAddresses: [],
      referralCode: refCode,
      role: mobile === '9999999999' ? 'admin' : (mobile === '8888888888' ? 'driver' : 'customer'),
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDB();
  } else if (name && !user.name) {
    user.name = name;
    if (email) user.email = email;
    saveDB();
  }

  res.json({ success: true, user, token: `mock-jwt-session-${mobile}` });
});

// Update Profile
app.put('/api/auth/profile/:mobile', (req, res) => {
  const { mobile } = req.params;
  const idx = db.users.findIndex(u => u.mobile === mobile);
  if (idx !== -1) {
    db.users[idx] = {
      ...db.users[idx],
      ...req.body
    };
    saveDB();
    res.json({ success: true, user: db.users[idx] });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Get all users (Admin panel)
app.get('/api/users', (req, res) => {
  res.json(db.users);
});

// 8. Analytics Endpoints
app.get('/api/analytics/summary', (req, res) => {
  const totalSales = db.orders.reduce((acc, order) => acc + (order.status !== 'Pending' ? order.totalPrice : 0), 0);
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter(o => o.status === 'Pending').length;
  const totalCustomers = db.users.filter(u => u.role === 'customer').length;

  // Compute category sales splits
  const categorySales: Record<string, number> = {};
  db.orders.forEach(order => {
    order.items.forEach(item => {
      const cat = item.product.category;
      const amt = item.product.price * item.quantity;
      categorySales[cat] = (categorySales[cat] || 0) + amt;
    });
  });

  // Past 7 days sales timeline helper
  const dailyTimeline = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const daySales = db.orders
      .filter(o => o.createdAt.startsWith(dateStr) && o.status !== 'Pending')
      .reduce((sum, o) => sum + o.totalPrice, 0);
    const dayOrders = db.orders
      .filter(o => o.createdAt.startsWith(dateStr)).length;
    return { date: dateStr, sales: daySales, orders: dayOrders };
  }).reverse();

  res.json({
    totalSales,
    totalOrders,
    pendingOrders,
    totalCustomers,
    categorySales,
    dailyTimeline
  });
});

// Vite Middleware Integration for client routing and static serves over Cloud Run
const isProduction = process.env.NODE_ENV === 'production';
console.log(`Starting server. Mode: ${isProduction ? 'Production' : 'Development'}`);

if (!isProduction) {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Bind to 0.0.0.0 and process default port 3000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Fresh Market full-stack server running at http://0.0.0.0:${PORT}`);
});
