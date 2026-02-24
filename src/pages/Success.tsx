import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Order } from '../types';
import { CheckCircle2, ArrowRight, Download, MapPin, Phone, Mail } from 'lucide-react';
import { motion } from 'motion/react';

const Success = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      try {
        const docRef = doc(db, 'orders', orderId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="px-4 md:px-8 max-w-3xl mx-auto py-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[40px] overflow-hidden shadow-2xl border border-zinc-100"
      >
        <div className="bg-gradient-to-br from-primary/20 via-primary/5 to-white p-12 flex flex-col items-center text-center space-y-6 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-10 left-10 w-8 h-8 bg-primary/10 rounded-lg rotate-12" />
          <div className="absolute top-20 right-10 w-6 h-6 bg-primary/20 rounded-full" />
          <div className="absolute bottom-10 left-20 w-4 h-4 bg-primary/30 rounded-sm -rotate-45" />

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 12 }}
            className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30"
          >
            <CheckCircle2 className="w-12 h-12" />
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-bold">Payment Successful!</h1>
            <p className="text-zinc-500 max-w-md mx-auto">
              Great choice! Your order of premium dry fruits and nuts is being prepared with care.
            </p>
          </div>
        </div>

        <div className="p-8 md:p-12 space-y-10">
          <div className="bg-sage/50 rounded-3xl p-8 space-y-4 border border-zinc-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400 font-bold uppercase tracking-widest">Order ID</span>
              <span className="font-bold">#AND-{order?.orderId?.slice(-6) || '982341'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400 font-bold uppercase tracking-widest">Estimated Delivery</span>
              <span className="font-bold flex items-center gap-2">
                <div className="w-4 h-4 bg-primary/20 rounded flex items-center justify-center">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                </div>
                Oct 24, 2023
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400 font-bold uppercase tracking-widest">Payment Status</span>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                Paid via UPI
              </span>
            </div>
          </div>

          {/* Map Placeholder */}
          <div className="relative h-48 rounded-3xl overflow-hidden bg-zinc-100 border border-zinc-200">
            <img 
              src="https://picsum.photos/seed/map/800/400" 
              alt="Tracking Map" 
              className="w-full h-full object-cover opacity-50 grayscale"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <MapPin className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest mt-2">Tracking Active</p>
              <p className="text-lg font-display font-bold">Mumbai</p>
            </div>
          </div>

          <div className="space-y-4">
            <Link 
              to="/shop"
              className="w-full bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
            >
              Continue Shopping <ArrowRight className="w-5 h-5" />
            </Link>
            <button className="w-full bg-white border border-zinc-200 hover:bg-sage text-zinc-800 px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all">
              <Download className="w-5 h-5" /> Download Invoice
            </button>
          </div>

          <div className="text-center">
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">
              Need help with your order? <Link to="/contact" className="text-primary hover:underline">Contact Support</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Success;
