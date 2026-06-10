// Dynamic Localized Sourcing Data
const PRODUCTS_DATA = [
  {
    id: "prod-fish-rui",
    name: "Premium Rui Fish (Kolkata Bheri)",
    bengaliName: "তাজা রুই মাছ",
    category: "fish",
    price: 280,
    unit: "1 kg (Whole)",
    stock: 15,
    image: "https://images.unsplash.com/photo-1534080391025-a47d05540579?auto=format&fit=crop&q=80&w=400",
    description: "Daily sourced freshwater carp. Scale-gutted and cleaned free of charge. Soft meat and perfect for traditional Bengali Machher Jhol."
  },
  {
    id: "prod-fish-pabda",
    name: "Local Pabda Fish (Medium Size)",
    bengaliName: "পাবদা মাছ",
    category: "fish",
    price: 490,
    unit: "500g Pack",
    stock: 8,
    image: "https://images.unsplash.com/photo-1544551763-77ef2d0ca9a1?auto=format&fit=crop&q=80&w=400",
    description: "Sourced fresh from Hooghly rivers. Extremely buttery texture and contains high-quality natural potassium."
  },
  {
    id: "prod-fish-ilish",
    name: "Ganges Ilish (Premium Padma)",
    bengaliName: "পদ্মার ইলিশ (১.২ কেজি)",
    category: "fish",
    price: 1650,
    unit: "1.2 kg Big Size",
    stock: 5,
    image: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&q=80&w=400",
    description: "The ultimate king of fish. High oil content, stunning aroma, authentic silver sheen. Sourced fresh at morning auction."
  },
  {
    id: "prod-meat-mutton",
    name: "Tender Goat Meat (Khashi - Back Leg)",
    bengaliName: " কচি পাঁঠার মাংস",
    category: "meat",
    price: 780,
    unit: "1 kg Cut",
    stock: 12,
    image: "https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=400",
    description: "Naturally grazed farm-fresh lean goat meat. Cut into double-polished curry pieces. Free of excessive fats."
  },
  {
    id: "prod-meat-chicken",
    name: "Fresh Farm-To-Table Chicken",
    bengaliName: "তাজা মুরগির মাংস",
    category: "meat",
    price: 195,
    unit: "1 kg (Skinless Curry Cut)",
    stock: 25,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400",
    description: "Hygienically prepped in temperature-controlled chambers. Super tender and high-protein content."
  },
  {
    id: "prod-veg-potato",
    name: "Jyoti Potatoes (Premium Selection)",
    bengaliName: "জ্যোতি আলু (নতুন)",
    category: "vegetables",
    price: 24,
    unit: "1 kg",
    stock: 100,
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=400",
    description: "Sourced naturally from dirt farms in Hooghly. Rich in clean potato starch and smooth texture."
  },
  {
    id: "prod-veg-luffa",
    name: "Fresh Ridge Gourd (Jhinge)",
    bengaliName: "তাজা ঝিঙে",
    category: "vegetables",
    price: 45,
    unit: "500g",
    stock: 30,
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400",
    description: "Crispy local ridge gourd. Essential for light summer preparations in Kolkata homes."
  },
  {
    id: "prod-fruit-mango",
    name: "Himsagar Mangoes (Sweet Malda)",
    bengaliName: "মালদার হিমসাগর আম",
    category: "fruits",
    price: 140,
    unit: "1 kg Pack",
    stock: 40,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=400",
    description: "Naturally ripened fully sweet Himsagar mangoes directly from Malda district farms. No carbide utilized."
  },
  {
    id: "prod-egg-poultry",
    name: "High Protein Poultry Eggs",
    bengaliName: "ফার্মের ডিম (প্যাক)",
    category: "eggs",
    price: 68,
    unit: "12 Pieces Tray",
    stock: 60,
    image: "https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&q=80&w=400",
    description: "Clean eggshells, verified grading, double checked for yolk firmness. Rich in clean omega-3 nutrients."
  }
];

const CATEGORIES_DATA = [
  { id: "fish", name: "Fresh Water Fish", count: 3, icon: "🐟" },
  { id: "meat", name: "Tender Meats", count: 2, icon: "🥩" },
  { id: "vegetables", name: "Organic Veggies", count: 2, icon: "🥬" },
  { id: "eggs", name: "Farm Eggs", count: 1, icon: "🥚" },
  { id: "fruits", name: "Seasonal Fruits", count: 1, icon: "🥭" }
];

