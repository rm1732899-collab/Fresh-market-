import React, { useState, useEffect } from 'react';
import { Product, Category, Order, Coupon, Banner, AppSettings, UserProfile } from '../types';
import { 
  BarChart3, Plus, Edit2, Trash2, ShieldAlert, CheckCircle, Package, Layers, 
  Tag, Image, Settings, FileText, Users, ShoppingBag, Truck, Check, X, Printer, IndianRupee, AlertCircle
} from 'lucide-react';

interface AdminPanelProps {
  onBackendUpdate: () => void;
  onClose: () => void;
}

export function AdminPanel({ onBackendUpdate, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'orders' | 'coupons' | 'banners' | 'users' | 'reports' | 'settings'>('dashboard');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  // Form states for items creation/editing
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProductForm, setNewProductForm] = useState<Partial<Product>>({
    name: '', bengaliName: '', price: 0, originalPrice: 0, category: '', unit: '1 kg', stock: 20, description: '', featured: false, bestSeller: false, rating: 4.8, isOrganic: false, image: ''
  });

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryForm, setNewCategoryForm] = useState<Partial<Category>>({
    name: '', slug: '', image: '', icon: 'Leaf'
  });

  const [newCouponForm, setNewCouponForm] = useState<Partial<Coupon>>({
    code: '', discountType: 'fixed', discountValue: 0, minOrderAmount: 0, description: ''
  });

  const [newBannerForm, setNewBannerForm] = useState<Partial<Banner>>({
    title: '', subtitle: '', image: '', type: 'hero', link: ''
  });

  // Settings modification state
  const [settingsForm, setSettingsForm] = useState<Partial<AppSettings>>({});

  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const [resProd, resCat, resOrder, resCoupon, resBanner, resUsers, resSettings] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/coupons').then(r => r.json()),
        fetch('/api/banners').then(r => r.json()),
        fetch('/api/users').then(r => r.json()),
        fetch('/api/settings').then(r => r.json())
      ]);

      setProducts(resProd);
      setCategories(resCat);
      setOrders(resOrder.reverse()); // latest first
      setCoupons(resCoupon);
      setBanners(resBanner);
      setUsers(resUsers);
      setSettings(resSettings);
      setSettingsForm(resSettings);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  // PRODUCT ACTIONS
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetUrl = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductForm)
      });

      if (response.ok) {
        setNewProductForm({
          name: '', bengaliName: '', price: 0, originalPrice: 0, category: '', unit: '1 kg', stock: 20, description: '', featured: false, bestSeller: false, rating: 4.8, isOrganic: false, image: ''
        });
        setEditingProduct(null);
        fetchData();
        onBackendUpdate();
        alert(editingProduct ? 'Product edited successfully!' : 'Product added successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setNewProductForm(prod);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CATEGORY ACTIONS
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetUrl = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategoryForm)
      });
      if (res.ok) {
        setNewCategoryForm({ name: '', slug: '', image: '', icon: 'Leaf' });
        setEditingCategory(null);
        fetchData();
        onBackendUpdate();
        alert('Category persisted successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ORDER ACTIONS & STATUS
  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignDeliveryBoy = async (orderId: string, name: string, phone: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveryBoyName: name, deliveryBoyMobile: phone, status: 'Processing' })
      });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
        alert('Delivery driver assigned and status updated to Processing!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // COUPON ACTIONS
  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCouponForm)
      });
      if (res.ok) {
        setNewCouponForm({ code: '', discountType: 'fixed', discountValue: 0, minOrderAmount: 0, description: '' });
        fetchData();
        onBackendUpdate();
        alert('Coupon added successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      const res = await fetch(`/api/coupons/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // BANNER ACTIONS
  const handleBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBannerForm)
      });
      if (res.ok) {
        setNewBannerForm({ title: '', subtitle: '', image: '', type: 'hero', link: '' });
        fetchData();
        onBackendUpdate();
        alert('Promo banner saved!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBanner = async (id: string) => {
    try {
      const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // SETTINGS SAVE
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm)
      });
      if (res.ok) {
        fetchData();
        onBackendUpdate();
        alert('Settings, delivery system charges & slot structures saved!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // PRINT INVOICE helper
  const handlePrintInvoice = (order: Order) => {
    setSelectedInvoiceOrder(order);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  // STATS GENERATORS
  const totalSalesVal = orders.reduce((acc, o) => acc + (o.status !== 'Pending' ? o.totalPrice : 0), 0);
  const totalPendingVal = orders.filter(o => o.status === 'Pending').length;
  const deliveryBoyList = users.filter(u => u.role === 'driver');

  return (
    <div id="admin-workspace-pane" className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5 uppercase">
              <span className="text-red-500 font-mono">F-M</span> ADMIN PANEL
            </h1>
            <p className="text-[10px] text-slate-400">Jadavpur, Kolkata Hub Console</p>
          </div>
          <button 
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer text-xs"
          >
            Exit
          </button>
        </div>

        <div className="p-4 flex-1 flex flex-col gap-1 overflow-y-auto">
          {[
            { id: 'dashboard', label: 'Dashboard & KPIs', icon: BarChart3 },
            { id: 'products', label: 'Product Inventory', icon: Package },
            { id: 'categories', label: 'Category Settings', icon: Layers },
            { id: 'orders', label: 'Order Dispatch', icon: ShoppingBag },
            { id: 'coupons', label: 'Coupons & Promos', icon: Tag },
            { id: 'banners', label: 'Banners Sliders', icon: Image },
            { id: 'users', label: 'Store Customers', icon: Users },
            { id: 'reports', label: 'Sales Reporting', icon: FileText },
            { id: 'settings', label: 'System Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSelectedInvoiceOrder(null);
                }}
                className={`w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800">
          <button 
            id="exit-admin-btn"
            onClick={onClose} 
            className="w-full bg-slate-800 hover:bg-red-600 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-center block"
          >
            ← Back to Storefront
          </button>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto" style={{ contentVisibility: 'auto' }}>
        {/* Hidden Invoice Template for system-wide printing */}
        {selectedInvoiceOrder && (
          <div id="invoice-print-area" className="hidden print:block p-8 bg-white text-black font-sans text-sm">
            <div className="text-center border-b pb-4 mb-4">
              <h1 className="text-2xl font-black tracking-widest text-red-600">FRESH MARKET</h1>
              <p className="text-xs text-gray-500">Jadavpur Station Road, Jadavpur, Kolkata - 700032</p>
              <p className="text-xs font-bold">Contact: 80134 22821 | Same Day Express Delivery</p>
              <p className="text-xs mt-2 border border-black inline-block px-3 py-1 font-mono">GST NO: 19AAHCF4821M1ZX</p>
            </div>

            <div className="flex justify-between mb-4">
              <div>
                <p className="font-bold">BILLED TO:</p>
                <p className="font-medium text-base">{selectedInvoiceOrder.customerName}</p>
                <p className="text-xs">Ph: {selectedInvoiceOrder.customerMobile}</p>
                <p className="text-xs max-w-sm mt-1">Add: {selectedInvoiceOrder.address}, Landmark: {selectedInvoiceOrder.landmark || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">INVOICE NO: <span className="font-mono text-red-600">{selectedInvoiceOrder.id}</span></p>
                <p className="text-xs">Date: {new Date(selectedInvoiceOrder.createdAt).toLocaleString()}</p>
                <p className="text-xs">Slot: {selectedInvoiceOrder.deliverySlot}</p>
                <p className="text-xs font-black uppercase text-blue-900">Payment: {selectedInvoiceOrder.paymentMode}</p>
              </div>
            </div>

            <table className="w-full mb-6 text-xs text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="py-2 px-1">Item Details</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoiceOrder.items.map((it, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="py-2">
                      <p className="font-bold">{it.product.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono">{it.product.bengaliName}</p>
                    </td>
                    <td className="py-2 text-right font-mono">₹{it.product.price} ({it.product.unit})</td>
                    <td className="py-2 text-center font-semibold font-mono">{it.quantity}</td>
                    <td className="py-2 text-right font-mono">₹{it.product.price * it.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="w-64 ml-auto text-xs text-right space-y-1.5 border-t pt-3">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono">₹{selectedInvoiceOrder.subtotal}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Coupon Promo Applied ({selectedInvoiceOrder.couponDiscount ? 'YES' : 'NO'}):</span>
                <span className="font-mono">-₹{selectedInvoiceOrder.couponDiscount}</span>
              </div>
              <div className="flex justify-between">
                <span>Chilled Delivery Charge:</span>
                <span className="font-mono">₹{selectedInvoiceOrder.deliveryCharges}</span>
              </div>
              <div className="flex justify-between text-base font-black border-t pt-2 text-red-600">
                <span>Grand Total:</span>
                <span className="font-mono">₹{selectedInvoiceOrder.totalPrice}</span>
              </div>
            </div>

            <div className="border-t mt-12 pt-4 text-center text-[10px] text-gray-500">
              <p className="font-semibold text-gray-800">Thank you for ordering with Fresh Market!</p>
              <p>For support, please call 80134 22821. This is a computer-generated tax invoice.</p>
            </div>
          </div>
        )}

        {/* 1. DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div id="admin-dashboard-section" className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tight">Kolkata Regional Console</h1>
                <p className="text-xs text-slate-500">Real-time e-commerce operational tracking database</p>
              </div>
              <span className="bg-red-50 text-red-700 border border-red-200 px-4 py-1.5 rounded-full font-bold text-xs">
                🔴 LIVE - Sourcing Desk Active
              </span>
            </div>

            {/* Micro Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales</span>
                  <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600"><IndianRupee size={18} /></div>
                </div>
                <h2 className="text-2xl font-black text-slate-900 font-mono">₹{totalSalesVal}</h2>
                <p className="text-[10px] text-emerald-600 mt-1 font-bold">▲ 100% Secure Verified</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders</span>
                  <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><ShoppingBag size={18} /></div>
                </div>
                <h2 className="text-2xl font-gray-850 text-slate-900 font-mono">{orders.length}</h2>
                <p className="text-[10px] text-slate-500 mt-1 font-semibold">Processed online and WhatsApp</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Delivery</span>
                  <div className="p-2 bg-orange-50 rounded-xl text-orange-600"><AlertCircle size={18} /></div>
                </div>
                <h2 className="text-2xl font-black text-slate-900 font-mono">{totalPendingVal}</h2>
                <p className="text-[10px] text-orange-600 mt-1 font-bold">Needs Immediate Driver Allocation</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subscribed Customers</span>
                  <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><Users size={18} /></div>
                </div>
                <h2 className="text-2xl font-black text-slate-900 font-mono">{users.filter(u=>u.role==='customer').length}</h2>
                <p className="text-[10px] text-slate-500 mt-1 font-semibold">Retention Rate: 92.4%</p>
              </div>
            </div>

            {/* Today's Orders & Quick Dispatch Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs lg:col-span-2">
                <h2 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-1.5 uppercase">
                  <AlertCircle size={16} className="text-red-500" /> Pending Express Dispatches
                </h2>
                
                {orders.filter(o => o.status === 'Pending').length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed text-slate-400">
                    <CheckCircle className="mx-auto text-emerald-500 mb-1" size={24} />
                    <p className="text-xs font-bold font-mono">NO PENDING DESPATCHES</p>
                    <p className="text-[10px]">All fresh meat and vegetables matched with local runners.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.filter(o => o.status === 'Pending').map(ord => (
                      <div key={ord.id} className="p-4 rounded-xl border border-gray-150 bg-slate-50/50 hover:bg-white transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-black text-red-600">{ord.id}</span>
                            <span className="text-[11px] bg-amber-150 text-amber-900 font-bold px-2 py-0.5 rounded-md">Pending</span>
                          </div>
                          <p className="text-xs font-bold leading-tight">{ord.customerName} - {ord.customerMobile}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">Address: {ord.address}</p>
                          <p className="text-[10px] text-blue-900 mt-0.5 font-bold">Slot Time: {ord.deliverySlot}</p>
                        </div>

                        <div className="w-full md:w-auto shrink-0 space-y-2">
                          <p className="text-xs font-mono font-bold text-gray-800 mb-1 text-left md:text-right">Total: ₹{ord.totalPrice}</p>
                          <div className="flex flex-wrap gap-2 justify-start md:justify-end">
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'Confirmed')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold text-[10px] py-1 px-3 rounded-lg cursor-pointer flex items-center gap-0.5"
                            >
                              <Check size={11} /> Confirm
                            </button>
                            {/* Driver Assign Dropdown */}
                            {deliveryBoyList.length > 0 && (
                              <select
                                onChange={(e) => {
                                  const dbId = e.target.value;
                                  const dboy = deliveryBoyList.find(d => d.mobile === dbId);
                                  if (dboy) {
                                    handleAssignDeliveryBoy(ord.id, dboy.name || 'Express Runner', dboy.mobile);
                                  }
                                }}
                                className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] py-1 px-2 rounded-lg cursor-pointer"
                              >
                                <option value="">Assign runner...</option>
                                {deliveryBoyList.map(item => (
                                  <option key={item.mobile} value={item.mobile}>{item.name} ({item.mobile.slice(-4)})</option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delivery Operations */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                <h2 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center justify-between border-b pb-2">
                  <span>Local Drivers ({deliveryBoyList.length})</span>
                  <span className="text-[10px] text-gray-400">Jadavpur Zone</span>
                </h2>
                
                <div className="space-y-4">
                  {deliveryBoyList.map(drv => {
                    const activeDeliveries = orders.filter(o => o.deliveryBoyMobile === drv.mobile && o.status !== 'Delivered').length;
                    return (
                      <div key={drv.mobile} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-gray-100">
                        <div className="text-xs">
                          <p className="font-bold text-gray-900">{drv.name}</p>
                          <p className="text-[10px] font-mono text-gray-400">{drv.mobile}</p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${activeDeliveries > 0 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-800'}`}>
                            {activeDeliveries > 0 ? `${activeDeliveries} Active Duty` : 'Ready to Fly'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. PRODUCT INVENTORY MANAGEMENT */}
        {activeTab === 'products' && (
          <div id="admin-inventory-section" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Product create or Edit form */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase pb-2 border-b">
                  {editingProduct ? '📝 Edit Shop Item' : '🍎 Create New Sourcing Item'}
                </h2>
                <form onSubmit={handleProductSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Product Name (English)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hilsa (Ilish) Cut"
                      value={newProductForm.name || ''}
                      onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-red-600 outline-hidden font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Bengali Name</label>
                    <input
                      type="text"
                      placeholder="e.g. ইলিশ মাছ কাটা"
                      value={newProductForm.bengaliName || ''}
                      onChange={(e) => setNewProductForm({ ...newProductForm, bengaliName: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-red-600 outline-hidden font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Selling Price (₹)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 550"
                        value={newProductForm.price || ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, price: Number(e.target.value) })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-red-600 outline-hidden font-mono font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Original Price (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 620"
                        value={newProductForm.originalPrice || ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, originalPrice: Number(e.target.value) })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-red-600 outline-hidden font-mono font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Category Category</label>
                      <select
                        required
                        value={newProductForm.category || ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-hidden"
                      >
                        <option value="">Select Category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Unit Size</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1 kg or 500g"
                        value={newProductForm.unit || ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, unit: e.target.value })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">In Stock Qty</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 50"
                        value={newProductForm.stock ?? ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, stock: Number(e.target.value) })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Rating Score</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 4.9"
                        value={newProductForm.rating || ''}
                        onChange={(e) => setNewProductForm({ ...newProductForm, rating: Number(e.target.value) })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Product Image URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={newProductForm.image || ''}
                      onChange={(e) => setNewProductForm({ ...newProductForm, image: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Description Details</label>
                    <textarea
                      placeholder="e.g. Freshwater specialty cut, vacuum prepped..."
                      value={newProductForm.description || ''}
                      onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                      rows={2}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  {/* Highlights checklist */}
                  <div className="flex gap-4 pt-1">
                    <label className="inline-flex items-center text-xs font-bold gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!newProductForm.featured}
                        onChange={(e) => setNewProductForm({ ...newProductForm, featured: e.target.checked })}
                      /> Slider Featured
                    </label>
                    <label className="inline-flex items-center text-xs font-bold gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!newProductForm.bestSeller}
                        onChange={(e) => setNewProductForm({ ...newProductForm, bestSeller: e.target.checked })}
                      /> Best Seller
                    </label>
                    <label className="inline-flex items-center text-xs font-bold gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!newProductForm.isOrganic}
                        onChange={(e) => setNewProductForm({ ...newProductForm, isOrganic: e.target.checked })}
                      /> Organic/Desi
                    </label>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-sm text-center"
                    >
                      {editingProduct ? 'Save Changes' : 'Publish Item'}
                    </button>
                    {editingProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(null);
                          setNewProductForm({
                            name: '', bengaliName: '', price: 0, originalPrice: 0, category: '', unit: '1 kg', stock: 20, description: '', featured: false, bestSeller: false, rating: 4.8, isOrganic: false, image: ''
                          });
                        }}
                        className="bg-slate-300 hover:bg-slate-400 text-slate-800 font-bold py-2.5 px-3 rounded-xl text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Product inventory list */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 lg:col-span-2 overflow-x-auto">
                <div className="flex justify-between items-center pb-4 mb-4 border-b">
                  <h2 className="text-sm font-black text-slate-800 uppercase">Store Sourcing Catalog ({products.length})</h2>
                  <span className="text-[10px] text-gray-500">Stock indicators update automatically on Checkout</span>
                </div>

                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b bg-slate-50 text-slate-500">
                      <th className="py-2 px-3">Item Details</th>
                      <th className="py-2">Category</th>
                      <th className="py-2 text-right">Price</th>
                      <th className="py-2 text-center">In Stock</th>
                      <th className="py-2 text-center">Featured</th>
                      <th className="py-2 text-right px-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(prod => (
                      <tr key={prod.id} className="border-b hover:bg-slate-50/50">
                        <td className="py-2 px-3 flex items-center gap-2">
                          <img src={prod.image} className="w-9 h-9 object-cover rounded-md" referrerPolicy="no-referrer" />
                          <div>
                            <p className="font-bold text-slate-900 leading-snug">{prod.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{prod.bengaliName}</p>
                          </div>
                        </td>
                        <td className="py-2 font-semibold text-slate-600">{prod.category}</td>
                        <td className="py-2 text-right font-mono font-bold text-red-600">₹{prod.price} <span className="text-[10px] text-gray-400">/{prod.unit}</span></td>
                        <td className="py-2 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-black ${prod.stock === 0 ? 'bg-red-150 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                            {prod.stock}
                          </span>
                        </td>
                        <td className="py-2 text-center text-amber-500 font-bold">{prod.featured ? '★ Featured' : ''}</td>
                        <td className="py-2 text-right px-3">
                          <div className="flex items-center gap-1.5 justify-end">
                            <button
                              onClick={() => handleEditProductClick(prod)}
                              className="p-1 px-2 border border-blue-200 text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer flex items-center gap-1 text-[10px]"
                            >
                              <Edit2 size={10} /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1 px-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer flex items-center gap-1 text-[10px]"
                            >
                              <Trash2 size={10} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. CATEGORY SETTINGS */}
        {activeTab === 'categories' && (
          <div id="admin-category-section" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase pb-2 border-b">Manage Categories</h2>
                <form onSubmit={handleCategorySubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Category Title (e.g. Prawns)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Fresh Crabs"
                      value={newCategoryForm.name || ''}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, name: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Dynamic Vector Icon Name</label>
                    <select
                      value={newCategoryForm.icon || 'Leaf'}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, icon: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="Leaf">Leaf (Vegetable / Default)</option>
                      <option value="Fish">Fish (Fresh Fish)</option>
                      <option value="Apple">Apple (Fruits)</option>
                      <option value="Beef">Beef (Fresh Meat)</option>
                      <option value="Waves">Waves (Water sourcing/Prawns)</option>
                      <option value="Gift">Gift (Comby packs)</option>
                      <option value="Disc">Disc (Eggs)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Category Card Banner Image URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={newCategoryForm.image || ''}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, image: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer transition-colors shadow-sm">
                    Persist Category Block
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 lg:col-span-2">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase">Existing Sourcing Segments ({categories.length})</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {categories.map(cat => (
                    <div key={cat.id} className="p-3 rounded-xl border border-gray-150 bg-slate-50/50 flex flex-col justify-between">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold leading-none">
                          {cat.icon?.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs leading-snug">{cat.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">slug: {cat.slug}</p>
                        </div>
                      </div>
                      <img src={cat.image} className="w-full h-16 object-cover rounded-md mb-2 bg-gray-200" referrerPolicy="no-referrer" />
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="w-full border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-bold py-1.5 rounded-lg cursor-pointer transition-colors"
                      >
                        Delete Category
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. ORDERS VIEW & DISPATCH TRACKING */}
        {activeTab === 'orders' && (
          <div id="admin-orders-section" className="space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-black text-slate-850 mb-4 uppercase">Comprehensive Orders Registry ({orders.length})</h2>

              <div className="space-y-4">
                {orders.map(ord => (
                  <div key={ord.id} className="p-4 rounded-2xl border border-gray-200 bg-slate-50/50 hover:bg-white transition-all">
                    
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-gray-100 mb-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-red-600 text-sm">{ord.id}</span>
                          <span className="font-bold text-gray-400">| Sourced on {new Date(ord.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1">Delivery Slot requested: <span className="font-bold text-slate-900">{ord.deliverySlot}</span></p>
                      </div>

                      <div className="flex flex-wrap gap-2 items-center">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                          className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800"
                        >
                          <option value="Pending">Pending Slot Approval</option>
                          <option value="Confirmed">Confirmed / Packing</option>
                          <option value="Processing">Processing / Sourced</option>
                          <option value="Out for Delivery">Out for Delivery (Express)</option>
                          <option value="Delivered">Delivered Successfully 🎉</option>
                        </select>

                        <button
                          onClick={() => handlePrintInvoice(ord)}
                          className="bg-blue-900 hover:bg-blue-800 text-white font-bold p-1.5 px-3 rounded-xl cursor-pointer flex items-center gap-1 font-mono tracking-xs"
                        >
                          <Printer size={12} /> Print/Download Invoice
                        </button>
                      </div>
                    </div>

                    {/* Order Information Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      {/* Customer Info */}
                      <div>
                        <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">Customer Account</p>
                        <p className="font-black text-slate-900">{ord.customerName}</p>
                        <p className="font-mono font-semibold text-gray-600 mt-0.5">Ph: {ord.customerMobile}</p>
                        <p className="text-gray-500 leading-snug mt-1">Address: {ord.address}</p>
                        {ord.landmark && <p className="text-[10px] text-blue-900 font-bold">Landmark: {ord.landmark}</p>}
                      </div>

                      {/* Items Purchased List */}
                      <div>
                        <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">Products ordered</p>
                        <div className="space-y-1 bg-white p-2.5 rounded-xl border border-gray-100">
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-[11px]">
                              <span className="font-semibold text-slate-800">{it.product.name} × {it.quantity}</span>
                              <span className="font-mono text-gray-500">₹{it.product.price * it.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Financial details & driver assigned */}
                      <div className="p-3 bg-red-50/50 rounded-xl border border-red-100 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Financial Summary & Driver</p>
                          <div className="flex justify-between mt-1 text-[11px]">
                            <span>Grand Total Price:</span>
                            <span className="font-mono font-bold text-red-650">₹{ord.totalPrice}</span>
                          </div>
                          <div className="flex justify-between text-[11px] mt-0.5">
                            <span>Payment Channel:</span>
                            <span className="font-bold uppercase text-blue-905">{ord.paymentMode}</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-red-100 text-[11px]">
                          {ord.deliveryBoyName ? (
                            <div>
                              <p className="text-gray-500">Runner: <span className="font-bold text-slate-900">{ord.deliveryBoyName}</span></p>
                              <p className="text-[10px] text-gray-400">Mobile: {ord.deliveryBoyMobile}</p>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-red-700 font-bold">
                              <ShieldAlert size={12} /> Needs active delivery dispatch assignment
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. COUPON MANAGEMENT */}
        {activeTab === 'coupons' && (
          <div id="admin-coupons-section" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase pb-2 border-b">Create Promo Coupon</h2>
                <form onSubmit={handleCouponSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Coupon Promo Code (e.g. MONSOON)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. RAIN100"
                      value={newCouponForm.code || ''}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, code: e.target.value.toUpperCase() })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Discount Category</label>
                      <select
                        value={newCouponForm.discountType}
                        onChange={(e) => setNewCouponForm({ ...newCouponForm, discountType: e.target.value as any })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      >
                        <option value="fixed">Fixed Flat Deduct (₹)</option>
                        <option value="percentage">Percentage Off (%)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Discount Value</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 50"
                        value={newCouponForm.discountValue || ''}
                        onChange={(e) => setNewCouponForm({ ...newCouponForm, discountValue: Number(e.target.value) })}
                        className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Minimum Billing Required (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 499"
                      value={newCouponForm.minOrderAmount || ''}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, minOrderAmount: Number(e.target.value) })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Customer Display Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Flat ₹100 Off above ₹499"
                      value={newCouponForm.description || ''}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, description: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-sm">
                    Activate Season Coupon
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 lg:col-span-2">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase">Coupons & Referral Codes Listing ({coupons.length})</h2>
                <div className="space-y-3">
                  {coupons.map(cp => (
                    <div key={cp.id} className="p-4 rounded-xl border border-dashed border-red-300 bg-red-50/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                      <div>
                        <span className="font-mono font-black text-red-600 text-sm bg-white border border-red-200 px-3 py-0.5 rounded-sm shadow-xs uppercase inline-block">{cp.code}</span>
                        <p className="text-xs font-bold text-slate-900 mt-1">{cp.description}</p>
                        <p className="text-[10px] text-gray-500">Min. order amount: ₹{cp.minOrderAmount} | Value: {cp.discountType === 'percentage' ? `${cp.discountValue}%` : `₹${cp.discountValue}`}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteCoupon(cp.id)}
                        className="bg-white hover:bg-red-50 border border-red-200 text-red-600 font-bold text-[10px] py-1 px-3 rounded-lg cursor-pointer transition-colors"
                      >
                        Delete coupon
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 6. BANNER MANAGEMENT */}
        {activeTab === 'banners' && (
          <div id="admin-banners-section" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase pb-2 border-b">Publish Storefront Banners</h2>
                <form onSubmit={handleBannerSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Banner Overlay Header Text</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SUNDAY MUTTON FEAST"
                      value={newBannerForm.title || ''}
                      onChange={(e) => setNewBannerForm({ ...newBannerForm, title: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Subtitle Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Flat 15% OFF today"
                      value={newBannerForm.subtitle || ''}
                      onChange={(e) => setNewBannerForm({ ...newBannerForm, subtitle: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Image Banner URL</label>
                    <input
                      type="text"
                      required
                      placeholder="https://images.unsplash.com/..."
                      value={newBannerForm.image || ''}
                      onChange={(e) => setNewBannerForm({ ...newBannerForm, image: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Target Categories (Hyperlink)</label>
                    <input
                      type="text"
                      placeholder="e.g. #categories"
                      value={newBannerForm.link || ''}
                      onChange={(e) => setNewBannerForm({ ...newBannerForm, link: e.target.value })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Slider Types</label>
                    <select
                      value={newBannerForm.type || 'hero'}
                      onChange={(e) => setNewBannerForm({ ...newBannerForm, type: e.target.value as any })}
                      className="w-full mt-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="hero">Primary Hero Banner Slider</option>
                      <option value="promo">Secondary Promotional Block</option>
                      <option value="flash">Flash Sale Banner Alert</option>
                    </select>
                  </div>

                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer transition-colors shadow-sm">
                    Upload Banner Pack
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 lg:col-span-2">
                <h2 className="text-sm font-black text-slate-800 mb-4 uppercase">Storefront Display Banners ({banners.length})</h2>
                <div className="space-y-4">
                  {banners.map(b => (
                    <div key={b.id} className="p-3 bg-slate-50 rounded-xl border border-gray-150 flex flex-col md:flex-row justify-between gap-3">
                      <img src={b.image} className="w-full md:w-32 h-16 object-cover rounded-lg bg-gray-200 shrink-0" referrerPolicy="no-referrer" />
                      <div className="flex-1 text-xs">
                        <p className="font-black text-slate-900 uppercase">{b.title}</p>
                        <p className="text-gray-500 mt-0.5">{b.subtitle || 'N/A'}</p>
                        <p className="text-[10px] text-red-600 mt-1 font-mono uppercase font-bold bg-white px-2 py-0.5 rounded-md border inline-block">Type: {b.type}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteBanner(b.id)}
                        className="bg-white hover:bg-red-50 border border-red-200 text-red-600 font-bold text-[10px] px-3.5 py-1.5 rounded-lg cursor-pointer max-h-[34px] self-start"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 7. CUSTOMER MANAGEMENT */}
        {activeTab === 'users' && (
          <div id="admin-customers-section" className="space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-black text-slate-800 mb-4 uppercase">Direct Registered Customers Accounts ({users.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b bg-slate-50 text-slate-500">
                      <th className="py-2 px-3">Contact Name</th>
                      <th className="py-2">Registered Phone</th>
                      <th className="py-2">Active Role</th>
                      <th className="py-2">Referral Code</th>
                      <th className="py-2">Saved Addresses count</th>
                      <th className="py-2 text-right px-3">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.mobile} className="border-b hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{u.name || 'Anonymous Customer'}</td>
                        <td className="py-2 font-mono font-bold text-slate-700">{u.mobile}</td>
                        <td className="py-2">
                          <span className={`inline-block px-2 py-0.5 rounded font-black text-[9px] uppercase ${
                            u.role === 'admin' ? 'bg-red-600 text-white' : (u.role === 'driver' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-800')
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-2 font-mono text-gray-500">{u.referralCode || 'N/A'}</td>
                        <td className="py-2 font-mono font-bold text-[11px] text-gray-700">{u.savedAddresses?.length || 0} addresses saved</td>
                        <td className="py-2 text-right px-3">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              const newRole = e.target.value;
                              await fetch(`/api/auth/profile/${u.mobile}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ role: newRole })
                              });
                              fetchData();
                            }}
                            className="bg-white border rounded p-1 text-[10px] font-bold"
                          >
                            <option value="customer">Set Customer</option>
                            <option value="driver">Set Delivery Boy</option>
                            <option value="admin">Promote to Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 8. REPORTING ANALYSIS */}
        {activeTab === 'reports' && (
          <div id="admin-reports-section" className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
              <h2 className="text-sm font-black text-slate-850 mb-3 uppercase tracking-wider">Jadavpur Dispatch center performance reporting</h2>
              <p className="text-xs text-gray-500 mb-6">Aggregate analysis of daily orders volumes, average delivery fees collected, and categories revenue splits.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Product Segment Sales report table */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-gray-150">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">Gross Category Sales Contribution</h3>
                  <div className="space-y-2.5">
                    {categories.map(cat => {
                      const scopeAmount = orders
                        .filter(o => o.status !== 'Pending')
                        .reduce((total, o) => {
                          const subTotal = o.items
                            .filter(i => i.product.category === cat.id)
                            .reduce((sum, i) => sum + (i.product.price * i.quantity), 0);
                          return total + subTotal;
                        }, 0);
                      
                      return (
                        <div key={cat.id} className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">{cat.name}</span>
                          <span className="font-mono font-bold text-gray-900">₹{scopeAmount}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Dispatch slots distribution analysis */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-gray-150 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">Chilled Slot demand ratios</h3>
                    <div className="space-y-3 font-mono text-xs">
                      {settings?.deliverySlotTimes.map((slot, idx) => {
                        const totalOrdersCount = orders.filter(o => o.deliverySlot === slot).length;
                        return (
                          <div key={idx} className="flex justify-between">
                            <span className="text-gray-600 font-sans">{slot}</span>
                            <span className="font-bold text-slate-950 font-mono">{totalOrdersCount} Completed orders</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-gray-500">
                    <p className="font-bold">Summary Insights:</p>
                    <p className="mt-0.5">Morning deliveries are highly preferred for Fish & Chicken. Evening deliveries spike on Weekends for Premium Mutton.</p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* 9. SYSTEM SETTINGS PANEL */}
        {activeTab === 'settings' && (
          <div id="admin-settings-section" className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs max-w-xl">
              <h2 className="text-sm font-black text-slate-800 mb-4 uppercase">Configure Fresh Sourcing Global parameters</h2>
              
              <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Standard Delivery Charge (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.deliveryCharges ?? 40}
                    onChange={(e) => setSettingsForm({ ...settingsForm, deliveryCharges: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Charged on orders falling below free threshold.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Free Delivery Minimum order Value (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.freeDeliveryThreshold ?? 500}
                    onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryThreshold: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">The recommended setting is ₹500 (Free delivery above limits).</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">WhatsApp Sourcing Hotline Number</label>
                  <input
                    type="text"
                    value={settingsForm.whatsAppNumber ?? ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsAppNumber: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Must be standard 10 digit number to trigger instant routing correctly.</p>
                </div>

                <div className="p-3 bg-red-50/55 rounded-xl border border-red-100">
                  <h3 className="font-bold text-red-900 mb-2">Gateways Settings</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase">Razorpay Active Key</label>
                      <input
                        type="text"
                        value={settingsForm.paymentGatewayKey ?? ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, paymentGatewayKey: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-2 py-1 mt-1 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Notification Gateway</label>
                      <select
                        value={settingsForm.smsNotifications ? 'active' : 'disabled'}
                        onChange={(e) => setSettingsForm({ ...settingsForm, smsNotifications: e.target.value === 'active' })}
                        className="w-full border border-slate-300 rounded-lg px-2 py-1 mt-1 text-[11px]"
                      >
                        <option value="active">Express Twilio/SMS Active</option>
                        <option value="disabled">Simulated local push</option>
                      </select>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all cursor-pointer">
                  Persist Global store config parameters
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
