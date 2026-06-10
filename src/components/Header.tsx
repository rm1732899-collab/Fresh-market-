import { ShoppingCart, Search, User, Phone, MapPin, Heart, ShieldCheck, Grid } from 'lucide-react';
import { Product, UserProfile } from '../types';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  cartCount: number;
  cartTotal: number;
  onCartClick: () => void;
  user: UserProfile | null;
  onProfileClick: () => void;
  onAdminClick: () => void;
  onDriverClick: () => void;
  onWishlistClick: () => void;
  onExportClick: () => void;
}

export function Header({
  searchTerm,
  onSearchChange,
  cartCount,
  cartTotal,
  onCartClick,
  user,
  onProfileClick,
  onAdminClick,
  onDriverClick,
  onWishlistClick,
  onExportClick
}: HeaderProps) {
  return (
    <header id="store-header" className="bg-white border-b border-gray-150 sticky top-0 z-30 shadow-xs">
      {/* Top micro announcement bar */}
      <div className="bg-blue-900 text-white text-[11px] py-1.5 px-4 md:px-6 flex flex-col sm:flex-row justify-between items-center gap-1.5 font-sans font-medium">
        <div className="flex items-center gap-4.5">
          <span className="flex items-center gap-1 font-mono hover:text-red-400 transition-colors">
            <Phone size={11} className="text-red-400" /> Phone Order: +91 80134 22821
          </span>
          <span className="hidden md:inline-flex items-center gap-1 font-mono text-gray-300">
            <MapPin size={11} className="text-red-400" /> Jadavpur, Kolkata Sourcing Center
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="bg-red-650 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm animate-pulse">
            Same Day Express Delivery
          </span>
          <span className="text-gray-300 font-bold hidden sm:inline">Free Delivery Above ₹500</span>
        </div>
      </div>

      {/* Main header block */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand logo */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex flex-col cursor-pointer" onClick={() => window.location.reload()}>
            <h1 className="text-xl md:text-2xl font-black text-blue-900 tracking-tight leading-none uppercase">
              <span className="text-red-600">Fresh</span> Market
            </h1>
            <span className="font-mono text-[9px] text-gray-450 font-black tracking-widest mt-0.5 uppercase">সরাসরি বাজার থেকে</span>
          </div>

          {/* Quick shortcuts on mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="mobile-wishlist-indicator"
              onClick={onWishlistClick}
              className="p-2 hover:bg-red-50 text-gray-600 rounded-xl cursor-pointer relative"
            >
              <Heart size={18} className="hover:text-red-600 transition-colors" />
            </button>
            <button
              id="mobile-cart-indicator"
              onClick={onCartClick}
              className="p-2 hover:bg-slate-50 text-blue-900 rounded-xl cursor-pointer relative flex items-center gap-1 bg-blue-50/50"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="bg-red-650 text-white text-[10px] font-mono font-black w-4.5 h-4.5 rounded-full flex items-center justify-center absolute -top-1 -right-1">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Live Search Inputs */}
        <div className="w-full md:max-w-md relative">
          <input
            id="live-search-input"
            type="text"
            placeholder="Search fresh fish, tender meat, organic vegetables... (English / বাংলা)"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-250 focus:border-red-500 rounded-2xl px-11 py-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-red-500 outline-hidden tracking-tight font-medium transition-all"
          />
          <Search size={16} className="text-slate-400 absolute left-4.5 top-3.5" />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-4.5 top-3 text-xs font-bold text-gray-400 hover:text-red-500 font-mono tracking-tight"
            >
              CLEAR
            </button>
          )}
        </div>

        {/* Header Navigation Actions */}
        <div className="hidden md:flex items-center gap-4.5">
          {/* Wishlists */}
          <button
            id="header-wishlist-btn"
            onClick={onWishlistClick}
            className="flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-red-600 cursor-pointer transition-colors"
          >
            <Heart size={16} /> Wishlist
          </button>

          {/* User auth state widget context */}
          <button
            id="header-profile-btn"
            onClick={onProfileClick}
            className="flex items-center gap-2 text-xs font-bold text-gray-800 hover:text-red-600 cursor-pointer transition-colors border border-gray-150 rounded-2xl px-3 py-2 bg-slate-50 hover:bg-red-50/20"
          >
            <User size={15} className="text-red-600" />
            <div className="text-left">
              <p className="line-clamp-1 leading-tight font-black">{user ? (user.name || user.mobile) : 'Login / Signup'}</p>
              <p className="text-[9px] text-gray-400 font-normal font-mono">OTP secure verification</p>
            </div>
          </button>

          {/* Shopping basket action trigger */}
          <button
            id="header-cart-btn"
            onClick={onCartClick}
            className="flex items-center gap-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-2xl cursor-pointer shadow-xs transition-transform duration-100 active:scale-98"
          >
            <ShoppingCart size={16} />
            <div className="text-left font-sans">
              <p className="leading-tight font-black font-mono">₹{cartTotal}</p>
              <p className="text-[9px] text-red-150 font-normal">{cartCount} basket items</p>
            </div>
          </button>
        </div>
      </div>

      {/* Role Switching Developer Area */}
      <div className="bg-slate-50 border-t border-gray-150 py-1.5 px-4 md:px-6 text-center">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-2.5 items-center justify-center">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-mono">Console Switches:</span>
          
          <button
            id="dev-customer-role"
            onClick={() => window.location.reload()}
            className="text-[10px] font-bold bg-white text-gray-700 border border-gray-150 px-2.5 py-1 rounded-md cursor-pointer hover:bg-gray-100 transition-colors"
          >
            🛒 Customer Storefront
          </button>

          <button
            id="dev-admin-role"
            onClick={onAdminClick}
            className="text-[10px] font-bold bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded-md cursor-pointer shadow-xs"
          >
            🛠️ Admin Panel (9999999999)
          </button>

          <button
            id="dev-driver-role"
            onClick={onDriverClick}
            className="text-[10px] font-bold bg-blue-900 hover:bg-blue-800 text-white px-2.5 py-1 rounded-md cursor-pointer shadow-xs"
          >
            🛵 Delivery Boy Panel (8888888888)
          </button>

          <button
            id="dev-export-role"
            onClick={onExportClick}
            className="text-[10px] font-bold bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 rounded-md cursor-pointer shadow-xs flex items-center gap-1 font-mono"
          >
            📦 EXPORT HUB & SOURCE CODE ZIP
          </button>
        </div>
      </div>
    </header>
  );
}