const MOCK_COUPONS = [
  { code: "FRESH50", discountType: "fixed", discountValue: 50, minOrderAmount: 300 },
  { code: "KOLKATA15", discountType: "percent", discountValue: 15, minOrderAmount: 600 }
];

// App Core State Engine
let cart = [];
let wishlist = [];
let appliedCoupon = null;
let selectedCategory = null;
let searchTerm = "";
let currentUser = null;
let mockRegisteredUser = { mobile: "9999999999", name: "Kolkata Master", role: "customer" };

// Local storage init
function initAppState() {
  const localCart = localStorage.getItem("fm_cart");
  if (localCart) {
    try { cart = JSON.parse(localCart); } catch (e) { cart = []; }
  }
  const localWish = localStorage.getItem("fm_wishlist");
  if (localWish) {
    try { wishlist = JSON.parse(localWish); } catch (e) { wishlist = []; }
  }
  const localUser = localStorage.getItem("fm_user");
  if (localUser) {
    try { currentUser = JSON.parse(localUser); } catch (e) { currentUser = null; }
  }
  
  // Render original elements
  renderCategories();
  renderProducts();
  updateCartUI();
  updateWishlistUI();
  renderAuthWidget();
}

// Write persistence helper
function saveCart() {
  localStorage.setItem("fm_cart", JSON.stringify(cart));
  updateCartUI();
}

function saveWishlist() {
  localStorage.setItem("fm_wishlist", JSON.stringify(wishlist));
  updateWishlistUI();
}

