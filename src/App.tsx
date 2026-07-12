import { useState, useEffect } from 'react';
import { Search, Filter, HelpCircle, Check, Info, ShoppingBasket, Truck, ShieldCheck, Heart } from 'lucide-react';
import { Product, CartItem, Order, Coupon } from './types';
import { INITIAL_PRODUCTS, INITIAL_COUPONS, CATEGORIES } from './data';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { CartView } from './components/CartView';
import { CheckoutForm } from './components/CheckoutForm';
import { OrderTracker } from './components/OrderTracker';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  // --- 1. PERSISTENT STORAGE INITIALIZATIONS ---
  const [products, setProducts] = useState<Product[]>(() => {
    const local = localStorage.getItem('dailygreen_products');
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const local = localStorage.getItem('dailygreen_cart');
    return local ? JSON.parse(local) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const local = localStorage.getItem('dailygreen_orders');
    return local ? JSON.parse(local) : [];
  });

  // Sync to local storage on changes
  useEffect(() => {
    localStorage.setItem('dailygreen_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('dailygreen_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('dailygreen_orders', JSON.stringify(orders));
  }, [orders]);

  // --- 2. LAYOUT & NAVIGATION STATES ---
  const [activeTab, setActiveTab] = useState<'shop' | 'cart' | 'track' | 'admin'>('shop');
  const [selectedCategory, setSelectedCategory] = useState('All Produce');
  const [searchQuery, setSearchQuery] = useState('');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);

  // --- 3. PRICE & CART CALCULATIONS ---
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);


  const isFreeDelivery = subtotal >= 30 || (appliedCoupon?.code === 'FREEVEG' && subtotal >= 20);
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : 3.99;

  // Coupon Discount calculation
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.code === 'FRESH10' && subtotal >= 15) {
      discount = subtotal * 0.10;
    } else if (appliedCoupon.code === 'VEGLOVE5' && subtotal >= 25) {
      discount = 5.00;
    }
  }
  const total = Math.max(0, subtotal + deliveryFee - discount);

  // --- 4. CART EVENT HANDLERS ---
  const handleAddToCart = (product: Product, quantity: number) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
    } else {
      setCart(prev => prev.map(item => 
        item.product.id === productId 
          ? { ...item, quantity }
          : item
      ));
    }
  };

  // --- 5. COUPON HANDLERS ---
  const handleApplyCoupon = (code: string) => {
    const coupon = INITIAL_COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
    if (!coupon) {
      alert('Invalid Promo Code. Try entering "FRESH10", "VEGLOVE5" or "FREEVEG".');
      return;
    }

    if (subtotal < coupon.minSpend) {
      alert(`The promo code "${coupon.code}" requires a minimum spend of $${coupon.minSpend.toFixed(2)}. Add more fresh vegetables to activate!`);
      return;
    }

    setAppliedCoupon(coupon);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  // --- 6. CHECKOUT & INVENTORY EVENT HANDLERS ---
  const handlePlaceOrder = (details: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    deliveryDate: string;
    deliverySlot: string;
    paymentMethod: 'cod' | 'bank_transfer' | 'card';
    specialNotes: string;
  }) => {
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    
    // Create new order structure
    const newOrder: Order = {
      id: orderId,
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      customerEmail: details.customerEmail,
      deliveryAddress: details.deliveryAddress,
      deliveryDate: details.deliveryDate,
      deliverySlot: details.deliverySlot,
      paymentMethod: details.paymentMethod,
      specialNotes: details.specialNotes,
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        unit: item.product.unit
      })),
      subtotal,
      deliveryFee,
      couponCode: appliedCoupon?.code,
      discount,
      total,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Deduct purchased products from inventory
    setProducts(prevProducts => {
      return prevProducts.map(prod => {
        const orderItem = cart.find(item => item.product.id === prod.id);
        if (orderItem) {
          return { ...prod, stock: Math.max(0, prod.stock - orderItem.quantity) };
        }
        return prod;
      });
    });

    // Update active records
    setOrders(prev => [...prev, newOrder]);
    
    // Clear shopping cart state
    setCart([]);
    setAppliedCoupon(null);
    setShowCheckout(false);

    // Prompt receipt & tracking immediately
    alert(`Order ${orderId} placed successfully! Thank you for buying local organic produce.`);
    setActiveTab('track');
  };

  const handleCancelOrder = (orderId: string) => {
    const orderToCancel = orders.find(o => o.id === orderId);
    if (!orderToCancel) return;

    // Refund stock levels back to active inventory
    setProducts(prevProducts => {
      return prevProducts.map(prod => {
        const returnedItem = orderToCancel.items.find(item => item.productId === prod.id);
        if (returnedItem) {
          return { ...prod, stock: prod.stock + returnedItem.quantity };
        }
        return prod;
      });
    });

    // Mark order status
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' as const } : o));
  };

  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  // --- 7. INVENTORY BACK-OFFICE UTILITIES ---
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const newId = `p${products.length + 1}`;
    const productWithId: Product = {
      ...newProd,
      id: newId
    };
    setProducts(prev => [...prev, productWithId]);
    alert(`"${newProd.name}" added to storefront successfully!`);
  };

  const handleUpdateProduct = (updatedProd: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  const handleResetDatabase = () => {
    localStorage.removeItem('dailygreen_products');
    localStorage.removeItem('dailygreen_cart');
    localStorage.removeItem('dailygreen_orders');
    setProducts(INITIAL_PRODUCTS);
    setCart([]);
    setOrders([]);
    setAppliedCoupon(null);
    setShowCheckout(false);
    setActiveTab('shop');
    alert('Store reset to clean organic defaults.');
  };

  // --- 8. SEARCH & FILTER LOGIC ---
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'All Produce' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOrganic = !organicOnly || product.organic;
    return matchesCategory && matchesSearch && matchesOrganic;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900" id="app-root">
      
      {/* Header and Brand Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // If clicking into cart tab directly, reset checkout layout
          if (tab === 'cart') setShowCheckout(false);
        }}
        cart={cart}
        cartTotal={total}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
      />

      {/* Main Body Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" id="app-main-content">
        
        {/* TAB 1: SHOPPING STOREFRONT */}
        {activeTab === 'shop' && (
          <div className="space-y-8" id="tab-shop-content">
            
            {/* Organic Farm Welcome Banner */}
            <div className="relative bg-emerald-950 text-white rounded-3xl overflow-hidden shadow-md px-6 py-10 sm:p-12 border border-emerald-900 flex flex-col md:flex-row items-center justify-between gap-8" id="welcome-banner">
              {/* Backsplash illustration overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_60%)] pointer-events-none" />
              
              <div className="max-w-xl space-y-4 relative z-10 text-center md:text-left">
                <span className="bg-emerald-800 text-emerald-100 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-emerald-700">
                  100% Organic & Local Sourced
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                  Crisp, Fresh Vegetables <br />
                  <span className="text-emerald-400 italic font-medium">Straight from the Farm</span>
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-md mx-auto md:mx-0">
                  Support family farmers within 50 miles. We deliver zero-plastic, hand-sorted produce harvested at sunrise.
                </p>

                {/* Banner Mini Features */}
                <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-4 text-xs font-semibold text-emerald-200">
                  <div className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-emerald-400" /> Free Delivery over Rs.3000
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-emerald-400" /> Morning & Evening Slots
                  </div>
                </div>
              </div>

              
            </div>

            {/* Catalog Filter Bar */}
            <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4" id="catalog-controls">
              
              {/* Category selector row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-emerald-700" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Browse Harvest</span>
                </div>

                {/* Organic Checkbox */}
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 cursor-pointer bg-slate-50 hover:bg-slate-100 px-4 py-2 rounded-xl border border-slate-100 self-start sm:self-auto select-none transition-colors">
                  <input
                    type="checkbox"
                    checked={organicOnly}
                    onChange={(e) => setOrganicOnly(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                  />
                  Show Only 100% Organic
                </label>
              </div>

              {/* Categories Scroll row */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none" id="categories-scroll">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white shadow shadow-emerald-600/10'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Mobile Search row */}
              <div className="sm:hidden relative" id="mobile-search">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search fresh veggies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Catalog Grid View */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm" id="catalog-empty">
                <ShoppingBasket className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700">No Fresh Produce Matches Your Filter</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Try adjusting your search terms, selecting "All Produce", or disabling the organic-only filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="produce-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    cartItem={cart.find(item => item.product.id === product.id)}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateCartQuantity}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SHOPPING BASKET & CHECKOUT FLOW */}
        {activeTab === 'cart' && (
          <div className="space-y-8" id="tab-cart-content">
            {showCheckout ? (
              /* Split Layout: Cart breakdown left, checkout form right */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Form column */}
                <div className="lg:col-span-7">
                  <CheckoutForm
                    cart={cart}
                    subtotal={subtotal}
                    deliveryFee={deliveryFee}
                    discount={discount}
                    total={total}
                    appliedCoupon={appliedCoupon}
                    onSubmitOrder={handlePlaceOrder}
                    onCancel={() => setShowCheckout(false)}
                  />
                </div>

                {/* Sticky Basket breakdown column */}
                <div className="lg:col-span-5">
                  <div className="sticky top-24 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">
                      Review Basket Items
                    </h3>
                    
                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 pr-1">
                      {cart.map((item) => (
                        <div key={item.product.id} className="py-3 flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2.5">
                            <img 
                              src={item.product.image} 
                              alt={item.product.name} 
                              className="h-10 w-10 object-cover rounded-xl border border-slate-100"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{item.product.name}</p>
                              <p className="text-slate-400 font-semibold">{item.quantity} {item.product.unit} @ Rs.{item.product.price.toFixed(2)}</p>
                            </div>
                          </div>
                          <span className="font-bold text-slate-900 font-mono">Rs.{(item.product.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Produce Subtotal:</span>
                        <span className="font-mono text-slate-800 font-semibold">Rs.{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Fee:</span>
                        {deliveryFee === 0 ? <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full text-[10px]">FREE</span> : <span className="font-mono text-slate-800 font-semibold">${deliveryFee.toFixed(2)}</span>}
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-rose-600 font-bold">
                          <span>Discount:</span>
                          <span className="font-mono">- ${discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-3 border-t border-slate-100 text-sm font-bold text-slate-900">
                        <span>Grand Total:</span>
                        <span className="text-base font-bold">Rs.{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              /* Regular review cart basket view */
              <CartView
                cart={cart}
                appliedCoupon={appliedCoupon}
                onUpdateQuantity={handleUpdateCartQuantity}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={handleRemoveCoupon}
                availableCoupons={INITIAL_COUPONS}
                onProceedToCheckout={() => setShowCheckout(true)}
                showCheckout={showCheckout}
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                discount={discount}
                total={total}
              />
            )}
          </div>
        )}

        {/* TAB 3: ORDER HISTORY & LIVE STATUS TRACKER */}
        {activeTab === 'track' && (
          <div id="tab-track-content">
            <OrderTracker
              orders={orders}
              onCancelOrder={handleCancelOrder}
              onBackToShop={() => setActiveTab('shop')}
            />
          </div>
        )}

        {/* TAB 4: BACK-OFFICE MERCHANT PANEL */}
        {activeTab === 'admin' && (
          <div id="tab-admin-content">
            <AdminPanel
              products={products}
              orders={orders}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onResetDatabase={handleResetDatabase}
            />
          </div>
        )}

      </main>

      {/* Trust Badges footer section */}
      <section className="bg-white border-t border-slate-100 py-12" id="trust-ribbon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center text-slate-600 text-xs sm:text-sm">
          <div className="space-y-3">
            <div className="h-10 w-10 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-700">
              <Truck className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Sunrise Harvest Delivery</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">Veggies picked at dawn and delivered right in time for dinner prep.</p>
          </div>
          <div className="space-y-3">
            <div className="h-10 w-10 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Safe, Contactless Hand-Off</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">Pay Cash on Delivery or simulated Bank Transfer with safe local drivers.</p>
          </div>
          <div className="space-y-3">
            <div className="h-10 w-10 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-700">
              <Heart className="h-5 w-5 fill-emerald-100" />
            </div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Proudly Supporting Local</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">We return 85% of retail revenue back to our regional community growers.</p>
          </div>
        </div>
      </section>

      {/* Humblest micro-credits */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-center text-xs" id="app-footer">
        <p className="uppercase tracking-widest text-[10px] font-bold text-slate-500">© 2026 The Daily Green. Built for Local SME Vegetable Businesses.</p>
      </footer>

    </div>
  );
}
