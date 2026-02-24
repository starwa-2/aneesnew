import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Filter, ChevronDown, Search } from 'lucide-react';
import { motion } from 'motion/react';

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Exotic Dates', 'Luxury Chocolates', 'Premium Walnuts', 'Mixed Fruits', 'Seeds & Berries'];

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let q = collection(db, 'products');
        // In a real app, we'd add filters to the query
        const querySnapshot = await getDocs(q);
        const productsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        // Mock data if Firestore is empty for demo
        if (productsData.length === 0) {
          const mockProducts: Product[] = [
            {
              id: '1',
              name: 'Premium Medjool Dates',
              slug: 'premium-medjool-dates',
              description: 'Known as the "King of Dates", our Premium Medjool Dates are hand-picked at peak ripeness.',
              price: 32.00,
              discountPrice: 24.99,
              category: 'Exotic Dates',
              images: ['https://picsum.photos/seed/dates1/800/800'],
              weights: ['250g', '500g', '1kg'],
              stock: 50,
              rating: 4.9,
              reviewsCount: 128,
              nutrition: { calories: '133', protein: '0.9g', fat: '0.2g', carbs: '36g', fiber: '3.2g' },
              createdAt: new Date()
            },
            {
              id: '2',
              name: 'Elite Roasted Mixed Nuts',
              slug: 'elite-roasted-mixed-nuts',
              description: 'A perfect blend of almonds, cashews, and pistachios, lightly salted and roasted to perfection.',
              price: 45.00,
              category: 'Mixed Fruits',
              images: ['https://picsum.photos/seed/nuts1/800/800'],
              weights: ['500g', '1kg'],
              stock: 30,
              rating: 4.8,
              reviewsCount: 85,
              nutrition: { calories: '160', protein: '5g', fat: '14g', carbs: '6g', fiber: '2g' },
              createdAt: new Date()
            },
            {
              id: '3',
              name: 'Iranian Pistachios',
              slug: 'iranian-pistachios',
              description: 'High-quality Iranian pistachios, known for their rich flavor and vibrant green color.',
              price: 22.00,
              category: 'Mixed Fruits',
              images: ['https://picsum.photos/seed/pistachio/800/800'],
              weights: ['250g', '500g'],
              stock: 100,
              rating: 4.7,
              reviewsCount: 64,
              nutrition: { calories: '159', protein: '6g', fat: '13g', carbs: '8g', fiber: '3g' },
              createdAt: new Date()
            },
            {
              id: '4',
              name: 'Sun-Dried Apricots',
              slug: 'sun-dried-apricots',
              description: 'Sweet and chewy apricots, naturally dried under the sun without any added sulfur.',
              price: 12.50,
              category: 'Mixed Fruits',
              images: ['https://picsum.photos/seed/apricot/800/800'],
              weights: ['250g', '500g'],
              stock: 45,
              rating: 4.6,
              reviewsCount: 42,
              nutrition: { calories: '120', protein: '1g', fat: '0g', carbs: '31g', fiber: '4g' },
              createdAt: new Date()
            }
          ];
          setProducts(mockProducts);
        } else {
          setProducts(productsData);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => category === 'All' || p.category === category);

  return (
    <div className="px-4 md:px-8 max-w-7xl mx-auto py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-display font-bold">Our Collection</h1>
          <p className="text-zinc-500">Discover premium quality nuts, dates and more.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-white border border-zinc-200 rounded-2xl px-6 py-3 pr-12 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>
          
          <button className="flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-2xl text-sm font-bold hover:bg-zinc-800 transition-all">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-bold transition-all border ${
              category === cat 
                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                : 'bg-white border-zinc-200 text-zinc-600 hover:border-primary hover:text-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="bg-white rounded-[32px] h-[400px] animate-pulse border border-zinc-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <div className="w-20 h-20 bg-sage rounded-full flex items-center justify-center mx-auto">
            <Search className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-display font-bold">No products found</h3>
          <p className="text-zinc-500">Try adjusting your filters or search terms.</p>
          <button 
            onClick={() => setCategory('All')}
            className="text-primary font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Shop;
