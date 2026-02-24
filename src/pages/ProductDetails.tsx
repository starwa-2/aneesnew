import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart, ShieldCheck, Truck, RefreshCcw, ChevronRight, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWeight, setSelectedWeight] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'products'), where('slug', '==', slug));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const data = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Product;
          setProduct(data);
          setSelectedWeight(data.weights[0]);
        } else {
          // Mock data for demo if not found
          const mockProduct: Product = {
            id: '1',
            name: 'Premium Medjool Dates',
            slug: 'premium-medjool-dates',
            description: 'Known as the "King of Dates", our Premium Medjool Dates are hand-picked at peak ripeness from the sunny valleys of the Middle East. Naturally sweet, fiber-rich, and incredibly soft with a caramel-like texture.',
            price: 32.00,
            discountPrice: 24.99,
            category: 'Exotic Dates',
            images: [
              'https://picsum.photos/seed/dates1/800/800',
              'https://picsum.photos/seed/dates2/800/800',
              'https://picsum.photos/seed/dates3/800/800'
            ],
            weights: ['250g', '500g', '1kg'],
            stock: 50,
            rating: 4.9,
            reviewsCount: 128,
            nutrition: { calories: '133', protein: '0.9g', fat: '0.2g', carbs: '36g', fiber: '3.2g' },
            createdAt: new Date()
          };
          setProduct(mockProduct);
          setSelectedWeight(mockProduct.weights[0]);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found</div>;

  const handleAddToCart = () => {
    addToCart(product, selectedWeight, quantity);
    toast.success('Added to cart!');
  };

  const handleBuyNow = () => {
    addToCart(product, selectedWeight, quantity);
    navigate('/cart');
  };

  return (
    <div className="px-4 md:px-8 max-w-7xl mx-auto py-10 space-y-16">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest">
        <button onClick={() => navigate('/')} className="hover:text-primary">Home</button>
        <ChevronRight className="w-3 h-3" />
        <button onClick={() => navigate('/shop')} className="hover:text-primary">Shop</button>
        <ChevronRight className="w-3 h-3" />
        <span className="text-zinc-800">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Image Gallery */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-[40px] overflow-hidden bg-white shadow-xl border border-zinc-100"
          >
            <img 
              src={product.images[activeImage]} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <div className="flex gap-4">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(idx)}
                className={`w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                  activeImage === idx ? 'border-primary shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Info Section */}
        <div className="space-y-8">
          <div className="space-y-4">
            <span className="inline-block bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              Premium Collection
            </span>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight">{product.name}</h1>
            <div className="flex items-center gap-4">
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <span className="text-sm text-zinc-500 font-medium">({product.reviewsCount} customer reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-4">
            {product.discountPrice ? (
              <>
                <span className="text-4xl font-bold text-zinc-900">${product.discountPrice.toFixed(2)}</span>
                <span className="text-xl text-zinc-400 line-through">${product.price.toFixed(2)}</span>
                <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">
                  {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                </span>
              </>
            ) : (
              <span className="text-4xl font-bold text-zinc-900">${product.price.toFixed(2)}</span>
            )}
          </div>

          <p className="text-zinc-600 leading-relaxed">
            {product.description}
          </p>

          <div className="space-y-6 pt-4">
            <div className="space-y-3">
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Select Weight</p>
              <div className="flex flex-wrap gap-3">
                {product.weights.map(w => (
                  <button
                    key={w}
                    onClick={() => setSelectedWeight(w)}
                    className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all border ${
                      selectedWeight === w 
                        ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                        : 'bg-white border-zinc-200 text-zinc-600 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center bg-white border border-zinc-200 rounded-2xl p-1">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-sage rounded-xl transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-sage rounded-xl transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex-1 flex gap-4">
                <button 
                  onClick={handleAddToCart}
                  className="flex-1 bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
                >
                  <ShoppingCart className="w-5 h-5" /> Add to Cart
                </button>
                <button 
                  onClick={handleBuyNow}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white px-8 py-4 rounded-2xl font-bold transition-all"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-zinc-100">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 bg-sage rounded-full flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Secure Payment</p>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 bg-sage rounded-full flex items-center justify-center">
                <Truck className="w-5 h-5 text-primary" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Fast Shipping</p>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 bg-sage rounded-full flex items-center justify-center">
                <RefreshCcw className="w-5 h-5 text-primary" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Easy Returns</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs / Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-16 border-t border-zinc-100">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-display font-bold flex items-center gap-2">
              <div className="w-2 h-8 bg-primary rounded-full" /> Detailed Description
            </h3>
            <p className="text-zinc-600 leading-relaxed">
              Our dates are 100% natural, with no added sugar or preservatives. They are a powerhouse of energy, packed with essential minerals like potassium and magnesium. Perfect as a quick snack, pre-workout energy boost, or a natural sweetener in your favorite recipes.
            </p>
            <ul className="space-y-3 text-zinc-600">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> Hand-harvested to ensure premium quality</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> Non-GMO and naturally gluten-free</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> High fiber content for healthy digestion</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> Vacuum-sealed packaging for maximum freshness</li>
            </ul>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-display font-bold flex items-center gap-2">
                <div className="w-2 h-8 bg-primary rounded-full" /> Customer Reviews
              </h3>
              <button className="text-primary font-bold text-sm hover:underline">Write a Review</button>
            </div>
            <div className="space-y-6">
              {[
                { name: 'Sarah Miller', rating: 5, comment: 'Best Medjool dates I\'ve ever had. They are so plump and soft, almost like eating candy but healthy! Will definitely buy the 1kg pack next time.' },
                { name: 'James K.', rating: 5, comment: 'Very good quality. Fast shipping. A bit pricey but worth it for the premium taste and freshness.' }
              ].map((rev, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                        {rev.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{rev.name}</p>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Verified Purchaser</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map(star => <Star key={star} className={`w-3 h-3 ${star <= rev.rating ? 'fill-current' : ''}`} />)}
                    </div>
                  </div>
                  <p className="text-sm text-zinc-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-6">
            <h3 className="text-xl font-display font-bold">Nutritional Facts</h3>
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Serving size: 2 dates (48g)</p>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b-2 border-zinc-900 pb-1">
                <span className="text-2xl font-bold">Calories</span>
                <span className="text-3xl font-bold">{product.nutrition.calories}</span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-zinc-100 py-1">
                  <span className="font-bold">Total Fat <span className="font-normal text-zinc-500">{product.nutrition.fat}</span></span>
                  <span className="font-bold">0%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-100 py-1">
                  <span className="font-bold">Sodium <span className="font-normal text-zinc-500">1mg</span></span>
                  <span className="font-bold">0%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-100 py-1">
                  <span className="font-bold">Total Carbohydrate <span className="font-normal text-zinc-500">{product.nutrition.carbs}</span></span>
                  <span className="font-bold">13%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-100 py-1 pl-4">
                  <span>Dietary Fiber {product.nutrition.fiber}</span>
                  <span className="font-bold">11%</span>
                </div>
                <div className="flex justify-between border-b border-zinc-100 py-1 pl-4">
                  <span>Total Sugars 32g</span>
                  <span className="font-bold"></span>
                </div>
                <div className="flex justify-between border-b border-zinc-100 py-1">
                  <span className="font-bold">Protein <span className="font-normal text-zinc-500">{product.nutrition.protein}</span></span>
                  <span className="font-bold"></span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] text-zinc-400 font-bold uppercase tracking-widest pt-4">
              <div className="flex justify-between"><span>Potassium 334mg</span> <span>10%</span></div>
              <div className="flex justify-between"><span>Magnesium 26mg</span> <span>7%</span></div>
              <div className="flex justify-between"><span>Vitamin B6 0.1mg</span> <span>6%</span></div>
              <div className="flex justify-between"><span>Iron 0.5mg</span> <span>3%</span></div>
            </div>
          </div>

          <div className="bg-primary/5 p-8 rounded-[40px] border border-primary/10 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              <div className="w-6 h-6 bg-white rounded-sm rotate-45" />
            </div>
            <h4 className="font-display font-bold text-lg">Ethically Sourced</h4>
            <p className="text-xs text-zinc-500 leading-relaxed">
              We work directly with farmers to ensure fair wages and sustainable farming practices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