// RENDER PRODUCTS
function renderProducts() {
  const container = document.getElementById("products-container");
  if (!container) return;

  container.innerHTML = "";

  const filtered = PRODUCTS_DATA.filter((p) => {
    const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = term
      ? p.name.toLowerCase().includes(term) ||
        p.bengaliName.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      : true;
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-12 bg-white rounded-3xl border border-gray-200 p-6">
        <p class="text-3xl">⚠️</p>
        <h3 class="font-bold text-gray-900 mt-2">No Sourced Items Found</h3>
        <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">We couldn't match your query. Try resetting filters.</p>
        <button onclick="resetFilters()" class="mt-4 bg-blue-900 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer">
          Show All Sourced Items
        </button>
      </div>
    `;
    return;
  }

  filtered.forEach((prod) => {
    const inCart = cart.find((it) => it.id === prod.id);
    const isWish = wishlist.some((it) => it.id === prod.id);
    const qty = inCart ? inCart.quantity : 0;

    const card = document.createElement("div");
    card.className = "bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition duration-200 relative flex flex-col justify-between";
    card.innerHTML = `
      <div>
        <div class="relative h-32 md:h-40 bg-gray-100 overflow-hidden">
          <img src="${prod.image}" alt="${prod.name}" class="w-full h-full object-cover" />
          <button onclick="toggleWish(${JSON.stringify(prod.id).replace(/"/g, '&quot;')})" 
                  class="absolute top-2.5 right-2.5 p-1.5 bg-white/90 rounded-full hover:bg-white text-gray-400 hover:text-red-600 transition-colors cursor-pointer">
            <span class="${isWish ? 'text-red-500' : ''}">${isWish ? '❤️' : '🤍'}</span>
          </button>
          <span class="absolute bottom-2 left-2 bg-blue-900/90 text-white text-[9px] font-mono tracking-wider font-extrabold px-2 py-0.5 rounded uppercase">
            ${prod.category}
          </span>
        </div>

        <div class="p-3.5 space-y-1">
          <h3 class="text-xs font-black text-gray-900">${prod.name}</h3>
          <p class="text-[10px] text-gray-400 font-bold font-mono leading-none">${prod.bengaliName}</p>
          <p class="text-[10px] text-slate-500 font-semibold !mt-2">${prod.unit}</p>
        </div>
      </div>

      <div class="p-3.5 border-t border-gray-100 bg-gray-50/50 flex flex-col gap-2">
        <div class="flex items-baseline justify-between">
          <span class="text-sm font-black text-red-650 font-mono">₹${prod.price}</span>
          <span class="text-[10px] text-gray-400 font-bold font-mono">Stock: ${prod.stock}</span>
        </div>

        ${qty > 0 ? `
          <div class="flex items-center justify-between bg-white border rounded-xl p-1">
            <button onclick="alterCartQty('${prod.id}', ${qty - 1})" class="px-2 py-0.5 bg-gray-50 hover:bg-gray-100 font-black rounded">-</button>
            <span class="font-mono text-xs font-black">${qty}</span>
            <button onclick="alterCartQty('${prod.id}', ${qty + 1})" class="px-2 py-0.5 bg-gray-50 hover:bg-gray-100 font-black rounded">+</button>
          </div>
        ` : `
          <button onclick="addToCart('${prod.id}')" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5">
            Add Basket 🛒
          </button>
        `}
      </div>
    `;
    container.appendChild(card);
  });
}

// RENDER CATEGORIES NAVIGATION LI
function renderCategories() {
  const container = document.getElementById("categories-nav");
  if (!container) return;

  container.innerHTML = `
    <button onclick="selectCat(null)" class="px-4 py-2 text-xs font-bold rounded-2xl border transition whitespace-nowrap cursor-pointer ${
      !selectedCategory ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
    }">
      ✨ Show All
    </button>
  `;

  CATEGORIES_DATA.forEach((cat) => {
    const isSel = selectedCategory === cat.id;
    const btn = document.createElement("button");
    btn.onclick = () => selectCat(cat.id);
    btn.className = `px-4 py-2 text-xs font-bold rounded-2xl border transition whitespace-nowrap cursor-pointer ${
      isSel ? 'bg-red-600 text-white border-red-600 shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border-gray-200'
    }`;
    btn.innerHTML = `${cat.icon} ${cat.name}`;
    container.appendChild(btn);
  });
}

// SELECT CATEGORY CALLBACKS
window.selectCat = function (catId) {
  selectedCategory = catId;
  renderCategories();
  renderProducts();
};

window.resetFilters = function() {
  selectedCategory = null;
  searchTerm = "";
  const sInput = document.getElementById("search-input");
  if (sInput) sInput.value = "";
  renderCategories();
  renderProducts();
};

// WISHLIST FUNCTIONAL LOGICS
window.toggleWish = function(prodId) {
  const prod = PRODUCTS_DATA.find((p) => p.id === prodId);
  if (!prod) return;

  const idx = wishlist.findIndex((w) => w.id === prodId);
  if (idx > -1) {
    wishlist.splice(idx, 1);
  } else {
    wishlist.push(prod);
  }
  saveWishlist();
  renderProducts();
};

function updateWishlistUI() {
  const listCont = document.getElementById("wishlist-list-container");
  if (!listCont) return;

  const mBadge = document.getElementById("mobile-wishlist-badge");
  const dBadge = document.getElementById("desktop-wishlist-count");

  const wCount = wishlist.length;
  if (mBadge) mBadge.textContent = wCount;
  if (dBadge) dBadge.textContent = `${wCount} items`;

  listCont.innerHTML = "";
  if (wCount === 0) {
    listCont.innerHTML = `
      <div class="text-center py-12 text-slate-400">
        <p class="text-2xl">🤍</p>
        <p class="text-xs font-bold uppercase mt-1">Wishlist is empty</p>
      </div>
    `;
    return;
  }

  wishlist.forEach((item) => {
    const div = document.createElement("div");
    div.className = "flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 gap-3 text-xs";
    div.innerHTML = `
      <div class="flex items-center gap-2">
        <img src="${item.image}" class="w-10 h-10 object-cover rounded bg-gray-200" />
        <div>
          <p class="font-bold text-gray-900 leading-none">${item.name}</p>
          <p class="font-mono text-[10px] text-red-600 font-bold mt-1">₹${item.price}</p>
        </div>
      </div>
      <div class="flex gap-1.5">
        <button onclick="addToCart('${item.id}'); toggleWishlistDrawer(false);" class="bg-blue-900 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] cursor-pointer">
          Add
        </button>
        <button onclick="toggleWish('${item.id}')" class="text-gray-400 hover:text-red-500 cursor-pointer">
          ✕
        </button>
      </div>
    `;
    listCont.appendChild(div);
  });
}

// CART AND FORM CALCULATORS
window.addToCart = function (prodId) {
  const prod = PRODUCTS_DATA.find((p) => p.id === prodId);
  if (!prod) return;

  const exist = cart.find((c) => c.id === prodId);
  if (exist) {
    if (exist.quantity >= prod.stock) {
      alert("Cannot exceed cold stock limit.");
      return;
    }
    exist.quantity += 1;
  } else {
    cart.push({ ...prod, quantity: 1 });
  }
  saveCart();
  renderProducts();
  toggleCartDrawer(true);
};

window.alterCartQty = function (prodId, newQty) {
  if (newQty <= 0) {
    cart = cart.filter((c) => c.id !== prodId);
  } else {
    const prod = PRODUCTS_DATA.find((p) => p.id === prodId);
    if (prod && newQty > prod.stock) {
      alert("Stock capacity reached!");
      return;
    }
    const item = cart.find((c) => c.id === prodId);
    if (item) item.quantity = newQty;
  }
  saveCart();
  renderProducts();
};

window.removeItemFromCart = function(prodId) {
  cart = cart.filter((c) => c.id !== prodId);
  saveCart();
  renderProducts();
};

function getSubtotal() {
  return cart.reduce((acc, c) => acc + (c.price * c.quantity), 0);
}

function getDiscount() {
  if (!appliedCoupon) return 0;
  const sub = getSubtotal();
  if (appliedCoupon.discountType === 'fixed') {
    return Math.min(appliedCoupon.discountValue, sub);
  } else {
    return Math.round((sub * appliedCoupon.discountValue) / 100);
  }
}

function getDelivery() {
  const sub = getSubtotal();
  if (sub === 0) return 0;
  return sub >= 500 ? 0 : 40;
}

function getGrandTotal() {
  return getSubtotal() - getDiscount() + getDelivery();
}

function updateCartUI() {
  const listCont = document.getElementById("cart-list-container");
  if (!listCont) return;

  // Header badges update
  const totalQty = cart.reduce((sum, c) => sum + c.quantity, 0);
  const mBadge = document.getElementById("mobile-cart-badge");
  const dCount = document.getElementById("desktop-cart-count");
  const dTotal = document.getElementById("desktop-cart-total");

  if (mBadge) mBadge.textContent = totalQty;
  if (dCount) dCount.textContent = `${totalQty} items`;
  if (dTotal) dTotal.textContent = `₹${getGrandTotal()}`;

  listCont.innerHTML = "";

  if (cart.length === 0) {
    listCont.innerHTML = `
      <div class="text-center py-20 text-slate-400">
        <p class="text-4xl text-slate-300">🛒</p>
        <p class="text-xs font-black uppercase mt-2">Basket is empty</p>
        <p class="text-[11px] text-gray-500 mt-0.5">Add fresh water fish & meats to checkout.</p>
      </div>
    `;
    document.getElementById("cart-summary-block").classList.add("hidden");
    return;
  }

  document.getElementById("cart-summary-block").classList.remove("hidden");

  cart.forEach((item) => {
    const div = document.createElement("div");
    div.className = "p-3 bg-gray-50 rounded-xl border border-gray-150 flex gap-3 text-xs";
    div.innerHTML = `
      <img src="${item.image}" class="w-12 h-12 object-cover rounded bg-gray-200" />
      <div class="flex-1">
        <p class="font-bold text-gray-900 leading-tight">${item.name}</p>
        <p class="text-[10px] text-gray-400 font-mono mt-0.5">${item.bengaliName}</p>

        <div class="flex items-center justify-between mt-2">
          <span class="font-mono font-bold text-red-650">₹${item.price} <span class="text-[9px] font-normal text-gray-450">/ ${item.unit}</span></span>
          <div class="flex items-center gap-1.5 border bg-white rounded-md p-0.5">
            <button onclick="alterCartQty('${item.id}', ${item.quantity - 1})" class="px-1.5 py-0.5 bg-gray-50 hover:bg-gray-100 font-extrabold text-[10px] rounded">-</button>
            <span class="font-mono text-gray-800 font-bold px-1">${item.quantity}</span>
            <button onclick="alterCartQty('${item.id}', ${item.quantity + 1})" class="px-1.5 py-0.5 bg-gray-50 hover:bg-gray-100 font-extrabold text-[10px] rounded">+</button>
          </div>
        </div>
      </div>
      <button onclick="removeItemFromCart('${item.id}')" class="text-gray-400 hover:text-red-500 self-start p-1 cursor-pointer">
        🗑️
      </button>
    `;
    listCont.appendChild(div);
  });

  // Numbers Calculations update
  document.getElementById("calc-subtotal").textContent = `₹${getSubtotal()}`;
  document.getElementById("calc-delivery").textContent = getDelivery() === 0 ? "FREE" : `₹${getDelivery()}`;
  document.getElementById("calc-grand").textContent = `₹${getGrandTotal()}`;

  // Coupon promo badge updates
  const promoDisplay = document.getElementById("coupon-promo-applied");
  if (appliedCoupon) {
    promoDisplay.innerHTML = `
      <div class="bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-200 flex justify-between font-mono font-bold text-[10px]">
        <span>PROMO CODE: ${appliedCoupon.code}</span>
        <span>-₹${getDiscount()}</span>
      </div>
    `;
    document.getElementById("calc-discount-row").classList.remove("hidden");
    document.getElementById("calc-discount").textContent = `-₹${getDiscount()}`;
    document.getElementById("calc-grand").textContent = `₹${getGrandTotal()}`;
  } else {
    promoDisplay.innerHTML = "";
    document.getElementById("calc-discount-row").classList.add("hidden");
  }

  // Update floating WhatsApp links count
  updateFloatingWhatsAppWidget();
}

// FLOATING WHATSAPP BUILDER FOR STANDALONE
function updateFloatingWhatsAppWidget() {
  const widget = document.getElementById("floating-whatsapp-widget");
  if (!widget) return;

  const defaultNum = "8013422821";
  let text = `*FRESH MARKET STANDALONE WEB ORDER*\n`;
  text += `━━━━━━━━━━━━━━━━━\n`;
  if (cart.length > 0) {
    cart.forEach((it, idx) => {
      text += `${idx + 1}. ${it.name} x ${it.quantity} - ₹${it.price * it.quantity}\n`;
    });
    text += `\nSubtotal: ₹${getSubtotal()}\n`;
    if (appliedCoupon) {
      text += `Discount (${appliedCoupon.code}): -₹${getDiscount()}\n`;
    }
    text += `Delivery: ₹${getDelivery() === 0 ? "FREE" : getDelivery()}\n`;
    text += `*Grand Total: ₹${getGrandTotal()}*\n`;
    text += `━━━━━━━━━━━━━━━━━\n`;
    text += `Please process my express local dispatch!`;
    
    widget.href = `https://wa.me/91${defaultNum}?text=${encodeURIComponent(text)}`;
    widget.innerHTML = `💬 Send Order (₹${getGrandTotal()})`;
  } else {
    widget.href = `https://wa.me/91${defaultNum}?text=${encodeURIComponent('Hello Fresh Market Kolkata! Please share today\'s fresh items list.')}`;
    widget.innerHTML = `💬 Order on WhatsApp`;
  }
}

