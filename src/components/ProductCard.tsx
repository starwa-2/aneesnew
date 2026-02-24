import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.weights[0], 1);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-zinc-100"
    >
      <Link to={`/product/${product.slug}`}>
        <div className="aspect-square overflow-hidden bg-sage/30">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          {product.discountPrice && (
            <div className="absolute top-4 left-4 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-full">
              {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
            </div>
          )}
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center gap-1 text-amber-400">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-bold text-zinc-600">{product.rating}</span>
            <span className="text-[10px] text-zinc-400">({product.reviewsCount})</span>
          </div>
          
          <h3 className="font-display font-bold text-lg text-zinc-800 line-clamp-1">
            {product.name}
          </h3>
          
          <p className="text-xs text-zinc-500 line-clamp-2 min-h-[2rem]">
            {product.description}
          </p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex flex-col">
              {product.discountPrice ? (
                <>
                  <span className="text-primary font-bold text-lg">${product.discountPrice.toFixed(2)}</span>
                  <span className="text-zinc-400 text-xs line-through">${product.price.toFixed(2)}</span>
                </>
              ) : (
                <span className="text-zinc-800 font-bold text-lg">${product.price.toFixed(2)}</span>
              )}
            </div>
            
            <button
              onClick={handleAddToCart}
              className="w-10 h-10 bg-sage hover:bg-primary hover:text-white text-primary rounded-2xl flex items-center justify-center transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
