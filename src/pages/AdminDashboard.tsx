import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Product, Order } from '../types';
import { Plus, Edit2, Trash2, Package, ShoppingBag, TrendingUp, Upload, X, Check, Truck, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'analytics'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: 'Exotic Dates',
    stock: '',
    weights: '250g, 500g, 1kg',
    images: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const pSnap = await getDocs(collection(db, 'products'));
      setProducts(pSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
      
      const oSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
      setOrders(oSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      price: parseFloat(formData.price),
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
      stock: parseInt(formData.stock),
      weights: formData.weights.split(',').map(w => w.trim()),
      images: formData.images.split(',').map(i => i.trim()),
      slug: formData.name.toLowerCase().replace(/ /g, '-'),
      rating: 5,
      reviewsCount: 0,
      nutrition: { calories: '0', protein: '0', fat: '0', carbs: '0', fiber: '0' },
      createdAt: serverTimestamp(),
    };

    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), data);
        toast.success('Product updated');
      } else {
        await addDoc(collection(db, 'products'), data);
        toast.success('Product added');
      }
      setShowProductModal(false);
      setEditingProduct(null);
      fetchData();
    } catch (error) {
      toast.error('Error saving product');
    }
  };

  const deleteProduct = async (id: string) => {
    if (window.confirm('Are you sure?')) {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
      fetchData();
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['orderStatus']) => {
    await updateDoc(doc(db, 'orders', orderId), { orderStatus: status });
    toast.success('Order status updated');
    fetchData();
  };

  const seedInitialData = async () => {
    const mockProducts: Partial<Product>[] = [
      {
        name: 'Premium Medjool Dates',
        slug: 'premium-medjool-dates',
        description: 'Known as the "King of Dates", our Premium Medjool Dates are hand-picked at peak ripeness from the sunny valleys of the Middle East. Naturally sweet, fiber-rich, and incredibly soft with a caramel-like texture.',
        price: 32.00,
        discountPrice: 24.99,
        category: 'Exotic Dates',
        images: ['https://picsum.photos/seed/dates1/800/800', 'https://picsum.photos/seed/dates2/800/800'],
        weights: ['250g', '500g', '1kg'],
        stock: 50,
        rating: 4.9,
        reviewsCount: 128,
        nutrition: { calories: '133', protein: '0.9g', fat: '0.2g', carbs: '36g', fiber: '3.2g' },
      },
      {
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
      }
    ];

    try {
      setLoading(true);
      for (const p of mockProducts) {
        await addDoc(collection(db, 'products'), {
          ...p,
          createdAt: serverTimestamp(),
        });
      }
      toast.success('Initial data seeded successfully!');
      fetchData();
    } catch (error) {
      toast.error('Error seeding data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 md:px-8 max-w-7xl mx-auto py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h1 className="text-4xl font-display font-bold">Admin Dashboard</h1>
        <div className="flex bg-white p-1 rounded-2xl border border-zinc-100 shadow-sm">
          {(['products', 'orders', 'analytics'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-sm font-bold capitalize transition-all ${
                activeTab === tab ? 'bg-primary text-white shadow-lg' : 'text-zinc-500 hover:text-primary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-display font-bold">Manage Products</h2>
            <div className="flex gap-4">
              <button 
                onClick={seedInitialData}
                className="bg-sage text-primary px-6 py-3 rounded-2xl font-bold hover:bg-primary hover:text-white transition-all"
              >
                Seed Initial Data
              </button>
              <button 
                onClick={() => { setEditingProduct(null); setFormData({ name: '', description: '', price: '', discountPrice: '', category: 'Exotic Dates', stock: '', weights: '250g, 500g, 1kg', images: '' }); setShowProductModal(true); }}
                className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-dark transition-all"
              >
                <Plus className="w-5 h-5" /> Add Product
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(p => (
              <div key={p.id} className="bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm flex gap-4">
                <img src={p.images[0]} className="w-20 h-20 rounded-2xl object-cover bg-sage/30" alt="" />
                <div className="flex-1 space-y-1">
                  <h3 className="font-bold line-clamp-1">{p.name}</h3>
                  <p className="text-xs text-zinc-400">{p.category}</p>
                  <p className="font-bold text-primary">${p.price}</p>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => { setEditingProduct(p); setFormData({ name: p.name, description: p.description, price: p.price.toString(), discountPrice: p.discountPrice?.toString() || '', category: p.category, stock: p.stock.toString(), weights: p.weights.join(', '), images: p.images.join(', ') }); setShowProductModal(true); }} className="p-2 bg-sage text-primary rounded-lg hover:bg-primary hover:text-white transition-all">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteProduct(p.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-display font-bold">Recent Orders</h2>
          <div className="bg-white rounded-[40px] border border-zinc-100 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-sage/30 text-zinc-400 uppercase text-[10px] font-bold tracking-widest">
                <tr>
                  <th className="px-8 py-4">Order ID</th>
                  <th className="px-8 py-4">Customer</th>
                  <th className="px-8 py-4">Total</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-sage/10 transition-colors">
                    <td className="px-8 py-6 font-bold">#AND-{o.orderId?.slice(-6)}</td>
                    <td className="px-8 py-6">
                      <p className="font-bold">{o.address.name}</p>
                      <p className="text-xs text-zinc-400">{o.address.email}</p>
                    </td>
                    <td className="px-8 py-6 font-bold text-primary">${o.total.toFixed(2)}</td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        o.orderStatus === 'delivered' ? 'bg-green-100 text-green-600' : 
                        o.orderStatus === 'shipped' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <button onClick={() => updateOrderStatus(o.id!, 'shipped')} className="p-2 bg-sage text-primary rounded-lg hover:bg-primary hover:text-white transition-all" title="Mark as Shipped">
                          <Truck className="w-4 h-4" />
                        </button>
                        <button onClick={() => updateOrderStatus(o.id!, 'delivered')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all" title="Mark as Delivered">
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-10 rounded-[40px] border border-zinc-100 shadow-sm space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Total Sales</p>
            <h3 className="text-4xl font-display font-bold">${orders.reduce((acc, o) => acc + o.total, 0).toFixed(2)}</h3>
          </div>
          <div className="bg-white p-10 rounded-[40px] border border-zinc-100 shadow-sm space-y-4">
            <div className="w-12 h-12 bg-sage rounded-2xl flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-primary" />
            </div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Total Orders</p>
            <h3 className="text-4xl font-display font-bold">{orders.length}</h3>
          </div>
          <div className="bg-white p-10 rounded-[40px] border border-zinc-100 shadow-sm space-y-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
              <Package className="w-6 h-6 text-amber-500" />
            </div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Total Products</p>
            <h3 className="text-4xl font-display font-bold">{products.length}</h3>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[40px] p-8 md:p-12 space-y-8 max-h-[90vh] overflow-y-auto no-scrollbar relative">
            <button onClick={() => setShowProductModal(false)} className="absolute top-8 right-8 p-2 hover:bg-sage rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-3xl font-display font-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            
            <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Product Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option>Exotic Dates</option>
                  <option>Luxury Chocolates</option>
                  <option>Premium Walnuts</option>
                  <option>Mixed Fruits</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Price ($)</label>
                <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Discount Price ($)</label>
                <input type="number" step="0.01" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Description</label>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20 h-32" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Stock</label>
                <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Weights (comma separated)</label>
                <input required value={formData.weights} onChange={e => setFormData({...formData, weights: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Image URLs (comma separated)</label>
                <input required value={formData.images} onChange={e => setFormData({...formData, images: e.target.value})} className="w-full bg-sage/30 border border-zinc-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              
              <button type="submit" className="md:col-span-2 bg-primary text-white py-4 rounded-2xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-all">
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
