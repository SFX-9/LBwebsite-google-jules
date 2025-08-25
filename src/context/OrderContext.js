'use client';

import { createContext, useContext, useState } from 'react';

const mockOrders = [
  {
    id: 1,
    customer: { name: 'Ali Mohamed', phone: '0912345678', address: '123 Tripoli St' },
    product: { name: 'Futuristic Neon Hoodie' },
    options: { color: 'Neon Blue', size: 'Large', design: 'Standard' },
    quantity: 1,
    price: 76.00,
    total: 76.00,
    date: new Date().toISOString(),
  },
  {
    id: 2,
    customer: { name: 'Fatima Ahmed', phone: '+218923456789', address: '456 Benghazi Ave' },
    product: { name: 'Holographic T-Shirt' },
    options: { color: 'Cyber Pink', size: 'Medium', design: 'Custom Graphic (+10.00)' },
    quantity: 2,
    price: 40.50,
    total: 91.00, // (40.50 + 10) * 2
    date: new Date().toISOString(),
  },
];

const OrderContext = createContext();

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(mockOrders);

  const addOrder = (order) => {
    const newOrder = {
      ...order,
      id: Date.now(), // Using timestamp for a more unique ID
      date: new Date().toISOString(),
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
  };

  const value = { orders, addOrder };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}