// APPLY STANDALONE PROMO
window.applyCouponCode = function(event) {
  if (event) event.preventDefault();
  const input = document.getElementById("coupon-input");
  const errorP = document.getElementById("coupon-error-p");
  if (!input || !errorP) return;

  errorP.textContent = "";

  const code = input.value.trim().toUpperCase();
  const record = MOCK_COUPONS.find((c) => c.code === code);
  if (!record) {
    errorP.textContent = "Invalid coupon code!";
    appliedCoupon = null;
    updateCartUI();
    return;
  }

  const sub = getSubtotal();
  if (sub < record.minOrderAmount) {
    errorP.textContent = `Requires minimum subtotal of ₹${record.minOrderAmount}`;
    appliedCoupon = null;
    updateCartUI();
    return;
  }

  appliedCoupon = record;
  updateCartUI();
};

// DRAWER TOGGLES
window.toggleCartDrawer = function (show) {
  const drawer = document.getElementById("cart-drawer-overlay");
  if (drawer) {
    if (show) drawer.classList.remove("hidden");
    else drawer.classList.add("hidden");
  }
};

window.toggleWishlistDrawer = function (show) {
  const drawer = document.getElementById("wishlist-drawer-overlay");
  if (drawer) {
    if (show) drawer.classList.remove("hidden");
    else drawer.classList.add("hidden");
  }
};

