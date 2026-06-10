import { Product } from '../types';
import { X, ShoppingCart, Star, HelpCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  cartQuantity: number;
  onAddToCart: (p: Product) => void;
  onUpdateCart: (p: Product, qty: number) => void;
  onBuyNow: (p: Product) => void;
}

export function ProductDetailsModal({
  product,
  onClose,
  cartQuantity,
  onAddToCart,
  onUpdateCart,
  onBuyNow,
}: ProductDetailsModalProps) {
  if (!product) return null;

  const discountAmount = product.originalPrice ? product.originalPrice - product.price : 0;
  const discountPercent = product.originalPrice
    ? Math.round((discountAmount / product.originalPrice) * 100)
    : 0;

  return (
    <div
      id="product-details-modal-overlay"
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        id="product-details-modal-box"
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="close-product-modal"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all border border-gray-100 shadow-md cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image */}
          <div className="relative bg-gray-50 flex items-center justify-center p-6 min-h-[300px]">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-64 object-cover rounded-2xl shadow-sm"
              referrerPolicy="no-referrer"
            />
            {discountPercent > 0 && (
              <span className="absolute top-6 left-6 bg-red-600 text-white text-xs font-mono font-bold px-3 py-1 rounded-lg shadow-sm">
                SAVE {discountPercent}%
              </span>
            )}
            {product.isOrganic && (
              <span className="absolute bottom-6 left-6 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-lg shadow-sm">
                100% Fresh & Organic
              </span>
            )}
          </div>

          {/* Product Info */}
          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-50 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-md">
                  Category: {product.category.replace('-', ' ').toUpperCase()}
                </span>
                <div className="flex items-center gap-0.5 text-amber-500">
                  <Star className="fill-amber-500" size={14} />
                  <span className="text-sm font-bold text-gray-700">{product.rating}</span>
                </div>
              </div>

              {/* Bilingual Names */}
              <h2 className="text-xl md:text-2xl font-black text-gray-900 leading-tight">
                {product.name}
              </h2>
              <p className="text-lg font-bold text-red-600 font-mono mt-1">
                {product.bengaliName || 'তাজা সামগ্রী'}
              </p>

              {/* Price / Unit */}
              <div className="flex items-baseline gap-2 mt-4 mb-4">
                <span className="text-2xl font-black text-gray-900 font-mono">
                  Price: ₹{product.price}
                </span>
                <span className="text-gray-500 text-sm font-semibold">/ {product.unit}</span>
                {product.originalPrice && (
                  <span className="text-md text-gray-400 line-through ml-2 font-mono">
                    ₹{product.originalPrice}
                  </span>
                )}
              </div>

              {/* Stock Status */}
              <div className="mb-4">
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md font-bold">
                    <CheckCircle2 size={14} /> Sourced Daily - In Stock ({product.stock} units available)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-red-700 bg-red-50 px-2.5 py-1 rounded-md font-bold">
                    Currently Sold Out (Fresh Batch coming in 8:00 AM)
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-600 text-xs md:text-sm leading-relaxed mb-6">
                {product.description || 'Sourced fresh on the day, clean prepped, vacuum sealed, and shipped immediately via chilled container trucks to keep active nutrients intact.'}
              </p>

              {/* Quick Delivery Tag */}
              <div className="bg-blue-50/50 rounded-xl p-3 mb-6 border border-blue-100 flex gap-2.5 items-start">
                <ShieldCheck className="text-blue-700 shrink-0 mt-0.5" size={18} />
                <div className="text-xs">
                  <p className="font-bold text-blue-900">Jadavpur & Kolkata Delivery Area Only</p>
                  <p className="text-gray-600 mt-0.5 font-medium">Free delivery on orders above ₹500. Sourced fresh and delivered same day.</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-gray-100 pt-4 mt-auto">
              {product.stock === 0 ? (
                <button
                  disabled
                  className="w-full bg-gray-100 text-gray-400 py-3.5 rounded-2xl font-bold text-center cursor-not-allowed"
                >
                  Sold Out
                </button>
              ) : cartQuantity > 0 ? (
                <div className="flex items-center justify-between gap-4 bg-gray-50 rounded-2xl p-2 border border-gray-200">
                  <div className="flex items-center gap-3 pl-2">
                    <span className="text-xs font-bold text-gray-500">In Cart Quantity:</span>
                    <span className="font-mono font-black text-red-600 text-base">{cartQuantity}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      id="details-minus-btn"
                      onClick={() => onUpdateCart(product, cartQuantity - 1)}
                      className="w-10 h-10 flex items-center justify-center bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-red-50 hover:text-red-600 font-bold transition-all cursor-pointer shadow-xs"
                    >
                      -
                    </button>
                    <button
                      id="details-plus-btn"
                      onClick={() => {
                        if (cartQuantity < product.stock) {
                          onUpdateCart(product, cartQuantity + 1);
                        }
                      }}
                      className="w-10 h-10 flex items-center justify-center bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-900 font-bold transition-all cursor-pointer shadow-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <button
                    id="details-add-to-cart"
                    onClick={() => onAddToCart(product)}
                    className="flex-1 bg-blue-900 text-white hover:bg-blue-800 font-bold py-3.5 px-4 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <ShoppingCart size={18} /> Add to Basket
                  </button>
                  <button
                    id="details-buy-now"
                    onClick={() => {
                      onBuyNow(product);
                      onClose();
                    }}
                    className="flex-1 bg-red-600 text-white hover:bg-red-700 font-bold py-3.5 px-4 rounded-2xl transition-all cursor-pointer shadow-sm"
                  >
                    Buy Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
