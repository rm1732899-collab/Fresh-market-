import { Product } from '../types';
import { ShoppingCart, Star, Heart, CheckCircle2, ChevronRight } from 'lucide-react';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  cartQuantity: number;
  onAddToCart: (p: Product) => void;
  onUpdateCart: (p: Product, qty: number) => void;
  onBuyNow: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
}

export function ProductCard({
  product,
  cartQuantity,
  onAddToCart,
  onUpdateCart,
  onBuyNow,
  onSelectProduct,
  isWishlisted,
  onToggleWishlist
}: ProductCardProps) {
  const discountText = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div
      id={`product-card-${product.id}`}
      className="bg-white rounded-2xl overflow-hidden border border-gray-150 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group h-full relative"
    >
      {/* Discount & Wishlist Badges */}
      <div className="absolute top-3 left-3 z-1 flex flex-col gap-1.5">
        {discountText > 0 && (
          <span className="bg-red-600 text-white text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-md shadow-xs animate-pulse">
            SAVE {discountText}%
          </span>
        )}
        {product.isOrganic && (
          <span className="bg-emerald-600 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-md shadow-xs">
            Desi / Fresh
          </span>
        )}
      </div>

      <button
        id={`wishlist-toggle-${product.id}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product);
        }}
        className="absolute top-3 right-3 z-1 p-1.5 rounded-full bg-white/90 hover:bg-white text-gray-400 hover:text-red-500 transition-all shadow-xs cursor-pointer"
      >
        <Heart size={18} className={isWishlisted ? 'fill-red-500 text-red-500 scale-110' : ''} />
      </button>

      {/* Image Gallery Trigger */}
      <div
        onClick={() => onSelectProduct(product)}
        className="relative pt-[70%] bg-gray-50 overflow-hidden cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
          referrerPolicy="no-referrer"
        />
        {product.stock === 0 ? (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-red-600 text-white font-bold text-xs uppercase px-3 py-1 rounded-full tracking-wider shadow-md">
              Sold Out
            </span>
          </div>
        ) : product.stock <= 5 ? (
          <div className="absolute bottom-2 left-2">
            <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-md animate-bounce">
              Only {product.stock} Left!
            </span>
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Rating & unit */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span className="font-mono bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-bold text-[10px]">
            {product.unit}
          </span>
          <div className="flex items-center gap-0.5 text-amber-500">
            <Star className="fill-amber-500" size={13} />
            <span className="font-bold text-gray-700">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Product Names */}
        <div onClick={() => onSelectProduct(product)} className="cursor-pointer mb-2 group-hover:text-red-600 transition-colors">
          <h3 className="font-bold text-gray-900 leading-snug line-clamp-1 text-sm md:text-base">
            {product.name}
          </h3>
          <p className="text-xs font-semibold text-gray-400 font-mono mt-0.5 line-clamp-1">
            {product.bengaliName || 'তাজা সামগ্রী'}
          </p>
        </div>

        {/* Short description preview */}
        <p className="text-xs text-gray-500 line-clamp-1 mb-3 flex-1">
          {product.description}
        </p>

        {/* Pricing & buy actions block */}
        <div className="pt-3 border-t border-gray-50 mt-auto">
          <div className="flex items-baseline gap-1.5 mb-3">
            <span className="text-lg font-bold text-red-600 font-mono">
              ₹{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through font-mono">
                ₹{product.originalPrice}
              </span>
            )}
          </div>

          {/* Add to Cart button or Quantity Changer */}
          {product.stock === 0 ? (
            <button
              disabled
              className="w-full bg-gray-100 text-gray-400 font-bold py-2.5 rounded-xl cursor-default text-xs flex items-center justify-center gap-1"
            >
              OutOfStock <Star size={14} />
            </button>
          ) : cartQuantity > 0 ? (
            <div className="flex items-center justify-between gap-1.5 bg-red-50 border border-red-200 rounded-xl p-1">
              <button
                id={`cart-decrease-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateCart(product, cartQuantity - 1);
                }}
                className="w-7 h-7 flex items-center justify-center bg-white border border-red-200 rounded-lg text-red-600 hover:bg-red-600 hover:text-white font-bold transition-all cursor-pointer"
              >
                -
              </button>
              <span className="font-mono font-bold text-sm text-red-700">{cartQuantity}</span>
              <button
                id={`cart-increase-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (cartQuantity < product.stock) {
                    onUpdateCart(product, cartQuantity + 1);
                  }
                }}
                className="w-7 h-7 flex items-center justify-center bg-white border border-red-200 rounded-lg text-red-600 hover:bg-red-600 hover:text-white font-bold transition-all cursor-pointer"
              >
                +
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                id={`add-to-cart-btn-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(product);
                }}
                className="bg-blue-900 text-white hover:bg-blue-800 font-bold py-2 rounded-xl text-xs transition-transform duration-150 hover:scale-102 flex items-center justify-center gap-1 cursor-pointer"
              >
                <ShoppingCart size={13} /> Add
              </button>
              <button
                id={`buy-now-btn-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onBuyNow(product);
                }}
                className="bg-red-600 text-white hover:bg-red-700 font-bold py-2 rounded-xl text-xs transition-transform duration-150 hover:scale-102 flex items-center justify-center gap-1 cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