// USER SIMULATED OAUTH & OTP VERIFICATION
window.toggleAuthModal = function (show) {
  const modal = document.getElementById("auth-modal-overlay");
  if (modal) {
    if (show) modal.classList.remove("hidden");
    else modal.classList.add("hidden");
  }
};

window.handleSendOTPForm = function(event) {
  event.preventDefault();
  const mobInput = document.getElementById("login-mobile-input");
  const statusCont = document.getElementById("otp-status-container");
  if (!mobInput || !statusCont) return;

  const mobVal = mobInput.value.trim();
  if (mobVal.length < 10) {
    alert("Please write a valid 10-digit mobile number.");
    return;
  }

  statusCont.innerHTML = `
    <div class="space-y-3 pt-3 border-t">
      <p class="text-xs text-emerald-600 font-bold font-mono">✅ OTP Sent Successfully to +91 ${mobVal}!</p>
      <label class="block text-[10px] text-gray-500 uppercase">Input the 6-Digit SMS PIN *</label>
      <input type="text" id="otp-pin-input" placeholder="Enter PIN (Use testing bypass: 123456)" required 
             class="w-full border rounded-xl px-3 py-2 bg-gray-50 font-mono text-center font-extrabold tracking-widest text-sm" />
      <button type="button" onclick="verifyOTPStandalone()" class="w-full bg-blue-900 border border-transparent hover:bg-black text-white font-bold py-2 rounded-xl text-xs cursor-pointer">
        Verify Secure Gateway OTP
      </button>
    </div>
  `;
};

