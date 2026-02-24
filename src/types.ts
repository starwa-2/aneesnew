export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  images: string[];
  weights: string[]; // e.g. ["250g", "500g", "1kg"]
  stock: number;
  rating: number;
  reviewsCount: number;
  nutrition: {
    calories: string;
    protein: string;
    fat: string;
    carbs: string;
    fiber: string;
  };
  createdAt: any;
}

export interface CartItem extends Product {
  selectedWeight: string;
  quantity: number;
}

export interface Order {
  id?: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  paymentId: string;
  orderId: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  orderStatus: 'processing' | 'shipped' | 'delivered';
  deliveryDate?: string;
  createdAt: any;
  address: {
    name: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    zip: string;
  };
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: any;
}
