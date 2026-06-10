import { useState, useEffect } from 'react';
import { Order, UserProfile } from '../types';
import { MapPin, Phone, CheckCircle, Clock, DollarSign, Truck, LogOut, Navigation } from 'lucide-react';

interface DriverPanelProps {
  driverUser: UserProfile;
  onLogout: () => void;
  onBackendUpdate: () => void;
}

export function DriverPanel({ driverUser, onLogout, onBackendUpdate }: DriverPanelProps) {
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDriverOrders();
  }, [driverUser]);

  const fetchDriverOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/orders');
      if (res.ok) {
        const allOrders: Order[] = await res.json();
        // Filter orders assigned to this specific driver
        const filtered = allOrders.filter(
          (o) => o.deliveryBoyMobile === driverUser.mobile
        );
        setAssignedOrders(filtered.reverse());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchDriverOrders();
        onBackendUpdate();
        alert(`Status updated successfully to: ${status}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stats calculation
  const completedRuns = assignedOrders.filter(o => o.status === 'Delivered').length;
  const pendingRuns = assignedOrders.filter(o => o.status !== 'Delivered').length;
  // Cash collection required for COD orders
  const pendingCashToCollect = assignedOrders
    .filter(o => o.status !== 'Delivered' && o.paymentMode === 'COD')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div id="delivery-boy-workspace" className="min-h-screen bg-slate-900 text-white font-sans">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10 px-4 py-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-xs uppercase text-emerald-400 font-black tracking-widest">DRIVE ACTIVE</span>
          </div>
          <h1 className="text-sm md:text-base font-black uppercase text-white mt-0.5">
            {driverUser.name || 'Express Runner Office'}
          </h1>
          <p className="text-[10px] text-slate-400 font-mono">Mobile ID: {driverUser.mobile}</p>
        </div>

        <button
          onClick={onLogout}
          className="bg-slate-700 hover:bg-red-650 text-white p-2 text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
        >
          <LogOut size={14} /> Leave
        </button>
      </div>

      {/* Main Stats Block */}
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
        
        {/* KPI Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
            <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Completed</p>
            <p className="text-xl font-black mt-1 text-emerald-400 font-mono">{completedRuns} Runs</p>
          </div>
          <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
            <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Active Duty</p>
            <p className="text-xl font-black mt-1 text-orange-400 font-mono">{pendingRuns} Runs</p>
          </div>
          <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
            <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">COD To Collect</p>
            <p className="text-xl font-black mt-1 text-blue-300 font-mono">₹{pendingCashToCollect}</p>
          </div>
        </div>

        {/* Orders list header */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-tight text-white flex items-center gap-1.5">
            <Truck size={16} className="text-red-500" /> Your Sourced Route Map
          </h2>
          <button
            onClick={fetchDriverOrders}
            className="text-[10px] text-blue-400 underline font-semibold font-mono"
          >
            REFRESH RUNS LIST
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 font-mono text-xs">
            Fetching active Kolkata bheri orders...
          </div>
        ) : assignedOrders.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-3xl border border-dashed border-slate-700 text-slate-500">
            <MapPin className="mx-auto mb-2 text-slate-600" size={32} />
            <p className="text-sm font-bold">No Sourced Runs Designated</p>
            <p className="text-xs max-w-xs mx-auto mt-1">Please ask the store administrator on +91 80134 22821 to designate pending slots to your mobile ID.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignedOrders.map((ord) => {
              const isDelivered = ord.status === 'Delivered';
              return (
                <div
                  key={ord.id}
                  className={`rounded-2xl p-4 border transition-all ${
                    isDelivered
                      ? 'bg-slate-800/30 border-slate-750 opacity-75'
                      : 'bg-slate-850 border-slate-700 shadow-xl'
                  }`}
                >
                  {/* Order Top Indicator */}
                  <div className="flex justify-between items-center pb-2 border-b border-slate-750 text-xs mb-3">
                    <div>
                      <span className="font-mono font-black text-red-500">{ord.id}</span>
                      <span className="text-slate-400 text-[10px] ml-2">Slot: {ord.deliverySlot}</span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        isDelivered
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : ord.status === 'Out for Delivery'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-orange-500/20 text-orange-400'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>

                  {/* Customer Information detail */}
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase">Customer details</p>
                      <h3 className="font-bold text-white text-sm mt-0.5">{ord.customerName}</h3>
                      <div className="flex items-center gap-1.5 text-slate-300 mt-1">
                        <MapPin size={14} className="text-red-500 shrink-0" />
                        <span>{ord.address}</span>
                      </div>
                      {ord.landmark && (
                        <p className="text-blue-300 mt-0.5 text-[11px] font-semibold pl-5">
                          Landmark: {ord.landmark}
                        </p>
                      )}
                    </div>

                    {/* Quick Phone Calling */}
                    <div className="pt-2 flex items-center justify-between">
                      <a
                        href={`tel:${ord.customerMobile}`}
                        className="bg-slate-800 hover:bg-slate-700 text-white font-bold p-1.5 px-3 rounded-lg flex items-center gap-1 text-[11px] border border-slate-700"
                      >
                        <Phone size={12} className="text-emerald-400" /> Phone Customer
                      </a>

                      <a
                        href={`https://google.com/maps/search/?api=1&query=${encodeURIComponent(
                          ord.address + ', Jadavpur, Kolkata'
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-slate-800 hover:bg-teal-900 text-teal-400 font-bold p-1.5 px-3 rounded-lg flex items-center gap-1 text-[11px] border border-slate-700"
                      >
                        <Navigation size={12} /> Google Directions
                      </a>
                    </div>

                    {/* Sourced Items summary */}
                    <div className="bg-slate-900 rounded-xl p-3 border border-slate-750">
                      <p className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                        Sourced load items ({ord.items.length})
                      </p>
                      <div className="space-y-1">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-[11px] font-medium text-slate-300">
                            <span>
                              {it.product.name} ({it.product.bengaliName}) × {it.quantity}
                            </span>
                            <span className="font-mono text-slate-400">{it.product.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cash collection status */}
                    <div className="bg-red-500/10 rounded-xl p-3 border border-red-500/20 flex justify-between items-center">
                      <div>
                        <p className="text-[9px] uppercase font-bold text-red-400">Total Price billing to Customer</p>
                        <p className="text-lg font-black text-white font-mono">₹{ord.totalPrice}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block bg-slate-800 text-red-400 border border-slate-750 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded">
                          Mode: {ord.paymentMode}
                        </span>
                      </div>
                    </div>

                    {/* Actions block */}
                    {!isDelivered && (
                      <div className="grid grid-cols-2 gap-2 pt-3">
                        {ord.status !== 'Out for Delivery' ? (
                          <button
                            onClick={() => handleUpdateStatus(ord.id, 'Out for Delivery')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer text-center"
                          >
                            Mark: Out for Route 🚀
                          </button>
                        ) : (
                          <button
                            disabled
                            className="bg-slate-800 text-slate-500 py-2.5 rounded-xl border border-slate-700 text-center"
                          >
                            Run ongoing...
                          </button>
                        )}

                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'Delivered')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1"
                        >
                          <CheckCircle size={14} /> Delivered 🎉
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
