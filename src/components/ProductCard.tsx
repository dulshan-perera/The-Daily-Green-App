import React, { useState } from 'react';
import { Plus, Minus, ShoppingCart, Leaf } from 'lucide-react';
import { Product, CartItem } from '../types';

interface ProductCardProps {
  product: Product;
  cartItem?: CartItem;
  onAddToCart: (product: Product, quantity: number) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartItem,
  onAddToCart,
  onUpdateQuantity
}) => {
  const { id, name, description, price, unit, image, organic, stock, badge, color } = product;
  
  // Local scratchpad for choosing amount before hitting "Add to Cart" if not in cart yet
  // If unit is kg, default starting increment to 0.5 or 1
  const defaultStep = unit === 'kg' ? 0.5 : 1;
  const [localQty, setLocalQty] = useState<number>(defaultStep);

  const isOutOfStock = stock <= 0;
  const isInCart = !!cartItem;
  
  const handleIncreaseLocal = () => {
    setLocalQty(prev => Math.min(stock, prev + defaultStep));
  };

  const handleDecreaseLocal = () => {
    setLocalQty(prev => Math.max(defaultStep, prev - defaultStep));
  };

  const handleIncreaseCart = () => {
    if (cartItem) {
      const newQty = Math.min(stock, cartItem.quantity + defaultStep);
      onUpdateQuantity(id, newQty);
    }
  };

  const handleDecreaseCart = () => {
    if (cartItem) {
      const newQty = cartItem.quantity - defaultStep;
      if (newQty <= 0) {
        onUpdateQuantity(id, 0); // Removes from cart
      } else {
        onUpdateQuantity(id, newQty);
      }
    }
  };

  const handleAddToCartClick = () => {
    if (isOutOfStock) return;
    onAddToCart(product, localQty);
  };

  // Determine badge colors
  const getBadgeStyles = () => {
    switch (badge) {
      case 'Best Seller':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Seasonal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'New':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Discounted':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-stone-100 text-stone-800 border-stone-200';
    }
  };

  return (
    <div 
      className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group p-4"
      id={`product-card-${id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-slate-50 rounded-2xl mb-4">
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Organic Tag */}
        {organic && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-emerald-700 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm uppercase tracking-wider">
            <Leaf className="h-3 w-3 fill-emerald-100" />
            Organic
          </div>
        )}

        {/* Marketing Badge */}
        {badge && (
          <div className={`absolute top-3 right-3 text-[10px] font-extrabold px-2.5 py-1 rounded-full border shadow-sm uppercase tracking-wider ${getBadgeStyles()}`}>
            {badge}
          </div>
        )}

        {/* Out Of Stock Cover */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white text-slate-950 font-bold text-xs px-4 py-2 rounded-xl shadow-md border border-slate-200 uppercase tracking-wide">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Information Body */}
      <div className="flex-1 flex flex-col px-1">
        <div className="flex-1">
          <span className="text-[10px] uppercase font-extrabold tracking-widest text-emerald-600">
            {product.category}
          </span>
          <h3 className="text-base font-bold text-slate-800 mt-1 leading-snug group-hover:text-emerald-700 transition-colors">
            {name}
          </h3>
          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Pricing & Stock Indicators */}
        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <span className="text-lg font-black text-slate-900">Rs.{price.toFixed(2)}</span>
            <span className="text-xs text-slate-400 font-medium"> / {unit}</span>
          </div>
          
          {/* Stock warnings */}
          {stock > 0 && stock <= 10 ? (
            <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-md font-bold">
              Only {stock} left
            </span>
          ) : stock > 10 ? (
            <span className="text-[10px] text-slate-400 font-medium">
              In Stock ({stock} {unit})
            </span>
          ) : null}
        </div>

        {/* Add to Cart Controls */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          {isInCart ? (
            /* ACTIVE CART CONTROLLER (Product already in Cart) */
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl p-1">
              <button
                onClick={handleDecreaseCart}
                className="p-2 bg-white hover:bg-emerald-100 text-emerald-800 rounded-lg shadow-sm transition-all active:scale-95"
                title="Decrease from Cart"
                id={`btn-dec-cart-${id}`}
              >
                <Minus className="h-4 w-4" />
              </button>
              
              <div className="text-center font-bold text-sm text-emerald-950">
                {cartItem.quantity} <span className="text-xs font-normal text-emerald-800">{unit}</span>
              </div>

              <button
                onClick={handleIncreaseCart}
                disabled={cartItem.quantity >= stock}
                className="p-2 bg-white hover:bg-emerald-100 text-emerald-800 disabled:opacity-40 disabled:hover:bg-white rounded-lg shadow-sm transition-all active:scale-95"
                title="Increase in Cart"
                id={`btn-inc-cart-${id}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            /* PRE-CART SELECTOR & SUBMIT BUTTON */
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-100 rounded-xl p-1">
                <span className="text-xs text-slate-400 font-medium pl-2">Select Amount:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDecreaseLocal}
                    disabled={localQty <= defaultStep}
                    className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg transition-all disabled:opacity-30"
                    id={`btn-dec-local-${id}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-700 w-12 text-center">
                    {localQty} {unit}
                  </span>
                  <button
                    onClick={handleIncreaseLocal}
                    disabled={localQty >= stock}
                    className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg transition-all disabled:opacity-30"
                    id={`btn-inc-local-${id}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCartClick}
                disabled={isOutOfStock}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"
                id={`btn-add-to-cart-${id}`}
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Basket • Rs.{(price * localQty).toFixed(2)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
