import React from 'react';
import { ShoppingBag, Search, ClipboardList, ShieldCheck, Leaf } from 'lucide-react';
import { CartItem } from '../types';

interface HeaderProps {
  activeTab: 'shop' | 'cart' | 'track' | 'admin';
  setActiveTab: (tab: 'shop' | 'cart' | 'track' | 'admin') => void;
  cart: CartItem[];
  cartTotal: number;
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cart,
  cartTotal,
  onSearchChange,
  searchQuery
}) => {
  const cartItemCount = cart.reduce((acc, item) => acc + (item.product.unit === 'kg' ? 1 : item.quantity), 0);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setActiveTab('shop')}
            id="header-logo"
          >
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white transition-transform group-hover:scale-105">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-emerald-950 uppercase">
                The Daily Green
              </h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-none">
                SME Local Organic Market
              </p>
            </div>
          </div>

          {/* Navigation - Tablet/Desktop */}
          <nav className="hidden md:flex items-center gap-1" id="desktop-nav">
            <button
              onClick={() => setActiveTab('shop')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                activeTab === 'shop'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
              }`}
              id="nav-btn-shop"
            >
              Shop Produce
            </button>
            <button
              onClick={() => setActiveTab('cart')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm relative transition-all duration-200 ${
                activeTab === 'cart'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
              }`}
              id="nav-btn-cart"
            >
              <span className="flex items-center gap-1.5">
                Cart
                {cart.length > 0 && (
                  <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {cart.length}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('track')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                activeTab === 'track'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
              }`}
              id="nav-btn-track"
            >
              Track Order
            </button>
            <div className="h-4 w-[1px] bg-slate-200 mx-2" />
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-all duration-200 ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200'
              }`}
              id="nav-btn-admin"
            >
              <ShieldCheck className="h-4 w-4" />
              Merchant Portal
            </button>
          </nav>

          {/* Search bar inside header (only visible for shop tab) */}
          {activeTab === 'shop' && (
            <div className="hidden lg:block flex-1 max-w-xs mx-6" id="header-search">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search fresh seasonal produce..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-slate-100 border-none rounded-full py-2.5 px-6 text-sm focus:ring-2 focus:ring-emerald-500/20 transition-all outline-none"
                />
                <Search className="absolute right-4 top-3 text-slate-400 h-4.5 w-4.5" />
              </div>
            </div>
          )}

          {/* Action Area (Cart quick summary) */}
          <div className="flex items-center gap-4 sm:gap-6" id="header-actions">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Your Cart</span>
              <span className="text-sm font-bold text-emerald-700">Rs.{cartTotal.toFixed(2)}</span>
            </div>
            <button
              onClick={() => setActiveTab('cart')}
              className="relative bg-emerald-50 p-3 rounded-full text-emerald-600 hover:bg-emerald-100 transition-colors flex items-center justify-center"
              id="quick-cart-btn"
            >
              <ShoppingBag className="h-5 w-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {cart.length}
                </span>
              )}
            </button>

            {/* Merchant Access for mobile */}
            <button
              onClick={() => setActiveTab('admin')}
              className="md:hidden p-3 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-full bg-white hover:bg-slate-50 flex items-center justify-center"
              title="Merchant Portal"
              id="mobile-admin-btn"
            >
              <ShieldCheck className="h-5 w-5" />
            </button>
          </div>

        </div>

        {/* Mobile Sub-Navigation Row */}
        <div className="flex md:hidden items-center justify-around border-t border-slate-100 py-2.5 gap-1 text-xs font-bold" id="mobile-nav">
          <button
            onClick={() => setActiveTab('shop')}
            className={`flex-1 py-1.5 text-center rounded-xl transition-all ${
              activeTab === 'shop' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
            }`}
          >
            Shop
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-1.5 text-center rounded-xl relative transition-all ${
              activeTab === 'cart' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
            }`}
          >
            Cart {cart.length > 0 && `(${cart.length})`}
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`flex-1 py-1.5 text-center rounded-xl transition-all ${
              activeTab === 'track' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
            }`}
          >
            Track Order
          </button>
        </div>

      </div>
    </header>
  );
};
