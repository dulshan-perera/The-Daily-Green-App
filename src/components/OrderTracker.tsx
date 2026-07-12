import React, { useState } from 'react';
import { Clipboard, Phone, ArrowLeft, Printer, RefreshCw, XCircle, CheckCircle, Truck, PackageCheck, Send } from 'lucide-react';
import { Order } from '../types';

interface OrderTrackerProps {
  orders: Order[];
  onCancelOrder: (orderId: string) => void;
  onBackToShop: () => void;
}

export const OrderTracker: React.FC<OrderTrackerProps> = ({
  orders,
  onCancelOrder,
  onBackToShop
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    orders.length > 0 ? orders[orders.length - 1].id : null
  );

  const activeOrder = orders.find(o => o.id === selectedOrderId);

  // Status step index helper
  const getStepIndex = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 0;
      case 'preparing': return 1;
      case 'shipping': return 2;
      case 'delivered': return 3;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const steps = [
    { title: 'Order Received', desc: 'Awaiting farmer confirmation', icon: Clipboard },
    { title: 'Assembling & Cleaning', desc: 'Gathering fresh produce', icon: RefreshCw },
    { title: 'Out for Delivery', desc: 'Driver en-route to you', icon: Truck },
    { title: 'Arrived Safe', desc: 'Freshly delivered!', icon: PackageCheck }
  ];

  const stepIndex = activeOrder ? getStepIndex(activeOrder.status) : -1;

  // Simulate copying/sending WhatsApp message to grocer
  const handleWhatsAppContact = () => {
    if (!activeOrder) return;
    const itemsText = activeOrder.items
      .map(item => `• ${item.name} (${item.quantity}${item.unit}) - $${(item.price * item.quantity).toFixed(2)}`)
      .join('\n');
    
    const text = `Hi, I placed an order with *The Daily Green*!\n\n*Order ID:* ${activeOrder.id}\n*Customer:* ${activeOrder.customerName}\n*Scheduled:* ${activeOrder.deliveryDate} during ${activeOrder.deliverySlot}\n*Total:* $${activeOrder.total.toFixed(2)}\n\n*Items Ordered:*\n${itemsText}\n\nCan you please provide an update on the status? Thank you!`;
    
    // Simulate opening link or alert
    const urlEncoded = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/15550192834?text=${urlEncoded}`;
    window.open(whatsappUrl, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6" id="order-tracker-container">
      {/* Return to shop button */}
      <button
        onClick={onBackToShop}
        className="mb-6 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 transition-colors uppercase tracking-wider"
        id="tracker-back-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Storefront
      </button>

      {/* Lookup controls */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm mb-6 flex flex-col sm:flex-row items-center gap-4 justify-between" id="tracker-lookup">
        <div className="w-full sm:w-auto">
          <h2 className="text-lg font-bold text-slate-900 leading-snug">Track Your Harvest</h2>
          <p className="text-xs text-slate-400 mt-0.5">Enter your order receipt ID to check live packing & dispatch status.</p>
        </div>
        
        <div className="flex w-full sm:w-auto items-center gap-2">
          <input
            type="text"
            placeholder="e.g. ORD-12345"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 sm:w-48 p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 bg-slate-50 text-slate-800"
          />
          <button
            onClick={() => {
              const matched = orders.find(o => o.id.toLowerCase() === searchQuery.trim().toLowerCase());
              if (matched) {
                setSelectedOrderId(matched.id);
              } else {
                alert('No active order matches this ID. You can select recent orders from the history below.');
              }
            }}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold uppercase tracking-wider shrink-0 transition-colors"
          >
            Track
          </button>
        </div>
      </div>

      {/* Orders selection list if multiple */}
      {orders.length > 1 && (
        <div className="mb-6" id="orders-selection-list">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">My Recent Orders</label>
          <div className="flex flex-wrap gap-2">
            {orders.map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedOrderId(o.id)}
                className={`px-3 py-1.5 text-xs rounded-xl font-bold border transition-all uppercase tracking-wider ${
                  selectedOrderId === o.id
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                {o.id} ({o.status})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tracking results */}
      {activeOrder ? (
        <div className="space-y-6" id="active-tracker-details">
          
          {/* Status Timeline Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-baseline justify-between border-b border-slate-100 pb-4 gap-2">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Live Status Tracker</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Order {activeOrder.id}</h3>
              </div>
              <div className="text-xs text-slate-400">
                Placed on: <span className="font-bold text-slate-800">{new Date(activeOrder.createdAt).toLocaleString()}</span>
              </div>
            </div>

            {activeOrder.status === 'cancelled' ? (
              /* Cancelled notice */
              <div className="my-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3">
                <XCircle className="h-6 w-6 text-rose-600 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-rose-900">Order Cancelled</h4>
                  <p className="text-xs text-rose-700 mt-0.5">This delivery order was cancelled by the customer or shop. No funds have been processed.</p>
                </div>
              </div>
            ) : (
              /* Step-by-step progress layout */
              <div className="my-8">
                {/* Visual Connector bar (Desktop) */}
                <div className="relative hidden md:block">
                  <div className="absolute top-1/2 left-8 right-8 h-1 bg-slate-100 -translate-y-1/2 z-0 rounded" />
                  <div 
                    className="absolute top-1/2 left-8 h-1 bg-emerald-600 -translate-y-1/2 z-0 rounded transition-all duration-500" 
                    style={{ width: `${(stepIndex / 3) * 100}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4 relative z-10">
                  {steps.map((step, idx) => {
                    const isCompleted = idx <= stepIndex;
                    const isCurrent = idx === stepIndex;
                    const StepIcon = step.icon;

                    return (
                      <div key={idx} className="flex md:flex-col items-center gap-4 md:text-center">
                        {/* Node Bubble */}
                        <div 
                          className={`h-12 w-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 shrink-0 ${
                            isCompleted 
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/15' 
                              : isCurrent
                              ? 'bg-white border-emerald-500 text-emerald-600 shadow'
                              : 'bg-white border-slate-200 text-slate-300'
                          }`}
                        >
                          <StepIcon className="h-5 w-5" />
                        </div>

                        {/* Node texts */}
                        <div>
                          <h4 className={`text-sm font-bold ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5 max-w-[150px] md:mx-auto">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick action triggers */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3 justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleWhatsAppContact}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors uppercase tracking-wider shadow-sm"
                >
                  <Send className="h-3.5 w-3.5" />
                  WhatsApp Direct Contact
                </button>
                <button
                  onClick={handlePrint}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all uppercase tracking-wider bg-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Invoice
                </button>
              </div>

              {activeOrder.status === 'pending' && (
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to cancel this fresh delivery?')) {
                      onCancelOrder(activeOrder.id);
                    }
                  }}
                  className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors uppercase tracking-wider"
                  id={`btn-cancel-${activeOrder.id}`}
                >
                  Cancel Harvest Delivery
                </button>
              )}
            </div>
          </div>

          {/* Detailed Invoice Breakdown Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm print:border-none print:shadow-none space-y-6" id="invoice-sheet">
            <div className="flex justify-between items-start border-b border-slate-100 pb-5">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">TAX INVOICE</h3>
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">ID: {activeOrder.id}</p>
              </div>
              <div className="text-right">
                <h4 className="font-bold text-slate-800 text-sm">The Daily Green Ltd.</h4>
                <p className="text-xs text-slate-400 mt-0.5">10 Organic Market Rd</p>
                <p className="text-xs text-slate-400">support@thedailygreen.local</p>
              </div>
            </div>

            {/* Split Details columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest mb-1">Customer Details</p>
                <p className="font-bold text-slate-900">{activeOrder.customerName}</p>
                <p className="text-xs text-slate-500">📞 {activeOrder.customerPhone}</p>
                <p className="text-xs text-slate-500">✉️ {activeOrder.customerEmail}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest mb-1">Delivery Schedule</p>
                <p className="font-bold text-slate-900">📍 {activeOrder.deliveryAddress}</p>
                <p className="text-xs text-slate-500">📅 Date: <span className="font-bold text-slate-700">{activeOrder.deliveryDate}</span></p>
                <p className="text-xs text-slate-500">⏰ Slot: <span className="font-bold text-slate-700">{activeOrder.deliverySlot}</span></p>
                {activeOrder.specialNotes && (
                  <p className="text-xs text-amber-800 italic mt-2 bg-amber-50 px-2 py-1 rounded-xl border border-amber-100">
                    " {activeOrder.specialNotes} "
                  </p>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div>
              <table className="w-full text-left text-sm border-collapse" id="invoice-table">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    <th className="py-2.5">Produce Name</th>
                    <th className="py-2.5 text-center">Unit Price</th>
                    <th className="py-2.5 text-center">Qty / Weight</th>
                    <th className="py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {activeOrder.items.map((item, index) => (
                    <tr key={index} className="border-b border-slate-100 text-slate-800 hover:bg-slate-50/20">
                      <td className="py-3 font-bold">{item.name}</td>
                      <td className="py-3 text-center font-mono text-xs text-slate-500">${item.price.toFixed(2)}</td>
                      <td className="py-3 text-center font-bold">
                        {item.quantity} <span className="text-xs text-slate-400 font-normal">{item.unit}</span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold">${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Receipt Summary Totals */}
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <div className="w-full sm:w-72 space-y-2 text-sm text-slate-500">
                <div className="flex justify-between">
                  <span>Produce Subtotal:</span>
                  <span className="font-mono font-bold text-slate-900">${activeOrder.subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Delivery Dispatch:</span>
                  {activeOrder.deliveryFee === 0 ? (
                    <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">FREE</span>
                  ) : (
                    <span className="font-mono font-bold text-slate-900">${activeOrder.deliveryFee.toFixed(2)}</span>
                  )}
                </div>

                {activeOrder.discount > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>Coupon Discount {activeOrder.couponCode ? `(${activeOrder.couponCode})` : ''}:</span>
                    <span className="font-mono">- ${activeOrder.discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-slate-950">
                  <span>Grand Total:</span>
                  <span className="font-bold tracking-tight text-lg text-slate-900">${activeOrder.total.toFixed(2)}</span>
                </div>

                <div className="pt-2 flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-widest">Paid via:</span>
                  <span className="bg-slate-100 font-bold px-2.5 py-0.5 rounded-full text-slate-800 uppercase tracking-widest text-[10px]">
                    {activeOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : activeOrder.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'Credit Card'}
                  </span>
                </div>
              </div>
            </div>

            {/* Friendly Greeting Footer */}
            <div className="pt-6 border-t border-slate-100 text-center text-xs text-slate-400 italic">
              "Picked with care, delivered fresh from our farms right to your family table. Thank you for voting local!"
            </div>

          </div>

        </div>
      ) : (
        /* Empty lookup state */
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm" id="empty-tracker">
          <Clipboard className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Active Receipt Selected</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Place an order on our store, or select a previous order ID to visualize the delivery status.
          </p>
          <button
            onClick={onBackToShop}
            className="mt-4 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-colors"
          >
            Go Shop Fresh Produce
          </button>
        </div>
      )}
    </div>
  );
};
