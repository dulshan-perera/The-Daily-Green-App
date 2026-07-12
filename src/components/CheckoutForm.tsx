import React, { useState } from 'react';
import { Calendar, Clock, CreditCard, Banknote, Landmark, Check, ShoppingBag, ShieldAlert } from 'lucide-react';
import { Order, CartItem, Coupon } from '../types';

interface CheckoutFormProps {
  cart: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
  onSubmitOrder: (orderDetails: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    deliveryDate: string;
    deliverySlot: string;
    paymentMethod: 'cod' | 'bank_transfer' | 'card';
    specialNotes: string;
  }) => void;
  onCancel: () => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  cart,
  subtotal,
  deliveryFee,
  discount,
  total,
  appliedCoupon,
  onSubmitOrder,
  onCancel
}) => {
  // Tomorrow's date helper as default delivery date
  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowString());
  const [deliverySlot, setDeliverySlot] = useState('Morning (8 AM - 12 PM)');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'card'>('cod');
  const [specialNotes, setSpecialNotes] = useState('');
  
  // Card payment simulation states
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!customerName.trim()) errors.customerName = 'Please enter your name';
    if (!customerPhone.trim()) {
      errors.customerPhone = 'Phone number is required for delivery notifications';
    } else if (!/^\+?[0-9\s-]{8,15}$/.test(customerPhone.trim())) {
      errors.customerPhone = 'Please enter a valid phone number';
    }
    if (!customerEmail.trim()) {
      errors.customerEmail = 'Email address is required for receipts';
    } else if (!/\S+@\S+\.\S+/.test(customerEmail)) {
      errors.customerEmail = 'Please enter a valid email';
    }
    if (!deliveryAddress.trim()) errors.deliveryAddress = 'Please enter your full delivery address';
    if (!deliveryDate) errors.deliveryDate = 'Please select a delivery date';

    if (paymentMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 15) {
        errors.cardNumber = 'Enter a valid 15 or 16-digit card number';
      }
      if (!cardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        errors.cardExpiry = 'Enter expiry date (MM/YY)';
      }
      if (!cardCvv.trim() || cardCvv.length < 3) {
        errors.cardCvv = 'Enter CVV (3-4 digits)';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmitOrder({
        customerName,
        customerPhone,
        customerEmail,
        deliveryAddress,
        deliveryDate,
        deliverySlot,
        paymentMethod,
        specialNotes
      });
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm" id="checkout-form-container">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2 mb-2">
        <ShoppingBag className="h-5.5 w-5.5 text-emerald-600" />
        Delivery & Checkout Details
      </h2>
      <p className="text-xs text-slate-400 mb-6">
        Complete your details below to place your order with our organic vegetable store. We deliver fresh produce daily.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6" id="checkout-form">
        
        {/* Step 1: Customer Contact Info */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700 border-b border-slate-200/50 pb-2">
            1. Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="Saman Perera"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border bg-white ${
                  formErrors.customerName ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                id="checkout-name"
              />
              {formErrors.customerName && <p className="text-[11px] text-rose-600 mt-1">{formErrors.customerName}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Phone Number (For Delivery Alerts) *</label>
              <input
                type="tel"
                placeholder="+94 (777) 123-106"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border bg-white ${
                  formErrors.customerPhone ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                id="checkout-phone"
              />
              {formErrors.customerPhone && <p className="text-[11px] text-rose-600 mt-1">{formErrors.customerPhone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Email Address (For Order Receipts) *</label>
            <input
              type="email"
              placeholder="saman@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className={`w-full p-3 text-sm rounded-xl border bg-white ${
                formErrors.customerEmail ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
              } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
              id="checkout-email"
            />
            {formErrors.customerEmail && <p className="text-[11px] text-rose-600 mt-1">{formErrors.customerEmail}</p>}
          </div>
        </div>

        {/* Step 2: Shipping / Delivery details */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700 border-b border-slate-200/50 pb-2">
            2. Delivery Schedule & Address
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Delivery Address *</label>
            <textarea
              rows={3}
              placeholder="105/1A, Rosmid Place, Colombo."
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className={`w-full p-3 text-sm rounded-xl border bg-white ${
                formErrors.deliveryAddress ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
              } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
              id="checkout-address"
            />
            {formErrors.deliveryAddress && <p className="text-[11px] text-rose-600 mt-1">{formErrors.deliveryAddress}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Requested Delivery Date *
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border bg-white ${
                  formErrors.deliveryDate ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                id="checkout-date"
              />
              {formErrors.deliveryDate && <p className="text-[11px] text-rose-600 mt-1">{formErrors.deliveryDate}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Delivery Time Window *
              </label>
              <select
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="w-full p-3 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                id="checkout-slot"
              >
                <option value="Morning (8 AM - 12 PM)">Morning Slot (8 AM - 12 PM)</option>
                <option value="Afternoon (1 PM - 5 PM)">Afternoon Slot (1 PM - 5 PM)</option>
                <option value="Evening (6 PM - 9 PM)">Evening Slot (6 PM - 9 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Special Driver Instructions (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Leave with security desk, Ring bell 2B, or Keep in shade box"
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              className="w-full p-3 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              id="checkout-notes"
            />
          </div>
        </div>

        {/* Step 3: Payment Selection */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700 border-b border-slate-200/50 pb-2">
            3. Payment Method
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Cash on Delivery */}
            <div
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border-2 flex flex-col gap-2 cursor-pointer transition-all duration-200 ${
                paymentMethod === 'cod'
                  ? 'border-emerald-600 bg-emerald-50/50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
              id="pay-cod"
            >
              <div className="flex items-center justify-between">
                <Banknote className="h-5 w-5 text-emerald-600" />
                {paymentMethod === 'cod' && (
                  <div className="h-4 w-4 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Cash on Delivery</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Pay cash upon organic receipt</p>
              </div>
            </div>

            {/* Bank Transfer */}
            <div
              onClick={() => setPaymentMethod('bank_transfer')}
              className={`p-4 rounded-2xl border-2 flex flex-col gap-2 cursor-pointer transition-all duration-200 ${
                paymentMethod === 'bank_transfer'
                  ? 'border-emerald-600 bg-emerald-50/50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
              id="pay-bank"
            >
              <div className="flex items-center justify-between">
                <Landmark className="h-5 w-5 text-emerald-600" />
                {paymentMethod === 'bank_transfer' && (
                  <div className="h-4 w-4 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Bank Transfer</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Pay via secure manual transfer</p>
              </div>
            </div>

            {/* Card Simulation */}
            <div
              onClick={() => setPaymentMethod('card')}
              className={`p-4 rounded-2xl border-2 flex flex-col gap-2 cursor-pointer transition-all duration-200 ${
                paymentMethod === 'card'
                  ? 'border-emerald-600 bg-emerald-50/50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
              id="pay-card"
            >
              <div className="flex items-center justify-between">
                <CreditCard className="h-5 w-5 text-emerald-600" />
                {paymentMethod === 'card' && (
                  <div className="h-4 w-4 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Credit / Debit Card</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Simulated secure processor</p>
              </div>
            </div>
          </div>

          {/* Bank details preview */}
          {paymentMethod === 'bank_transfer' && (
            <div className="mt-3 bg-white p-4 rounded-2xl border border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-bold text-slate-800 mb-1">Direct Bank Transfer details:</p>
              <p><span className="font-semibold text-slate-700">Bank Name:</span> Example National Bank</p>
              <p><span className="font-semibold text-slate-700">Account Number:</span> 1099-4829-0129</p>
              <p><span className="font-semibold text-slate-700">Routing Transit:</span> 021000021</p>
              <p className="text-[10px] text-emerald-700 font-bold mt-1.5 leading-normal">
                * Please transfer the exact order amount and use your full name as the reference.
              </p>
            </div>
          )}

          {/* Card Simulation details */}
          {paymentMethod === 'card' && (
            <div className="mt-3 bg-white p-4 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-[10px] text-amber-800 font-bold uppercase tracking-wide">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Demo Mode: Do not enter actual card details.</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Card Number</label>
                <input
                  type="text"
                  maxLength={19}
                  placeholder="4111 2222 3333 4444"
                  value={cardNumber}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
                    setCardNumber(formatted);
                  }}
                  className={`w-full p-2.5 text-xs rounded-xl border bg-white ${
                    formErrors.cardNumber ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                />
                {formErrors.cardNumber && <p className="text-[10px] text-rose-600 mt-0.5">{formErrors.cardNumber}</p>}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Expiry Date</label>
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="12/28"
                    value={cardExpiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length > 2) {
                        val = val.substring(0, 2) + '/' + val.substring(2, 4);
                      }
                      setCardExpiry(val);
                    }}
                    className={`w-full p-2.5 text-xs rounded-xl border bg-white ${
                      formErrors.cardExpiry ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                    } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                  />
                  {formErrors.cardExpiry && <p className="text-[10px] text-rose-600 mt-0.5">{formErrors.cardExpiry}</p>}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="***"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    className={`w-full p-2.5 text-xs rounded-xl border bg-white ${
                      formErrors.cardCvv ? 'border-rose-400 bg-rose-50/10' : 'border-slate-200'
                    } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                  />
                  {formErrors.cardCvv && <p className="text-[10px] text-rose-600 mt-0.5">{formErrors.cardCvv}</p>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action button row */}
        <div className="flex flex-col-reverse sm:flex-row items-center gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors duration-200 text-sm text-center uppercase tracking-wider"
            id="btn-cancel-checkout"
          >
            Review Basket
          </button>
          
          <button
            type="submit"
            className="w-full sm:flex-1 py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-colors duration-200 text-sm text-center uppercase tracking-wider"
            id="btn-place-order"
          >
            Place Delivery Order (Rs.{total.toFixed(2)})
          </button>
        </div>
      </form>
    </div>
  );
};
