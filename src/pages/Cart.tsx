import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, ShieldCheck, Leaf, Truck } from 'lucide-react';
import { motion } from 'motion/react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();

  const shipping = cartTotal > 100 ? 0 : 5.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-6">
        <div className="w-24 h-24 bg-sage rounded-full flex items-center justify-center">
          <ShoppingBag className="w-12 h-12 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-display font-bold">Your cart is empty</h2>
          <p className="text-zinc-500">Looks like you haven't added anything to your cart yet.</p>
        </div>
        <Link to="/shop" className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-full font-bold transition-all shadow-lg shadow-primary/20">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-8 max-w-7xl mx-auto py-10 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-display font-bold">Your Shopping Cart</h1>
        <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
          {cart.length} Items
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {cart.map((item) => (
            <motion.div
              layout
              key={`${item.id}-${item.selectedWeight}`}
              className="bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm flex flex-col sm:flex-row gap-6"
            >
              <div className="w-full sm:w-32 h-32 rounded-2xl overflow-hidden bg-sage/30 flex-shrink-0">
                <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display font-bold text-xl">{item.name}</h3>
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-1">
                      Box: {item.selectedWeight} • Grade A+
                    </p>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id, item.selectedWeight)}
                    className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex justify-between items-end mt-4 sm:mt-0">
                  <div className="flex items-center bg-sage/50 rounded-xl p-1">
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedWeight, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedWeight, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-zinc-400 line-through">${(item.price * item.quantity).toFixed(2)}</p>
                    <p className="text-xl font-bold text-primary">${((item.discountPrice || item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          <div className="bg-primary/5 p-8 rounded-[32px] border border-primary/10 space-y-4">
            <div className="flex items-center gap-3">
              <Truck className="w-6 h-6 text-primary" />
              <h4 className="font-bold">Shipping Estimate</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Country</label>
                <select className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option>United States</option>
                  <option>India</option>
                  <option>United Kingdom</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Zip / Postal Code</label>
                <input type="text" placeholder="10001" className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </div>
            <p className="text-[10px] text-zinc-400 italic">Standard shipping (3-5 days) is $5.99. Free shipping on orders over $100.</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-2xl font-display font-bold">Order Summary</h3>
            
            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between text-zinc-500">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Estimated Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Tax (EST)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-zinc-100 flex justify-between items-end">
                <span className="text-xl font-display font-bold">Total</span>
                <span className="text-3xl font-bold text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
            >
              PROCEED TO CHECKOUT <ArrowRight className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Promo Code</p>
              <div className="flex gap-2">
                <input type="text" placeholder="ANEES20" className="flex-1 bg-sage/50 border border-zinc-100 rounded-xl px-4 py-2 text-sm outline-none" />
                <button className="bg-primary/10 text-primary px-6 py-2 rounded-xl text-sm font-bold hover:bg-primary/20 transition-colors">Apply</button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-[32px] border border-zinc-100 flex flex-col items-center text-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Secure Payment</p>
            </div>
            <div className="bg-white p-6 rounded-[32px] border border-zinc-100 flex flex-col items-center text-center gap-2">
              <Leaf className="w-6 h-6 text-primary" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">100% Organic</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
