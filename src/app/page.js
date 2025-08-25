'use client'; // This is a client component because it uses state

import { useState } from 'react';
import ProductCard from '@/components/ProductCard';
import OrderModal from '@/components/OrderModal';

const mockProducts = [
  {
    id: 1,
    name: 'Futuristic Neon Hoodie',
    price: 95.00,
    description: 'A stylish hoodie with neon accents.',
    image: 'https://images.unsplash.com/photo-1554568218-0f1715e72254?q=80&w=2574&auto=format&fit=crop',
    discount: 20,
  },
  {
    id: 2,
    name: 'Cyberpunk Sneakers',
    price: 150.00,
    description: 'Light-up sneakers for the modern age.',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=2574&auto=format&fit=crop',
    discount: null,
  },
  {
    id: 3,
    name: 'Holographic T-Shirt',
    price: 45.00,
    description: 'A t-shirt that shimmers and changes color.',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=2564&auto=format&fit=crop',
    discount: 10,
  },
  {
    id: 4,
    name: 'Gamer\'s Cargo Pants',
    price: 110.00,
    description: 'Comfortable and stylish for long sessions.',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=2574&auto=format&fit=crop',
    discount: null,
  },
];


export default function HomePage() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleOrderNow = (product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-5xl font-extrabold text-primary drop-shadow-lg">Welcome to Libero</h1>
        <p className="text-xl mt-4 text-light-gray">Discover the future of fashion. Sleek, modern, and built for you.</p>
      </section>

      {/* Featured Products Section */}
      <section>
        <h2 className="text-3xl font-bold text-center mb-12">Featured Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {mockProducts.map(product => (
            <ProductCard key={product.id} product={product} onOrder={handleOrderNow} />
          ))}
        </div>
      </section>

      <OrderModal product={selectedProduct} onClose={handleCloseModal} />
    </div>
  )
}
