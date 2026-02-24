import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, CreditCard, Truck, ShieldCheck, MapPin, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [address, setAddress] = useState({
    name: '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });

  const shipping = cartTotal > 100 ? 0 : 5.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const saveOrderToFirestore = async (paymentId: string, orderId: string) => {
    try {
      const orderDoc = await addDoc(collection(db, 'orders'), {
        userId: user?.uid || 'guest',
        items: cart,
        subtotal: cartTotal,
        shipping,
        tax,
        total,
        paymentId,
        orderId,
        paymentStatus: 'paid',
        orderStatus: 'processing',
        address,
        createdAt: serverTimestamp(),
      });

      toast.success('Order placed successfully!');
      clearCart();
      navigate(`/success?orderId=${orderDoc.id}`);
    } catch (error) {
      console.error('Firestore Error:', error);
      toast.error('Failed to save order');
    }
  };

  const handlePayment = async () => {
    if (!address.name || !address.street || !address.city || !address.zip) {
      toast.error('Please fill in all shipping details');
      return;
    }

    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    
    if (!rzpKey || rzpKey === 'rzp_test_placeholder') {
      setLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      await saveOrderToFirestore('demo_payment_' + Date.now(), 'demo_order_' + Date.now());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // 1. Create order on server
      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(total * 80), // Convert to INR for demo
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
        }),
      });

      const orderData = await response.json();

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Anees Nuts & Dryfruits',
        description: 'Premium Dry Fruits Purchase',
        order_id: orderData.id,
        handler: async (response: any) => {
          // 3. Verify payment on server
          const verifyRes = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });

          const verifyData = await verifyRes.json();

          if (verifyData.status === 'success') {
            // 4. Save order to Firestore
            const orderDoc = await addDoc(collection(db, 'orders'), {
              userId: user?.uid || 'guest',
              items: cart,
              subtotal: cartTotal,
              shipping,
              tax,
              total,
              paymentId: response.razorpay_payment_id,
              orderId: orderData.id,
              paymentStatus: 'paid',
              orderStatus: 'processing',
              address,
              createdAt: serverTimestamp(),
            });

            toast.success('Order placed successfully!');
            clearCart();
            navigate(`/success?orderId=${orderDoc.id}`);
          } else {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: address.name,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: '#10b981' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment Error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 md:px-8 max-w-7xl mx-auto py-10 space-y-10">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/cart')} className="p-2 hover:bg-white rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-4xl font-display font-bold">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping Address */}
          <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-display font-bold">Shipping Address</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Full Name</label>
                <input 
                  name="name" value={address.name} onChange={handleInputChange}
                  type="text" placeholder="John Doe" 
                  className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Email Address</label>
                <input 
                  name="email" value={address.email} onChange={handleInputChange}
                  type="email" placeholder="john@example.com" 
                  className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Street Address</label>
                <input 
                  name="street" value={address.street} onChange={handleInputChange}
                  type="text" placeholder="123 Maple Street" 
                  className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">City</label>
                <input 
                  name="city" value={address.city} onChange={handleInputChange}
                  type="text" placeholder="Mumbai" 
                  className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">State</label>
                  <input 
                    name="state" value={address.state} onChange={handleInputChange}
                    type="text" placeholder="MH" 
                    className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Zip Code</label>
                  <input 
                    name="zip" value={address.zip} onChange={handleInputChange}
                    type="text" placeholder="400001" 
                    className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-display font-bold">Payment Method</h2>
            </div>
            <div className="p-6 rounded-3xl border-2 border-primary bg-primary/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg" alt="Razorpay" className="w-8" />
                </div>
                <div>
                  <p className="font-bold">Razorpay Secure</p>
                  <p className="text-xs text-zinc-500">UPI, Cards, Netbanking, Wallets</p>
                </div>
              </div>
              <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center">
                <div className="w-3 h-3 bg-primary rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-2xl font-display font-bold">Review Order</h3>
            
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 no-scrollbar">
              {cart.map(item => (
                <div key={`${item.id}-${item.selectedWeight}`} className="flex gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-sage/30 flex-shrink-0">
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{item.quantity} x {item.selectedWeight}</p>
                    <p className="text-sm font-bold text-primary">${((item.discountPrice || item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 text-sm font-medium pt-4 border-t border-zinc-100">
              <div className="flex justify-between text-zinc-500">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-zinc-100 flex justify-between items-end">
                <span className="text-xl font-display font-bold">Total</span>
                <span className="text-3xl font-bold text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {loading ? 'Processing...' : (
                (!import.meta.env.VITE_RAZORPAY_KEY_ID || import.meta.env.VITE_RAZORPAY_KEY_ID === 'rzp_test_placeholder') 
                ? `PLACE TEST ORDER ($${total.toFixed(2)})` 
                : `PAY $${total.toFixed(2)}`
              )} <ChevronRight className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4" /> PCI DSS Compliant & Secure
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
