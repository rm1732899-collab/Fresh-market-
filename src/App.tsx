import React, { useState, useEffect } from 'react';
import { Product, Category, Coupon, Banner, Order, UserProfile, AppSettings } from './types';
import { Header } from './components/Header';
import { CategoryNav } from './components/CategoryNav';
import { ProductCard } from './components/ProductCard';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { DriverPanel } from './components/DriverPanel';
import { ExportModal } from './components/ExportModal';
import { 
  ShoppingCart, Heart, X, Trash2, Tag, ShieldCheck, MapPin, Phone, Clock, 
  CheckCircle2, AlertTriangle, User, MessageCircle, Calendar, Plus, ExternalLink
} from 'lucide-react';

export default function App() {
  // Current app modes: 'storefront' | 'admin' | 'driver'
  const [appMode, setAppMode] = useState<'storefront' | 'admin' | 'driver'>('storefront');

  // Backend Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Cart State (stored locally)
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');

  // Selected Product detail Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Local Wishlist Storage
  const [wishlist, setWishlist] = useState<Product[]>([]);

  // User Authentication State (Persistent or Simulated)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loginMobile, setLoginMobile] = useState('');
  const [loginName, setLoginName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Checkout Form States
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutMobile, setCheckoutMobile] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutLandmark, setCheckoutLandmark] = useState('');
  const [checkoutSlot, setCheckoutSlot] = useState('');
  const [checkoutPayment, setCheckoutPayment] = useState<'UPI' | 'Razorpay' | 'COD'>('COD');

  // View Drawers / Overlays
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showWishlistDrawer, setShowWishlistDrawer] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'none' | 'form' | 'success'>('none');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Order Tracking module
  const [trackPhoneInput, setTrackPhoneInput] = useState('');
  const [orderTrackingHistory, setOrderTrackingHistory] = useState<Order[]>([]);
  const [showTrackerModal, setShowTrackerModal] = useState(false);

  // Loading indicator helper
  const [loading, setLoading] = useState(true);

  // Loaded once on component render
  useEffect(() => {
    loadStorefrontData();
    // Load local cart/wishlist
    const localCart = localStorage.getItem('fm_cart');
    if (localCart) {
      try { setCart(JSON.parse(localCart)); } catch(e){}
    }
    const localWish = localStorage.getItem('fm_wishlist');
    if (localWish) {
      try { setWishlist(JSON.parse(localWish)); } catch(e){}
    }
    // Load automatic mock logged user
    const localUser = localStorage.getItem('fm_user');
    if (localUser) {
      try { 
        const u = JSON.parse(localUser);
        setCurrentUser(u);
        setCheckoutName(u.name || '');
        setCheckoutMobile(u.mobile || '');
        if (u.savedAddresses && u.savedAddresses.length > 0) {
          setCheckoutAddress(u.savedAddresses[0].address || '');
          setCheckoutLandmark(u.savedAddresses[0].landmark || '');
        }
      } catch(e){}
    }
  }, []);

  const loadStorefrontData = async () => {
    try {
      setLoading(true);
      const [resProd, resCat, resBanner, resCoupon, resSettings] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/banners').then(r => r.json()),
        fetch('/api/coupons').then(r => r.json()),
        fetch('/api/settings').then(r => r.json())
      ]);

      setProducts(resProd);
      setCategories(resCat);
      setBanners(resBanner);
      setCoupons(resCoupon);
      setSettings(resSettings);

      if (resSettings && resSettings.deliverySlotTimes && resSettings.deliverySlotTimes.length > 0) {
        setCheckoutSlot(resSettings.deliverySlotTimes[0]);
      }
    } catch (err) {
      console.error('Failed to pull stores info:', err);
    } finally {
      setLoading(false);
    }
  };

  // Triggered on any modifications on products, coupons, banners, etc.
  const handleBackendUpdate = () => {
    loadStorefrontData();
  };

  // Local storage cart writer
  const updateCartState = (newCart: typeof cart) => {
    setCart(newCart);
    localStorage.setItem('fm_cart', JSON.stringify(newCart));
  };

  const handleAddToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        alert('Cannot add more, stock limit reached!');
        return;
      }
      const updated = cart.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
      updateCartState(updated);
    } else {
      updateCartState([...cart, { product, quantity: 1 }]);
    }
    // Show a small feedback
    setShowCartDrawer(true);
  };

  const handleUpdateCartQty = (product: Product, quantity: number) => {
    if (quantity <= 0) {
      const filtered = cart.filter(item => item.product.id !== product.id);
      updateCartState(filtered);
    } else {
      const updated = cart.map(item => 
        item.product.id === product.id ? { ...item, quantity } : item
      );
      updateCartState(updated);
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    const filtered = cart.filter(item => item.product.id !== productId);
    updateCartState(filtered);
  };

  const handleBuyNow = (product: Product) => {
    // Clean and replace cart with only this item
    const singleProductCart = [{ product, quantity: 1 }];
    updateCartState(singleProductCart);
    setCheckoutStep('form');
  };

  // Toggle Wishlist Status
  const handleToggleWishlist = (product: Product) => {
    const isExist = wishlist.some(item => item.id === product.id);
    let updated: Product[];
    if (isExist) {
      updated = wishlist.filter(item => item.id !== product.id);
    } else {
      updated = [...wishlist, product];
    }
    setWishlist(updated);
    localStorage.setItem('fm_wishlist', JSON.stringify(updated));
  };

  // Apply Coupon code logic
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponCodeInput) return;

    const codeClean = couponCodeInput.trim().toUpperCase();
    const couponMatch = coupons.find(c => c.code === codeClean);

    if (!couponMatch) {
      setCouponError('Invalid coupon code!');
      setAppliedCoupon(null);
      return;
    }

    const sub = getCartSubtotal();
    if (sub < couponMatch.minOrderAmount) {
      setCouponError(`This coupon requires a minimum subtotal of ₹${couponMatch.minOrderAmount}`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(couponMatch);
  };

  const getCartSubtotal = () => {
    return cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  };

  const getCouponDiscount = () => {
    if (!appliedCoupon) return 0;
    const sub = getCartSubtotal();
    if (appliedCoupon.discountType === 'fixed') {
      return Math.min(appliedCoupon.discountValue, sub);
    } else {
      return Math.round((sub * appliedCoupon.discountValue) / 100);
    }
  };

  const getDeliveryCharge = () => {
    const sub = getCartSubtotal();
    if (sub === 0) return 0;
    const threshold = settings?.freeDeliveryThreshold ?? 500;
    const standardFee = settings?.deliveryCharges ?? 40;
    return sub >= threshold ? 0 : standardFee;
  };

  const getCartTotalPrice = () => {
    return getCartSubtotal() - getCouponDiscount() + getDeliveryCharge();
  };

  // Secure Simulated Authentication Logic
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (!loginMobile || loginMobile.trim().length < 10) {
      setOtpError('Please write a valid 10-digit mobile number.');
      return;
    }

    try {
      const res = await fetch('/api/auth/otp-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: loginMobile.trim() })
      });
      if (res.ok) {
        setOtpSent(true);
      }
    } catch (err) {
      setOtpError('Failed to trigger OTP delivery gateway.');
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (!otpCode) return;

    try {
      const res = await fetch('/api/auth/otp-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: loginMobile.trim(),
          otpCode,
          name: loginName.trim() || undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUser(data.user);
        localStorage.setItem('fm_user', JSON.stringify(data.user));
        setCheckoutName(data.user.name || '');
        setCheckoutMobile(data.user.mobile || '');
        if (data.user.savedAddresses && data.user.savedAddresses.length > 0) {
          setCheckoutAddress(data.user.savedAddresses[0].address || '');
          setCheckoutLandmark(data.user.savedAddresses[0].landmark || '');
        }
        setShowAuthModal(false);
        setOtpSent(false);
        setOtpCode('');
        
        // Log in role specific routing helper
        if (data.user.role === 'admin') {
          setAppMode('admin');
        } else if (data.user.role === 'driver') {
          setAppMode('driver');
        }
      } else {
        setOtpError(data.error || 'Verification failed. Use OTP "123456" for testing.');
      }
    } catch (err) {
      setOtpError('Incorrect request authentication credentials.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fm_user');
    setAppMode('storefront');
  };

  // CHECKOUT GATEWAY PLACE ORDER
  const handlePlaceOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName || !checkoutMobile || !checkoutAddress) {
      alert('Please fill out all mandatory address fields.');
      return;
    }

    if (cart.length === 0) {
      alert('Your basket is empty!');
      return;
    }

    try {
      const sub = getCartSubtotal();
      const disc = getCouponDiscount();
      const del = getDeliveryCharge();
      const grand = getCartTotalPrice();

      const orderPayload = {
        customerName: checkoutName,
        customerMobile: checkoutMobile,
        address: checkoutAddress,
        landmark: checkoutLandmark,
        paymentMode: checkoutPayment,
        deliverySlot: checkoutSlot,
        items: cart,
        subtotal: sub,
        deliveryCharges: del,
        couponDiscount: disc,
        totalPrice: grand
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (res.ok && data.order) {
        setLastPlacedOrder(data.order);
        setCheckoutStep('success');
        // Clear Cart
        updateCartState([]);
        setAppliedCoupon(null);
        setCouponCodeInput('');
        loadStorefrontData(); // update product stock counts
      } else {
        alert(data.error || 'Failed to lodge online order checkout.');
      }
    } catch (err) {
      console.error(err);
      alert('Server network error while checkout. Try COD.');
    }
  };

  // Fetch orders of custom logged user or searched user mobile
  const handleSearchOrderHistory = async (mobileNum: string) => {
    if (!mobileNum) return;
    try {
      const res = await fetch(`/api/orders?mobile=${encodeURIComponent(mobileNum)}`);
      if (res.ok) {
        const orderList = await res.json();
        setOrderTrackingHistory(orderList);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // WHATSAPP DIRECT ORDER GENERATOR
  const getWhatsAppDirectLink = () => {
    const defaultNumber = settings?.whatsAppNumber || '8013422821';
    let text = `*FRESH MARKET ORDER SUBMISSION*\n`;
    text += `━━━━━━━━━━━━━━━━━\n`;
    text += `Customer: ${checkoutName || 'Valued Customer'}\n`;
    text += `Mobile: ${checkoutMobile || 'N/A'}\n`;
    text += `Slot: ${checkoutSlot}\n`;
    text += `Address: ${checkoutAddress}, ${checkoutLandmark}\n\n`;
    text += `*ITEMS PREPPED:*\n`;
    
    cart.forEach((it, idx) => {
      text += `${idx + 1}. ${it.product.name} [${it.product.unit}] x ${it.quantity} - ₹${it.product.price * it.quantity}\n`;
    });

    text += `\nSubtotal: ₹${getCartSubtotal()}\n`;
    if (appliedCoupon) {
      text += `Coupon (${appliedCoupon.code}): -₹${getCouponDiscount()}\n`;
    }
    text += `Delivery Charges: ₹${getDeliveryCharge()}\n`;
    text += `*Total To Pay: ₹${getCartTotalPrice()}*\n`;
    text += `━━━━━━━━━━━━━━━━━\n`;
    text += `Payment Mode Preferred: ${checkoutPayment || 'COD'}\n`;

    return `https://wa.me/91${defaultNumber}?text=${encodeURIComponent(text)}`;
  };

  // Filter products by dynamic category and search term rules
  const getFilteredProducts = () => {
    return products.filter(prod => {
      const matchesCategory = selectedCategory ? (prod.category === selectedCategory) : true;
      const termClean = searchTerm.toLowerCase().trim();
      const matchesSearch = termClean
        ? (prod.name.toLowerCase().includes(termClean) || 
           prod.bengaliName.toLowerCase().includes(termClean) || 
           prod.category.toLowerCase().includes(termClean))
        : true;
      return matchesCategory && matchesSearch;
    });
  };

  // Primary slider hero banners filtered
  const heroBanners = banners.filter(b => b.type === 'hero');
  const promoBanners = banners.filter(b => b.type === 'promo' || b.type === 'flash');

  // Check if item is wishlisted
  const isItemWishlisted = (p: Product) => wishlist.some(item => item.id === p.id);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center font-sans">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-650 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h1 className="text-lg font-black text-gray-900 tracking-widest uppercase">FRESH MARKET SOURCING...</h1>
          <p className="text-xs text-gray-500 font-mono">Sourcing fresh fish, chicken & organic veggies directly from local Kolkata farms</p>
        </div>
      </div>
    );
  }

  // Redirect views for back-end panels
  if (appMode === 'admin') {
    return (
      <AdminPanel 
        onBackendUpdate={handleBackendUpdate} 
        onClose={() => setAppMode('storefront')} 
      />
    );
  }

  if (appMode === 'driver') {
    if (!currentUser || currentUser.role !== 'driver') {
      return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center font-sans p-6 text-center">
          <AlertTriangle size={36} className="text-red-500 mb-3" />
          <h1 className="text-lg font-black">Driver Portal Authentication Required</h1>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">Please log in using the pre-seeded Deliverer Phone 8888888888 using the storefront login overlay first.</p>
          <button 
            onClick={() => setAppMode('storefront')}
            className="mt-6 bg-red-650 text-white font-bold py-2 px-6 rounded-xl hover:bg-red-700 transition"
          >
            Back to Customer Storefront
          </button>
        </div>
      );
    }

    return (
      <DriverPanel 
        driverUser={currentUser} 
        onLogout={handleLogout} 
        onBackendUpdate={handleBackendUpdate} 
      />
    );
  }

  return (
    <div id="customer-storefront-wrapper" className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-800 relative antialiased leading-relaxed Selection:bg-red-500 Selection:text-white">
      
      {/* Header Container */}
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        cartTotal={getCartTotalPrice()}
        onCartClick={() => setShowCartDrawer(true)}
        user={currentUser}
        onProfileClick={() => {
          if (currentUser) {
            handleSearchOrderHistory(currentUser.mobile);
            setShowTrackerModal(true);
          } else {
            setShowAuthModal(true);
          }
        }}
        onAdminClick={() => setAppMode('admin')}
        onDriverClick={() => {
          if (currentUser && currentUser.role === 'driver') {
            setAppMode('driver');
          } else {
            // Pre-fill deliverer auth trigger for ease
            alert('To access driver workflow, log in as driver: 8888888888 (use OTP 123456)');
            setLoginMobile('8888888888');
            setShowAuthModal(true);
          }
        }}
        onWishlistClick={() => setShowWishlistDrawer(true)}
        onExportClick={() => setShowExportModal(true)}
      />

      {/* Hero Interactive Slider Banner */}
      {heroBanners.length > 0 && !selectedCategory && !searchTerm && (
        <section id="hero-carousel-block" className="relative h-[250px] md:h-[350px] bg-slate-900 overflow-hidden select-none">
          <div className="absolute inset-0">
            <img 
              src={heroBanners[0].image} 
              alt={heroBanners[0].title}
              className="w-full h-full object-cover opacity-65"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/30 to-transparent"></div>
          </div>

          <div className="absolute inset-x-0 bottom-0 top-0 max-w-7xl mx-auto px-4 md:px-6 flex flex-col justify-center text-white z-10">
            <div className="max-w-xl space-y-3">
              <span className="bg-red-600 text-white font-black text-[10px] tracking-widest px-3 py-1 rounded-sm uppercase inline-block">
                Kolkata Direct Sourcing
              </span>
              <h2 className="text-2xl md:text-4xl font-black leading-tight tracking-tight">
                {heroBanners[0].title}
              </h2>
              <p className="text-xs md:text-sm text-gray-300 font-medium">
                {heroBanners[0].subtitle}
              </p>
              <div className="pt-2">
                <a 
                  href={heroBanners[0].link || '#categories'}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-5 rounded-xl text-xs inline-block transition-transform duration-100 active:scale-98"
                >
                  Shop Now 直接购买
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Free delivery thresholds trigger */}
      <section id="announcement-banner-free-delivery" className="bg-orange-50 border-b border-orange-200 py-3 text-center">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-2 text-xs font-bold text-orange-850">
          <Clock size={16} className="text-orange-600" />
          <span>⏰ NEXT EXPRESS DISPATCH SLOTS: Morning (8-11 AM) and Evening (5-10 PM). Sourced completely fresh today!</span>
        </div>
      </section>

      {/* Categories Navigation */}
      <CategoryNav
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Main product showcase section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8">
        
        {/* Promotional Secondary Banners */}
        {promoBanners.length > 0 && !selectedCategory && !searchTerm && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {promoBanners.slice(0, 2).map((banner) => (
              <div 
                key={banner.id} 
                className="relative h-44 rounded-2xl overflow-hidden bg-slate-900 group"
              >
                <img 
                  src={banner.image} 
                  alt={banner.title} 
                  className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 z-1 text-white">
                  <span className="bg-blue-900 text-[9px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-sm mb-1.5 inline-block">
                    {banner.type}
                  </span>
                  <h3 className="text-sm md:text-base font-black truncate">{banner.title}</h3>
                  <p className="text-[11px] text-gray-300 font-medium truncate mt-0.5">{banner.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filter header title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
              <span className="w-1.5 h-6 bg-red-650 rounded-full inline-block"></span>
              {selectedCategory 
                ? `${categories.find(c => c.id === selectedCategory)?.name || 'Filtered'} Selection`
                : searchTerm ? `Search Results for "${searchTerm}"` : 'Sourced Fresh Today সদ্য কাটা ও তাজা'
              }
            </h2>
            <p className="text-xs text-gray-500">Premium graded, custom packed, and vacuum sealed cold distribution.</p>
          </div>

          <span className="text-xs font-mono font-bold text-gray-500 bg-white border px-3 py-1 rounded-xl self-start">
            Showing {getFilteredProducts().length} items available in Kolkata
          </span>
        </div>

        {/* Products Grid */}
        {getFilteredProducts().length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-150 p-6">
            <AlertTriangle className="mx-auto text-red-500 mb-2" size={32} />
            <h3 className="font-bold text-gray-900 text-sm">No Sourced Items Matched</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">We couldn't source any products matching your specific query. Try clicking other categories or call support on 80134 22821.</p>
            <button
              onClick={() => { setSelectedCategory(null); setSearchTerm(''); }}
              className="mt-4 bg-blue-900 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer"
            >
              Show All Sourced Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {getFilteredProducts().map(prod => (
              <ProductCard
                key={prod.id}
                product={prod}
                cartQuantity={cart.find(it => it.product.id === prod.id)?.quantity || 0}
                onAddToCart={handleAddToCart}
                onUpdateCart={handleUpdateCartQty}
                onBuyNow={handleBuyNow}
                onSelectProduct={setSelectedProduct}
                isWishlisted={isItemWishlisted(prod)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}

        {/* Customer Reviews Rating block */}
        {!selectedCategory && !searchTerm && (
          <section id="customer-reviews-block" className="mt-16 bg-white rounded-3xl border border-gray-150 p-6 md:p-8">
            <div className="text-center max-w-lg mx-auto mb-8">
              <h2 className="text-lg font-black text-slate-900 uppercase">Jadavpur Customer Feedbacks</h2>
              <div className="flex justify-center text-amber-500 gap-0.5 mt-1.5 mb-1.5">
                {[1, 2, 3, 4, 5].map(i => <Heart key={i} className="fill-red-500 text-red-500" size={14} />)}
              </div>
              <p className="text-xs text-gray-500">Read verified reviews from Kolkata locals who order fresh raw meat and water fishes daily.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: "Debashree Roy", loc: "Santoshpur, Kolkata", text: "Quality of Pabda and Rui fish is outstanding. Vacuum sealing keeps it cold even in high summer. Highly recommended for Sunday lunches!", rating: 5 },
                { name: "Sourav Ganguly", loc: "Jadavpur Station Road", text: "Prompt delivery in the morning block. The Mutton cuts are premium, lean, and very soft. Free delivery for over ₹500 makes it very economical.", rating: 5 },
                { name: "Anirban Bhattacharya", loc: "Garia Crossing", text: "Fresh Local Potatoes and Himsagar mangoes are naturally sweet. The WhatsApp ordering is extremely simple; you just send the cart and you're confirmed.", rating: 5 }
              ].map((rev, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-gray-100 text-xs">
                  <p className="font-bold text-slate-900">{rev.name}</p>
                  <p className="text-[10px] text-gray-400 font-mono">{rev.loc}</p>
                  <p className="text-gray-600 mt-2 leading-relaxed font-medium">"{rev.text}"</p>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      {/* Footer Container */}
      <Footer />

      {/* Floating WhatsApp Quick-Command Contact Link */}
      <a
        id="floating-whatsapp-order-widget"
        href={cart.length > 0 ? getWhatsAppDirectLink() : `https://wa.me/918013422821?text=${encodeURIComponent('Hello Fresh Market Kolkata! Please share today\'s pricing list for Ilish, Mutton & local fresh vegetables.')}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95 group font-bold text-xs"
        title="Direct order via WhatsApp"
      >
        <MessageCircle className="fill-white" size={20} />
        {cart.length > 0 ? (
          <span className="max-w-px overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap pl-1">
            Send Order (₹{getCartTotalPrice()})
          </span>
        ) : (
          <span className="max-w-px overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap pl-1">
            Order on WhatsApp
          </span>
        )}
      </a>

      {/* PRODUCT DETAILS MODAL CARD OVERLAY */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          cartQuantity={cart.find(it => it.product.id === selectedProduct.id)?.quantity || 0}
          onAddToCart={handleAddToCart}
          onUpdateCart={handleUpdateCartQty}
          onBuyNow={handleBuyNow}
        />
      )}

      {/* SHOPPING BASKET DRAWER OVERLAY */}
      {showCartDrawer && (
        <div id="cart-drawer-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end" onClick={() => setShowCartDrawer(false)}>
          <div id="cart-drawer-content" className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between" onClick={e => e.stopPropagation()}>
            {/* Drawer Header */}
            <div className="p-4 border-b border-gray-150 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-red-650" size={18} />
                <h2 className="text-sm font-black text-slate-900 uppercase">Your Basket Sourced ({cart.length} unique items)</h2>
              </div>
              <button onClick={() => setShowCartDrawer(false)} className="p-1 text-gray-400 hover:text-red-500 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            {/* List drawer products */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <ShoppingCart className="mx-auto text-slate-250 mb-2" size={44} />
                  <p className="text-xs font-bold uppercase">Basket is currently empty</p>
                  <p className="text-[11px] text-gray-500 mt-1">Click Products Add to fill fresh products.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.product.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100 flex gap-3">
                      <img src={item.product.image} className="w-12 h-12 object-cover rounded-lg bg-gray-200" referrerPolicy="no-referrer" />
                      <div className="flex-1 text-xs">
                        <p className="font-bold text-slate-950 leading-snug">{item.product.name}</p>
                        <p className="text-[10px] text-gray-400 font-mono">{item.product.bengaliName}</p>
                        
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-mono font-bold text-red-650">₹{item.product.price} <span className="text-[10px] font-normal text-gray-450">/ {item.product.unit}</span></span>
                          
                          {/* Qty selectors */}
                          <div className="flex items-center gap-2 border bg-white rounded-md p-0.5">
                            <button
                              onClick={() => handleUpdateCartQty(item.product, item.quantity - 1)}
                              className="px-1.5 py-0.5 bg-gray-50 hover:bg-gray-100 text-[10px] font-bold rounded"
                            >
                              -
                            </button>
                            <span className="font-mono text-slate-800 font-bold min-w-[12px] text-center">{item.quantity}</span>
                            <button
                              onClick={() => {
                                if (item.quantity < item.product.stock) {
                                  handleUpdateCartQty(item.product, item.quantity + 1);
                                }
                              }}
                              className="px-1.5 py-0.5 bg-gray-50 hover:bg-gray-100 text-[10px] font-bold rounded"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => handleRemoveFromCart(item.product.id)} className="text-gray-400 hover:text-red-500 self-start p-1 cursor-pointer">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Calculations Footer */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-gray-150 bg-slate-50 space-y-3.5 text-xs">
                {/* Coupon Coupon forms code */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon code (e.g. FRESH50)"
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value)}
                    className="flex-1 border rounded-lg px-3 py-1.5 text-xs uppercase font-mono font-bold placeholder:normal-case font-medium bg-white"
                  />
                  <button type="submit" className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] px-3.5 rounded-lg cursor-pointer">
                    Apply
                  </button>
                </form>
                {couponError && <p className="text-[10px] font-bold text-red-500 font-mono mt-0.5">{couponError}</p>}
                {appliedCoupon && (
                  <div className="bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-200 flex justify-between font-mono font-bold text-[10px]">
                    <span>PROMO CODE APPLIED: {appliedCoupon.code}</span>
                    <span>-₹{getCouponDiscount()}</span>
                  </div>
                )}

                <div className="space-y-1.5 border-b pb-3 text-[11px]">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span className="font-mono">₹{getCartSubtotal()}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-700 font-bold font-mono">
                      <span>Discount:</span>
                      <span>-₹{getCouponDiscount()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Express Cold Delivery Charge:</span>
                    <span className="font-mono">{getDeliveryCharge() === 0 ? 'FREE' : `₹${getDeliveryCharge()}`}</span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline font-black text-slate-900 border-b pb-3 mb-2">
                  <span>Grand Sourced Total:</span>
                  <span className="text-base font-mono text-red-650">₹{getCartTotalPrice()}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        setShowAuthModal(true);
                        alert('Please verify your mobile number via secure SMS/OTP code first.');
                      } else {
                        setShowCartDrawer(false);
                        setCheckoutStep('form');
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-center cursor-pointer shadow-xs font-mono"
                  >
                    Secure Checkout
                  </button>
                  <a
                    href={getWhatsAppDirectLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-center cursor-pointer flex items-center justify-center gap-1 font-mono"
                  >
                    <MessageCircle size={13} className="fill-white" /> WhatsApp Order
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WISHLIST DRAWER OVERLAY */}
      {showWishlistDrawer && (
        <div id="wishlist-drawer-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end" onClick={() => setShowWishlistDrawer(false)}>
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-150 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="text-red-500 fill-red-500" size={18} />
                <h2 className="text-sm font-black text-slate-900 uppercase">Your Wishlist Saved ({wishlist.length} Items)</h2>
              </div>
              <button onClick={() => setShowWishlistDrawer(false)} className="p-1 text-gray-400 hover:text-red-500 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {wishlist.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <Heart className="mx-auto text-slate-250 mb-2" size={44} />
                  <p className="text-xs font-bold uppercase">No items wishlisted</p>
                  <p className="text-[11px] text-gray-500 mt-1">Tap hearts on product cards to review them later.</p>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  {wishlist.map(prod => (
                    <div key={prod.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <img src={prod.image} className="w-10 h-10 object-cover rounded bg-gray-200" referrerPolicy="no-referrer" />
                        <div>
                          <p className="font-bold text-slate-900 leading-snug">{prod.name}</p>
                          <p className="font-mono text-[10px] text-red-650 font-bold">₹{prod.price}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            handleAddToCart(prod);
                            setShowWishlistDrawer(false);
                          }}
                          className="bg-blue-900 text-white font-bold py-1 px-3 rounded-lg text-[10px] cursor-pointer"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => handleToggleWishlist(prod)}
                          className="text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT STEP VIEWS */}
      {checkoutStep === 'form' && (
        <div id="checkout-modal-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 md:p-8 relative shadow-2xl">
            <button onClick={() => setCheckoutStep('none')} className="absolute top-4 right-4 p-2 text-gray-450 hover:text-red-600 transition cursor-pointer">
              <X size={20} />
            </button>

            <h2 className="text-lg font-black text-slate-900 uppercase mb-4 pb-2 border-b">🏠 Verify Secure Dispatch Details</h2>

            <form onSubmit={handlePlaceOrderSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Joydeep Ghosh"
                    value={checkoutName}
                    onChange={(e) => setCheckoutName(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Registered Mobile *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 8013422821"
                    value={checkoutMobile}
                    onChange={(e) => setCheckoutMobile(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase">Full Delivery Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 3A, Sukriti Apartments, Jadavpur"
                  value={checkoutAddress}
                  onChange={(e) => setCheckoutAddress(e.target.value)}
                  className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Beside Jadavpur Post Office"
                    value={checkoutLandmark}
                    onChange={(e) => setCheckoutLandmark(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Delivery Slot Selection</label>
                  <select
                    value={checkoutSlot}
                    onChange={(e) => setCheckoutSlot(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                  >
                    {settings?.deliverySlotTimes.map((slot, idx) => (
                      <option key={idx} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Payment selector */}
              <div>
                <p className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Safe Payment Gateway Channel</p>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  {[
                    { id: 'COD', label: 'Cash On Delivery / COD', tag: 'Handover Cash' },
                    { id: 'UPI', label: 'Instant PhonePe/GPay (UPI)', tag: 'Simulated QR' },
                    { id: 'Razorpay', label: 'Razorpay PG Secure', tag: 'Fast Netbanking' }
                  ].map((pay) => (
                    <button
                      key={pay.id}
                      type="button"
                      onClick={() => setCheckoutPayment(pay.id as any)}
                      className={`p-2 rounded-2xl border transition-all cursor-pointer ${
                        checkoutPayment === pay.id
                          ? 'border-red-600 bg-red-50/40 text-red-700 shadow-xs'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <p className="font-bold">{pay.id}</p>
                      <p className="text-[9px] text-gray-400 mt-0.5">{pay.tag}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Secure Delivery confirmation checklist */}
              <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 flex justify-between items-center text-[11px] font-sans">
                <span className="font-bold text-blue-900 leading-tight">Total Payment Due:</span>
                <span className="font-black text-slate-900 font-mono text-sm inline-block">₹{getCartTotalPrice()}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="submit"
                  className="bg-red-650 hover:bg-red-700 text-white font-bold py-3 rounded-xl cursor-pointer text-center"
                >
                  Confirm & Place Order (₹{getCartTotalPrice()})
                </button>
                <a
                  href={getWhatsAppDirectLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  <MessageCircle size={14} className="fill-white" /> WhatsApp dispatch
                </a>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHECKOUT SUCCESS MODAL CARD */}
      {checkoutStep === 'success' && lastPlacedOrder && (
        <div id="checkout-success-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 text-center space-y-4 shadow-2xl relative">
            <button 
              onClick={() => { setCheckoutStep('none'); setLastPlacedOrder(null); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-slate-800 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 size={36} className="text-emerald-500" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight">Order Placed Successfully!</h3>
              <p className="text-[11px] font-mono font-bold text-red-600 mt-1">TRACKING NUMBER ID: {lastPlacedOrder.id}</p>
              <p className="text-xs text-gray-500 mt-1">Your chilled delivery slot ({lastPlacedOrder.deliverySlot}) is reserved on Jadavpur Hub.</p>
            </div>

            {/* Micro receipt details */}
            <div className="p-3 bg-slate-50 rounded-xl border text-xs text-left space-y-1.5 font-medium">
              <div className="flex justify-between">
                <span className="text-gray-500">Scheduled Date:</span>
                <span className="font-bold text-slate-800">{lastPlacedOrder.deliveryDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Customer Name:</span>
                <span className="font-bold text-slate-850">{lastPlacedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Grand Total billing:</span>
                <span className="font-mono text-red-600 font-bold">₹{lastPlacedOrder.totalPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Method Preferred:</span>
                <span className="font-bold uppercase text-blue-900">{lastPlacedOrder.paymentMode}</span>
              </div>
            </div>

            {/* Direct WhatsApp sharing */}
            <div className="pt-2">
              <a
                href={`https://wa.me/918013422821?text=${encodeURIComponent(
                  `Hello Sourcing Desk! Please confirm my Fresh Market order ${lastPlacedOrder.id}. Gran Total: ₹${lastPlacedOrder.totalPrice}. Date requested: ${lastPlacedOrder.deliveryDate}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-center text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <MessageCircle size={15} className="fill-white" /> Ping Sourcing Desk on WhatsApp
              </a>
            </div>

            <button
              onClick={() => {
                // Initialize tracking panel directly
                setCheckoutStep('none');
                setTrackPhoneInput(lastPlacedOrder.customerMobile);
                handleSearchOrderHistory(lastPlacedOrder.customerMobile);
                setShowTrackerModal(true);
              }}
              className="w-full block bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
            >
              Track Order Real-time 🛵
            </button>
          </div>
        </div>
      )}

      {/* VERIFIED OTP AUTHENTICATION POPUP */}
      {showAuthModal && (
        <div id="auth-modal-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 cursor-pointer">
              <X size={18} />
            </button>

            <div className="text-center">
              <h3 className="text-base font-black text-slate-900 uppercase">Customer Access OTP Login</h3>
              <p className="text-[10px] text-gray-500 mt-0.5">Use secure phone to review addresses, streaks, & track orders.</p>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendOTP} className="space-y-3 text-xs font-semibold">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Enter Mobile Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="e.g. 8013422821"
                    value={loginMobile}
                    onChange={(e) => setLoginMobile(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full mt-1 border rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">Customer Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Mondal"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    className="w-full mt-1 border rounded-xl px-3 py-2 text-xs bg-slate-50"
                  />
                </div>

                {otpError && <p className="text-[10px] font-bold text-red-500 font-mono">{otpError}</p>}

                <button type="submit" className="w-full bg-red-650 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl cursor-pointer">
                  Send OTP SMS Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-3 text-xs font-semibold">
                <div>
                  <p className="text-[10px] text-emerald-700 font-bold leading-normal font-mono">OTP Sent to +91 {loginMobile}! Please check SMS.</p>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mt-2">Enter Verification Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Enter '123456' to test"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full mt-1 border rounded-xl px-3 py-2 text-xs text-center font-mono font-black tracking-widest text-red-650 bg-slate-50"
                  />
                </div>

                {otpError && <p className="text-[10px] font-bold text-red-500 font-mono">{otpError}</p>}

                <div className="flex gap-2 text-center">
                  <button type="button" onClick={() => setOtpSent(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 rounded-xl">
                    Back
                  </button>
                  <button type="submit" className="flex-1 bg-red-650 hover:bg-red-700 text-white font-bold py-2 rounded-xl cursor-pointer">
                    Verify & Proceed
                  </button>
                </div>
              </form>
            )}
            
            <div className="pt-2 border-t text-center">
              <p className="text-[9px] text-blue-900 font-bold leading-relaxed">
                💡 DEMO MODE: Any mobile number is accepted. Enter standard code <span className="font-mono font-black border px-1.5 py-0.2 bg-slate-50 text-red-600">123456</span> to skip SMS provider.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* COMPREHENSIVE ORDER HISTORY TRACKING POPUP */}
      {showTrackerModal && (
        <div id="tracker-modal-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto shadow-2xl relative">
            <button onClick={() => setShowTrackerModal(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 cursor-pointer">
              <X size={18} />
            </button>

            <div className="border-b pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900 uppercase flex items-center gap-1.5">
                <Clock size={16} className="text-red-600" /> Active Order Dispatch Logs & Wishlist
              </h3>
              <p className="text-[11px] text-gray-500">Real-time status updates from the Jadavpur cold warehouse dispatch.</p>
            </div>

            {/* Mobile query tracker search */}
            <div className="flex gap-2">
              <input
                id="tracker-phone-search"
                type="tel"
                placeholder="Enter Customer Mobile to search..."
                value={trackPhoneInput}
                onChange={(e) => setTrackPhoneInput(e.target.value)}
                className="flex-1 border rounded-xl px-3 py-1.5 text-xs font-mono font-bold font-medium"
              />
              <button
                onClick={() => handleSearchOrderHistory(trackPhoneInput)}
                className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-1.5 rounded-xl cursor-pointer"
              >
                Find Receipts
              </button>
            </div>

            <div className="space-y-4 mt-6">
              {orderTrackingHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  <p className="font-bold uppercase">No recent receipts found</p>
                  <p className="text-[10px] mt-1">Please insert verified phone e.g. "8013422821" to extract orders.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orderTrackingHistory.map(ord => (
                    <div key={ord.id} className="p-3 bg-slate-50 border rounded-2xl text-xs space-y-2">
                      <div className="flex justify-between items-center bg-white p-2 rounded-xl border">
                        <div>
                          <p className="font-mono font-black text-red-600">{ord.id}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{new Date(ord.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase font-mono ${
                          ord.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                        }`}>
                          {ord.status}
                        </span>
                      </div>

                      {/* Timeline flow indicators */}
                      <div className="grid grid-cols-5 text-center text-[9px] font-black gap-1 uppercase tracking-tighter text-gray-400">
                        <div className={`p-1 rounded ${ord.status === 'Pending' || ord.status === 'Confirmed' || ord.status === 'Processing' || ord.status === 'Out for Delivery' || ord.status === 'Delivered' ? 'text-blue-900 bg-blue-50/50' : ''}`}>1. Pending</div>
                        <div className={`p-1 rounded ${ord.status === 'Confirmed' || ord.status === 'Processing' || ord.status === 'Out for Delivery' || ord.status === 'Delivered' ? 'text-blue-903 bg-blue-50/50' : ''}`}>2. Packed</div>
                        <div className={`p-1 rounded ${ord.status === 'Processing' || ord.status === 'Out for Delivery' || ord.status === 'Delivered' ? 'text-blue-903 bg-blue-50/50' : ''}`}>3. Cleaned</div>
                        <div className={`p-1 rounded ${ord.status === 'Out for Delivery' || ord.status === 'Delivered' ? 'text-red-650 bg-red-50/50' : ''}`}>4. Out</div>
                        <div className={`p-1 rounded ${ord.status === 'Delivered' ? 'text-emerald-700 bg-emerald-50' : ''}`}>5. Delivered</div>
                      </div>

                      <div className="space-y-1 font-medium text-[11px] pl-1">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{it.product.name} × {it.quantity}</span>
                            <span className="font-mono text-gray-500">₹{it.product.price * it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t pt-2 flex justify-between items-baseline pl-1 text-[11px]">
                        <span className="font-bold text-gray-500">Total Price billing:</span>
                        <span className="font-black font-mono text-red-650">₹{ord.totalPrice} ({ord.paymentMode})</span>
                      </div>

                      {ord.deliveryBoyName && (
                        <div className="bg-white rounded-xl p-2.5 border text-[10px] text-gray-500 leading-snug">
                          <p className="font-bold text-slate-800">Runner Designated: {ord.deliveryBoyName}</p>
                          <p className="mt-0.5">Mobile: {ord.deliveryBoyMobile} | Sourced from Kolkata hub.</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profile editing options if logged user */}
            {currentUser && (
              <div className="mt-6 pt-4 border-t space-y-3.5 text-xs">
                <h4 className="font-black text-slate-900 uppercase">Customer Profile Parameters</h4>
                
                <div className="p-3 bg-red-50/20 rounded-xl border space-y-1 text-slate-600 font-medium">
                  <p>Customer Mobile: <span className="font-bold text-slate-900">{currentUser.mobile}</span></p>
                  <p>Display Name: <span className="font-bold text-slate-900">{currentUser.name || 'Anonymous Customer'}</span></p>
                  <p>Referred Code: <span className="font-mono font-bold text-red-600">{currentUser.referralCode}</span></p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleLogout}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-center cursor-pointer font-mono"
                  >
                    Disconnect Profile
                  </button>
                  <button
                    onClick={() => setShowTrackerModal(false)}
                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2 rounded-xl text-center cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dynamic Standalone Export modal */}
      {showExportModal && (
        <ExportModal onClose={() => setShowExportModal(false)} />
      )}

    </div>
  );
}
