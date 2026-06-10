import { MapPin, Phone, Clock, Mail, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer id="store-footer" className="bg-slate-900 text-slate-300 font-sans border-t-4 border-red-650">
      
      {/* Upper informational features banner */}
      <div className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-red-600/10 text-red-500 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white text-sm uppercase">100% Sourced Daily</p>
              <p className="text-slate-400 mt-0.5">Fresh water seafood and meat cuts from local Kolkata markets.</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-red-600/10 text-red-500 flex items-center justify-center shrink-0">
              <Clock size={24} />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white text-sm uppercase">Secure Delivery Slates</p>
              <p className="text-slate-400 mt-0.5">Choose Morning (8-11 AM) or Evening (5-10 PM) delivery slates.</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-red-600/10 text-red-500 flex items-center justify-center shrink-0">
              <MapPin size={24} />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white text-sm uppercase">Jadavpur Neighborhood Hub</p>
              <p className="text-slate-400 mt-0.5">Rapid dispatch within Jadavpur, Santoshpur, Garia & Dhakuria.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Links & Contacts layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand information */}
        <div className="space-y-4">
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-white uppercase tracking-tight">
              <span className="text-red-500">FRESH</span> MARKET
            </h2>
            <span className="font-mono text-[9px] text-gray-500 tracking-wider">সরাসরি বাজার থেকে</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            Kolkata's most trusted online destination for premium fresh Fish, tender Goat Meat, high-protein Farm Chicken, Estuary Tiger Prawns, Eggs, Fruits, and local Hooghly fresh Vegetables.
          </p>
        </div>

        {/* Delivery Timings overview */}
        <div className="text-xs space-y-3">
          <h3 className="font-black text-white uppercase text-xs tracking-wider border-l-2 border-red-500 pl-2">Delivery Timings</h3>
          <ul className="space-y-2 font-medium">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Morning Slot: 8:00 AM - 11:00 AM
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Evening Slot: 5:00 PM - 10:00 PM
            </li>
            <li className="text-slate-450 italic text-[11px] font-semibold text-rose-400">
              * Same day delivery guaranteed if ordered before 2:00 PM.
            </li>
          </ul>
        </div>

        {/* Free Sourcing policies */}
        <div className="text-xs space-y-3">
          <h3 className="font-black text-white uppercase text-xs tracking-wider border-l-2 border-red-500 pl-2">Quick Policies</h3>
          <ul className="space-y-2 text-slate-400 font-medium">
            <li>• Free Delivery limits: Above ₹500</li>
            <li>• Standard Delivery rate below ₹500: ₹40</li>
            <li>• Cash on Delivery (COD) supported</li>
            <li>• UPI & Razorpay 100% safe checkout</li>
            <li>• Vacuum Sealed Cold Storage Packaging</li>
          </ul>
        </div>

        {/* Contact details */}
        <div className="text-xs space-y-3">
          <h3 className="font-black text-white uppercase text-xs tracking-wider border-l-2 border-red-500 pl-2">Support Contact</h3>
          <ul className="space-y-2 font-medium">
            <li className="flex items-start gap-2">
              <Phone size={14} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">+91 80134 22821</p>
                <p className="text-[10px] text-gray-500">Call / WhatsApp to place direct order</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={14} className="text-red-500 shrink-0 mt-0.5" />
              <p>Jadavpur Sourcing Center, Kolkata, West Bengal - 700032</p>
            </li>
            <li className="flex items-start gap-2 font-mono">
              <Mail size={14} className="text-red-500 shrink-0 mt-0.5" />
              <p>support@freshmarket.in</p>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom copyright line */}
      <div className="bg-slate-950 py-4 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-2">
          <p>© 2026 Fresh Market Kolkata. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            Made with <Heart size={10} className="fill-red-500 text-red-500" /> for Kolkata Sourcing Hub
          </p>
        </div>
      </div>

    </footer>
  );
}