window.verifyOTPStandalone = function() {
  const mobIn = document.getElementById("login-mobile-input");
  const nameIn = document.getElementById("login-name-input");
  const otpIn = document.getElementById("otp-pin-input");
  if (!mobIn || !otpIn) return;

  const pinVal = otpIn.value.trim();
  if (pinVal !== "123456" && pinVal !== "1234") {
    alert("Incorrect verification code. Please write simulated pass: 123456.");
    return;
  }

  currentUser = {
    mobile: mobIn.value.trim(),
    name: (nameIn ? nameIn.value.trim() : "") || "Frequent Runner",
    role: "customer"
  };

  localStorage.setItem("fm_user", JSON.stringify(currentUser));
  toggleAuthModal(false);
  renderAuthWidget();
};

window.logoutStandalone = function() {
  currentUser = null;
  localStorage.removeItem("fm_user");
  renderAuthWidget();
};

function renderAuthWidget() {
  const widget = document.getElementById("auth-widget-container");
  if (!widget) return;

  if (currentUser) {
    widget.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="text-left">
          <p class="font-black text-xs text-gray-900 line-clamp-1">${currentUser.name}</p>
          <p class="text-[9px] text-gray-400 font-mono">${currentUser.mobile}</p>
        </div>
        <button onclick="logoutStandalone()" class="text-[10px] font-bold text-red-600 hover:underline cursor-pointer">
          Leave
        </button>
      </div>
    `;
    // Prefill form
    const fName = document.getElementById("checkout-name-input");
    const fMobile = document.getElementById("checkout-mobile-input");
    if (fName) fName.value = currentUser.name;
    if (fMobile) fMobile.value = currentUser.mobile;
  } else {
    widget.innerHTML = `
      <div class="text-left" onclick="toggleAuthModal(true)">
        <p class="font-black text-xs text-gray-800 hover:text-red-600 cursor-pointer">Login / Signup</p>
        <p class="text-[9px] text-gray-400 font-mono">OTP Secure</p>
      </div>
    `;
  }
}

// CHECKOUT VIEW MODALS STANDALONE
window.openCheckoutModal = function() {
  if (!currentUser) {
    alert("Please complete Secure Mobile Verification using Login box in Header first!");
    toggleAuthModal(true);
    toggleCartDrawer(false);
    return;
  }
  toggleCartDrawer(false);
  const checkout = document.getElementById("checkout-modal-overlay");
  if (checkout) checkout.classList.remove("hidden");
};

window.closeCheckoutModal = function() {
  const checkout = document.getElementById("checkout-modal-overlay");
  if (checkout) checkout.classList.add("hidden");
};

// SUBMIT STANDALONE PLACE ORDER
window.submitStandaloneOrder = function(event) {
  event.preventDefault();
  const name = document.getElementById("checkout-name-input").value;
  const mobile = document.getElementById("checkout-mobile-input").value;
  const address = document.getElementById("checkout-address-input").value;
  const landmark = document.getElementById("checkout-landmark-input").value;
  const slot = document.getElementById("checkout-slot-input").value;
  const payment = document.querySelector('input[name="checkout_payment"]:checked')?.value || "COD";

  if (!name || !mobile || !address) {
    alert("Please fill out complete address logs!");
    return;
  }

  const orderId = "FM-" + Math.floor(100000 + Math.random() * 900000);
  const today = new Date().toLocaleDateString("en-US", { day: 'numeric', month: 'short', year: 'numeric' });

  const receiptOrder = {
    id: orderId,
    customerName: name,
    customerMobile: mobile,
    address,
    landmark,
    slot,
    payment,
    date: today,
    total: getGrandTotal(),
    items: [...cart]
  };

  // Save in local storage orders
  let priorOrders = localStorage.getItem("fm_orders");
  let list = [];
  if (priorOrders) {
    try { list = JSON.parse(priorOrders); } catch(e){}
  }
  list.push(receiptOrder);
  localStorage.setItem("fm_orders", JSON.stringify(list));

  // Switch to success receipts modal
  closeCheckoutModal();
  openSuccessReceipt(receiptOrder);

  // Clear Basket
  cart = [];
  appliedCoupon = null;
  saveCart();
  renderProducts();
};

function openSuccessReceipt(order) {
  const successModal = document.getElementById("success-modal-overlay");
  if (!successModal) return;

  document.getElementById("receipt-id").textContent = order.id;
  document.getElementById("receipt-slot").textContent = order.slot;
  document.getElementById("receipt-date").textContent = order.date;
  document.getElementById("receipt-name").textContent = order.customerName;
  document.getElementById("receipt-total").textContent = `₹${order.total}`;
  document.getElementById("receipt-method").textContent = order.payment;

  // Build whatsApp confirmation link
  const supportNum = "8013422821";
  const textMsg = `Hello Fresh Market Service! Here is my Order Confirmation ID ${order.id}. Requested delivery slot is ${order.slot} on ${order.date}. Grand Billing Due: ₹${order.total}. Kindly dispatch!`;
  document.getElementById("receipt-whatsapp-link").href = `https://wa.me/91${supportNum}?text=${encodeURIComponent(textMsg)}`;

  successModal.classList.remove("hidden");
}

window.closeSuccessModal = function() {
  document.getElementById("success-modal-overlay").classList.add("hidden");
};

// TRACK ORDERS STANDALONE LOGICS
window.openTrackerStandalone = function() {
  const tracker = document.getElementById("tracker-modal-overlay");
  if (tracker) {
    tracker.classList.remove("hidden");
    renderTrackedOrders();
  }
};

window.closeTrackerModal = function() {
  document.getElementById("tracker-modal-overlay").classList.add("hidden");
};

function renderTrackedOrders() {
  const body = document.getElementById("tracker-orders-body");
  if (!body) return;

  let list = [];
  const raw = localStorage.getItem("fm_orders");
  if (raw) {
    try { list = JSON.parse(raw); } catch(e){}
  }

  if (list.length === 0) {
    body.innerHTML = `
      <div class="text-center py-8 text-gray-400">
        <p>No historic local orders prepped on this browser context.</p>
        <p class="text-[10px] mt-1">Place an order to test live tracking modules!</p>
      </div>
    `;
    return;
  }

  body.innerHTML = "";
  list.reverse().forEach((ord) => {
    const div = document.createElement("div");
    div.className = "p-3 bg-gray-50 border rounded-xl text-xs space-y-1";
    div.innerHTML = `
      <div class="flex justify-between font-bold">
        <span class="font-mono text-red-650">${ord.id}</span>
        <span class="bg-amber-100 text-amber-800 text-[9px] px-2 py-0.5 rounded-full font-sans uppercase">Awaiting Sourcing</span>
      </div>
      <p class="text-gray-500 text-[10px]">Slot: ${ord.slot} | Date: ${ord.date}</p>
      <div class="flex justify-between items-baseline pt-1">
        <span>Grand Total: <strong class="font-mono text-red-650">₹${ord.total}</strong></span>
        <a href="https://wa.me/918013422821?text=${encodeURIComponent('Hi! Checking status on my order ' + ord.id)}" target="_blank" class="text-blue-900 border border-blue-950 px-2 py-0.5 rounded text-[10px] font-bold hover:bg-blue-50">
          Ping Dispatch Support
        </a>
      </div>
    `;
    body.appendChild(div);
  });
}

// LIVE SEARCH LISTENER
window.handleLiveSearch = function(event) {
  searchTerm = event.target.value;
  renderProducts();
};

// Initialize App On Window Boot
window.addEventListener("DOMContentLoaded", initAppState);
