import React, { useState } from 'react';
import { DollarSign, ListOrdered, ClipboardList, ShieldAlert, Plus, Edit2, Trash2, Check, RefreshCw, X } from 'lucide-react';
import { Product, Order } from '../types';
import { CATEGORIES } from '../data';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onResetDatabase: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onResetDatabase
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'inventory' | 'stats'>('orders');
  
  // New Product Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState(CATEGORIES[1]);
  const [newProdPrice, setNewProdPrice] = useState('1.99');
  const [newProdUnit, setNewProdUnit] = useState<Product['unit']>('kg');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdOrganic, setNewProdOrganic] = useState(true);
  const [newProdStock, setNewProdStock] = useState('50');
  const [newProdBadge, setNewProdBadge] = useState<Product['badge'] | 'None'>('None');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=600&auto=format&fit=crop&q=80');

  // Edit Inline State
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  // 1. STATS CALCULATION
  const completedOrders = orders.filter(o => o.status !== 'cancelled');
  const grossSales = completedOrders.reduce((acc, curr) => acc + curr.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'preparing' || o.status === 'shipping');
  const outOfStockProducts = products.filter(p => p.stock <= 0);
  const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= 10);

  // Form submission handler
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return alert('Name is required');
    const parsedPrice = parseFloat(newProdPrice);
    const parsedStock = parseInt(newProdStock);
    
    if (isNaN(parsedPrice) || parsedPrice <= 0) return alert('Please enter a valid price');
    if (isNaN(parsedStock) || parsedStock < 0) return alert('Please enter a valid stock amount');

    onAddProduct({
      name: newProdName.trim(),
      category: newProdCategory,
      price: parsedPrice,
      unit: newProdUnit,
      description: newProdDesc.trim() || 'No description supplied.',
      organic: newProdOrganic,
      stock: parsedStock,
      badge: newProdBadge === 'None' ? undefined : newProdBadge,
      image: newProdImage || 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=600&auto=format&fit=crop&q=80',
      color: 'bg-stone-50'
    });

    // Reset Form
    setNewProdName('');
    setNewProdDesc('');
    setNewProdPrice('1.99');
    setNewProdStock('50');
    setShowAddForm(false);
  };

  const handleStartEditing = (prod: Product) => {
    setEditingProdId(prod.id);
    setEditPrice(prod.price.toString());
    setEditStock(prod.stock.toString());
  };

  const handleSaveInlineEdit = (prod: Product) => {
    const parsedPrice = parseFloat(editPrice);
    const parsedStock = parseInt(editStock);

    if (isNaN(parsedPrice) || parsedPrice <= 0) return alert('Invalid price');
    if (isNaN(parsedStock) || parsedStock < 0) return alert('Invalid stock level');

    onUpdateProduct({
      ...prod,
      price: parsedPrice,
      stock: parsedStock
    });

    setEditingProdId(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8" id="admin-panel-container">
      
      {/* Admin Panel Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-150 pb-5 gap-4">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Back-Office Suite</span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">Merchant Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Manage vegetable catalogs, track active local deliveries, and monitor shop sales.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset the catalog and coupons back to default farm values?')) {
                onResetDatabase();
              }
            }}
            className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-50 transition-all flex items-center gap-1.5"
            title="Reset Stock to Default"
            id="reset-db-btn"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Stats Quick Grid Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6" id="stats-ribbon">
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Gross Sales</span>
            
          </div>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-1.5">Rs.{grossSales.toFixed(2)}</p>
          <p className="text-[10px] text-emerald-700 font-bold mt-1 uppercase tracking-wider">From {completedOrders.length} orders</p>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Active Deliveries</span>
            <ListOrdered className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-1.5">{pendingOrders.length}</p>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Pending dispatch</p>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Out of Stock</span>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </div>
          <p className={`text-xl sm:text-2xl font-bold tracking-tight mt-1.5 ${outOfStockProducts.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {outOfStockProducts.length}
          </p>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Need immediate restock</p>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Low Stock</span>
            <ClipboardList className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-1.5">{lowStockProducts.length}</p>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Stock ≤ 10 units</p>
        </div>
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex border-b border-slate-100 mb-6 gap-2" id="merchant-subtabs">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`pb-3 px-4 text-xs font-bold uppercase tracking-widest transition-all relative ${
            activeSubTab === 'orders'
              ? 'text-emerald-700 border-b-2 border-emerald-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          Customer Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`pb-3 px-4 text-xs font-bold uppercase tracking-widest transition-all relative ${
            activeSubTab === 'inventory'
              ? 'text-emerald-700 border-b-2 border-emerald-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          Manage Catalog ({products.length})
        </button>
      </div>

      {/* 2. SUBTAB SECTION - ORDERS TRACKER */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4" id="subtab-orders">
          {orders.length === 0 ? (
            <div className="bg-slate-50 p-10 text-center rounded-2xl border border-dashed border-slate-200">
              <ClipboardList className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No Orders Received Yet</p>
              <p className="text-xs text-slate-400 mt-1">As customers add fresh vegetables to their baskets and checkout, orders will pop up here in real-time.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {[...orders].reverse().map((order) => (
                <div 
                  key={order.id} 
                  className="bg-slate-50/50 hover:bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col md:flex-row justify-between gap-4 transition-all"
                  id={`admin-order-${order.id}`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-200/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        {order.id}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                      {/* Live status badge */}
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                        order.status === 'delivered'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                          : order.status === 'cancelled'
                          ? 'bg-rose-50 text-rose-800 border-rose-100'
                          : order.status === 'shipping'
                          ? 'bg-blue-50 text-blue-800 border-blue-150'
                          : 'bg-amber-50 text-amber-800 border-amber-150'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Customer overview */}
                    <div className="text-sm text-slate-700">
                      <p className="font-bold text-slate-900">{order.customerName} <span className="font-semibold text-slate-400">({order.customerPhone})</span></p>
                      <p className="text-xs text-slate-400 mt-0.5">📍 Deliver to: {order.deliveryAddress}</p>
                      <p className="text-xs font-bold text-emerald-800 mt-0.5">📅 Slot: {order.deliveryDate} | {order.deliverySlot}</p>
                    </div>

                    {/* Ordered items listing */}
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-xs text-slate-500 max-w-xl">
                      <span className="font-bold text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Basket Contents</span>
                      <p className="leading-relaxed font-medium text-slate-700">
                        {order.items.map((it, idx) => `${it.name} (${it.quantity} ${it.unit})`).join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="md:text-right flex flex-col justify-between items-start md:items-end gap-3 shrink-0">
                    <div>
                      <span className="text-xs text-slate-400">Subtotal: Rs.{order.subtotal.toFixed(2)}</span>
                      <p className="text-lg font-bold text-slate-900 mt-0.5">Rs.{order.total.toFixed(2)}</p>
                      <span className="text-[9px] bg-slate-200/50 px-2 py-0.5 rounded-full font-bold uppercase text-slate-600 tracking-wider">
                        {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'Card'}
                      </span>
                    </div>

                    {/* Order status dispatcher */}
                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <div className="space-y-1 w-full sm:w-auto">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Change Status:</span>
                        <div className="flex flex-wrap gap-1">
                          {order.status === 'pending' && (
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'preparing')}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                            >
                              Assemble Order
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'shipping')}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                            >
                              Dispatch Driver
                            </button>
                          )}
                          {order.status === 'shipping' && (
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                              className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                            >
                              Arrived & Delivered
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm('Cancel this delivery order? This is irreversible.')) {
                                onUpdateOrderStatus(order.id, 'cancelled');
                              }
                            }}
                            className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. SUBTAB SECTION - INVENTORY CONTROL */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6" id="subtab-inventory">
          
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Live Catalog Management</h3>
            
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm flex items-center gap-1 transition-all"
              id="admin-add-product-toggle"
            >
              {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddForm ? 'Close Editor' : 'Add New Veggie'}
            </button>
          </div>

          {/* Add product form slider */}
          {showAddForm && (
            <form onSubmit={handleCreateProduct} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4" id="add-product-form">
              <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                <h4 className="font-bold text-slate-900 text-sm">Create Fresh Produce Entry</h4>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Produce Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Romaine Lettuce"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Store Category *</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {CATEGORIES.slice(1).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Price (Rs.) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Per Unit *</label>
                    <select
                      value={newProdUnit}
                      onChange={(e) => setNewProdUnit(e.target.value as Product['unit'])}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="kg">kg</option>
                      <option value="pack">pack</option>
                      <option value="piece">piece</option>
                      <option value="bunch">bunch</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Initial Stock Level *</label>
                  <input
                    type="number"
                    required
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Marketing Badge</label>
                  <select
                    value={newProdBadge}
                    onChange={(e) => setNewProdBadge(e.target.value as any)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="None">None</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="New">New Arrival</option>
                    <option value="Seasonal">In Season</option>
                    <option value="Discounted">Discounted</option>
                  </select>
                </div>
                <div className="flex items-center pt-5 pl-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newProdOrganic}
                      onChange={(e) => setNewProdOrganic(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                    />
                    Is 100% Organic?
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Unsplash Photo URL</label>
                <input
                  type="url"
                  placeholder="Paste direct image link"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe freshness, taste profiles, cooking recommendations..."
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow"
                >
                  Publish Produce Entry
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-100" id="inventory-table-container">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                  <th className="p-4">Produce Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Pricing / Unit</th>
                  <th className="p-4">Stock Count</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => {
                  const isEditing = editingProdId === prod.id;
                  const isLow = prod.stock <= 10 && prod.stock > 0;
                  const isOut = prod.stock <= 0;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/30 text-slate-700 bg-white">
                      
                      {/* Name/Specs */}
                      <td className="p-4 flex items-center gap-3">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="h-10 w-10 object-cover rounded-xl border border-slate-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                            {prod.name}
                            {prod.organic && (
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full">Org</span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{prod.description}</p>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4 font-bold text-slate-600">{prod.category}</td>

                      {/* Price input */}
                      <td className="p-4">
                        {isEditing ? (
                          <div className="flex items-center gap-1 w-20">
                            <span className="text-slate-400">Rs.</span>
                            <input
                              type="number"
                              step="0.01"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="w-full p-1 border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                        ) : (
                          <p className="font-bold text-slate-900 font-mono text-sm">Rs.{prod.price.toFixed(2)} <span className="text-[10px] text-slate-400 font-normal">/ {prod.unit}</span></p>
                        )}
                      </td>

                      {/* Stock input */}
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editStock}
                            onChange={(e) => setEditStock(e.target.value)}
                            className="w-16 p-1 border border-slate-200 rounded-lg bg-white"
                          />
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className={`font-bold font-mono ${isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                              {prod.stock}
                            </span>
                            <span className="text-slate-400 text-[10px]">{prod.unit}</span>
                            {isOut && <span className="text-[9px] bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full border border-rose-100 font-bold">Empty</span>}
                            {isLow && <span className="text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-100 font-bold">Low</span>}
                          </div>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveInlineEdit(prod)}
                                className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl transition-colors"
                                title="Save changes"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingProdId(null)}
                                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
                                title="Cancel"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleStartEditing(prod)}
                                className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl"
                                title="Edit Price / Stock"
                                id={`edit-prod-btn-${prod.id}`}
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Remove "${prod.name}" permanently from storefront catalog?`)) {
                                    onDeleteProduct(prod.id);
                                  }
                                }}
                                className="p-2 border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-xl transition-colors"
                                title="Delete Produce"
                                id={`delete-prod-btn-${prod.id}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      

    </div>
  );
};
