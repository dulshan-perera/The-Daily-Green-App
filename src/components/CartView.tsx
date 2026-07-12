import React, { useState } from 'react';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingCart, Info, Check } from 'lucide-react';
import { CartItem, Coupon } from '../types';

interface CartViewProps {
  cart: CartItem[];
  appliedCoupon: Coupon | null;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  availableCoupons: Coupon[];
  onProceedToCheckout: () => void;
  showCheckout: boolean;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
}

export const CartView: React.FC<CartViewProps> = ({
  cart,
  appliedCoupon,
  onUpdateQuantity,
  onApplyCoupon,
  onRemoveCoupon,
  availableCoupons,
  onProceedToCheckout,
  showCheckout,
  subtotal,
  deliveryFee,
  discount,
  total
}) => {
  const [couponCodeInput, setCouponCodeInput] = useState('');

  const handleApplyClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    onApplyCoupon(couponCodeInput.trim().toUpperCase());
    setCouponCodeInput('');
  };

  // Smart advice messages to raise basket values
  const getSmartAdvice = () => {
    if (cart.length === 0) return null;
    

    if (subtotal < 3000 && (!appliedCoupon || appliedCoupon.code !== 'FREEVEG')) {
      const remaining = 3000 - subtotal;
      return {
        type: 'delivery',
        text: `Add just Rs.${remaining.toFixed(2)} more of fresh produce to qualify for FREE Delivery!`,
        targetCode: 'FREEVEG'
      };
    }

    if (appliedCoupon) {
      return {
        type: 'success',
        text: `Awesome! Coupon "${appliedCoupon.code}" applied successfully. Saved Rs.${discount.toFixed(2)}!`,
        targetCode: appliedCoupon.code
      };
    }

    return null;
  };

  const advice = getSmartAdvice();

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center max-w-lg mx-auto shadow-sm" id="cart-empty-view">
        <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
          <ShoppingCart className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold tracking-tight text-slate-900">Your Basket is Empty</h3>
        <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
          Looks like you haven't selected any farm-fresh organic veggies yet. Return to the storefront catalog to assemble your daily basket.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="cart-view-grid">
      
      {/* 1. CART ITEMS LIST (Left Column) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-2">
            Shopping List Summary
            <span className="text-[10px] bg-slate-100 text-slate-500 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
              {cart.length} items
            </span>
          </h3>

          <div className="divide-y divide-slate-100" id="cart-items-scroller">
            {cart.map((item) => {
              const { id, name, price, unit, image, stock } = item.product;
              const defaultStep = unit === 'kg' ? 0.5 : 1;

              return (
                <div key={id} className="py-4 sm:py-6 flex items-center gap-3 sm:gap-4 justify-between" id={`cart-row-${id}`}>
                  {/* Image and basic info */}
                  <div className="flex items-center gap-3 sm:gap-4">
                    <img
                      src={image}
                      alt={name}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 sm:h-16 sm:w-16 object-cover rounded-2xl border border-slate-100 shrink-0"
                    />
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-800 leading-snug">{name}</h4>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">Rs.{price.toFixed(2)} / {unit}</p>
                    </div>
                  </div>

                  {/* Quantity controls & dynamic totals */}
                  <div className="flex items-center gap-3 sm:gap-5">
                    
                    {/* Stepper buttons */}
                    <div className="flex items-center bg-slate-50 border border-slate-100 rounded-xl p-1">
                      <button
                        onClick={() => {
                          const newQty = item.quantity - defaultStep;
                          onUpdateQuantity(id, newQty <= 0 ? 0 : newQty);
                        }}
                        className="p-1 bg-white hover:bg-slate-200 text-slate-600 hover:text-slate-950 rounded-lg shadow-sm transition-all active:scale-95"
                        title="Reduce"
                        id={`cart-dec-${id}`}
                      >
                        <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </button>
                      
                      <span className="text-xs font-bold text-slate-700 w-12 text-center select-none">
                        {item.quantity} <span className="text-[10px] font-normal text-slate-400">{unit}</span>
                      </span>

                      <button
                        onClick={() => onUpdateQuantity(id, Math.min(stock, item.quantity + defaultStep))}
                        disabled={item.quantity >= stock}
                        className="p-1 bg-white hover:bg-slate-200 text-slate-600 hover:text-slate-950 disabled:opacity-35 rounded-lg shadow-sm transition-all active:scale-95"
                        title="Increase"
                        id={`cart-inc-${id}`}
                      >
                        <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </button>
                    </div>

                    {/* Total & Delete Row */}
                    <div className="text-right min-w-[70px]">
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        Rs.{(price * item.quantity).toFixed(2)}
                      </p>
                      
                      <button
                        onClick={() => onUpdateQuantity(id, 0)}
                        className="text-[10px] text-slate-400 hover:text-rose-600 font-bold transition-colors inline-flex items-center gap-0.5 mt-0.5 uppercase tracking-wider"
                        title="Delete from Basket"
                        id={`cart-del-${id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. ORDER CALCULATION & DISCOUNTS (Right Column) */}
      <div className="lg:col-span-5 space-y-4">
        
        {/* Smart Upsell Advice Bar */}
        {advice && (
          <div className={`p-4 rounded-2xl border flex items-start gap-2.5 transition-all duration-300 ${
            advice.type === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-amber-50 border-amber-100 text-amber-800'
          }`} id="cart-advice">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            <p className="text-xs font-bold leading-relaxed">{advice.text}</p>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 border-b border-slate-100 pb-4">
            Receipt Summary
          </h3>

          {/* Pricing ledger */}
          <div className="space-y-4 text-sm text-slate-500">
            <div className="flex justify-between">
              <span>Fresh Produce Subtotal:</span>
              <span className="font-bold text-slate-900">Rs.{subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between items-baseline">
              <div>
                <span>Standard Delivery Dispatch:</span>
                <p className="text-[10px] text-slate-400">Arrives in selected time window</p>
              </div>
              {deliveryFee === 0 ? (
                <span className="text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">FREE</span>
              ) : (
                <span className="font-bold text-slate-900">Rs.{deliveryFee.toFixed(2)}</span>
              )}
            </div>

            {/* Applied Coupon Info row */}
            {appliedCoupon ? (
              <div className="flex justify-between items-center bg-emerald-50 border border-emerald-100 p-3 rounded-2xl text-emerald-800">
                <div className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4 shrink-0 fill-emerald-800/10 text-emerald-600" />
                  <div>
                    <span className="font-mono font-bold text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">{appliedCoupon.code}</span>
                    <p className="text-[10px] text-emerald-700 mt-1 leading-tight">{appliedCoupon.description}</p>
                  </div>
                </div>
                <button
                  onClick={onRemoveCoupon}
                  className="text-xs font-extrabold text-rose-600 hover:text-rose-800 transition-colors px-1 uppercase tracking-wider"
                  title="Remove Coupon"
                  id="btn-remove-coupon"
                >
                  Remove
                </button>
              </div>
            ) : null}

            {discount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Total Savings:</span>
                <span className="font-bold">- Rs.{discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-slate-100 text-base font-bold text-slate-900">
              <span>Grand Total:</span>
              <span className="text-xl font-black text-slate-900">Rs.{total.toFixed(2)}</span>
            </div>
          </div>

          

          {/* Checkout Proceed Trigger */}
          {!showCheckout && (
            <button
              onClick={onProceedToCheckout}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-1.5 uppercase tracking-wide"
              id="proceed-to-checkout-btn"
            >
              Proceed to Delivery Details
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

        </div>
      </div>

    </div>
  );
};
