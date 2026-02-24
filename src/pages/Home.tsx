import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ShieldCheck, Truck, Clock, Users } from 'lucide-react';
import { motion } from 'motion/react';

const Home = () => {
  const categories = [
    { name: 'Exotic Dates', image: 'https://picsum.photos/seed/dates/800/800', slug: 'exotic-dates' },
    { name: 'Luxury Chocolates', image: 'https://picsum.photos/seed/choco/800/800', slug: 'luxury-chocolates' },
    { name: 'Premium Walnuts', image: 'https://picsum.photos/seed/walnuts/800/800', slug: 'premium-walnuts' },
    { name: 'Mixed Fruits', image: 'https://picsum.photos/seed/mixed/800/800', slug: 'mixed-fruits' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="px-4 md:px-8 pt-4">
        <div className="relative mx-auto max-w-7xl h-[600px] md:h-[700px] rounded-[40px] overflow-hidden">
          <img 
            src="https://picsum.photos/seed/dryfruits/1920/1080" 
            alt="Premium Dry Fruits" 
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent flex flex-col justify-center px-8 md:px-16 text-white space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-4 max-w-2xl"
            >
              <span className="inline-block bg-primary/20 backdrop-blur-md border border-primary/30 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                Harvested with Love
              </span>
              <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight">
                Nature’s Finest, <br />
                <span className="text-primary">Delivered to Your Door</span>
              </h1>
              <p className="text-lg text-zinc-200 max-w-lg">
                Premium Dry Fruits, Luxury Chocolates, and Exotic Dates. Experience the peak of quality, variety, and health in every bite.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link to="/shop" className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 transition-all group">
                  Shop Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/about" className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white px-8 py-4 rounded-full font-bold transition-all">
                  Explore Our Range
                </Link>
              </div>
            </motion.div>

            <div className="absolute bottom-12 left-8 md:left-16 flex flex-wrap gap-6">
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-3xl">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold">Fast Delivery</p>
                  <p className="text-[10px] text-zinc-300">Across the Country</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-3xl">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold">Premium Quality</p>
                  <p className="text-[10px] text-zinc-300">100% Organic Certified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div className="space-y-2">
            <h2 className="text-4xl font-display font-bold">Our Premium Selection</h2>
            <p className="text-zinc-500">Hand-picked from the world's best orchards</p>
          </div>
          <Link to="/categories" className="text-primary font-bold flex items-center gap-1 hover:underline">
            View All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group relative h-80 rounded-[32px] overflow-hidden cursor-pointer"
            >
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8">
                <h3 className="text-white text-2xl font-display font-bold">{cat.name}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-10 rounded-[40px] shadow-sm border border-zinc-100 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Average Rating</p>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-1 rounded-full">+12% YoY</span>
            </div>
            <h3 className="text-5xl font-display font-bold">4.8/5</h3>
            <div className="flex gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-5 h-5 fill-current" />)}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[40px] shadow-sm border border-zinc-100 space-y-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Happy Customers</p>
            <h3 className="text-5xl font-display font-bold">50,000+</h3>
            <p className="text-zinc-500 text-sm">Verified purchases worldwide</p>
            <div className="flex -space-x-3 pt-2">
              {[1, 2, 3, 4].map(i => (
                <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
              ))}
              <div className="w-10 h-10 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">+10k</div>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[40px] shadow-sm border border-zinc-100 space-y-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Freshness Promise</p>
            <h3 className="text-5xl font-display font-bold">24H</h3>
            <p className="text-zinc-500 text-sm">Processing within 24 hours</p>
            <div className="w-12 h-12 bg-sage rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
