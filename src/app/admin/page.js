'use client';

import { useOrders } from '@/context/OrderContext';
import { useMemo, useState } from 'react';

export default function AdminPage() {
  const { orders } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = useMemo(() => {
    return orders.filter(order =>
      order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(order.id).includes(searchTerm)
    );
  }, [orders, searchTerm]);

  return (
    <div className="min-h-screen flex items-start justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl bg-dark-gray p-6 sm:p-8 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Admin Dashboard</h1>
          {/* Maybe a link back to the main site */}
        </div>

        {/* Reports Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-light-gray mb-4">Reports & Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Sales Card */}
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-gray-400 text-sm font-medium">Total Sales</h3>
              <p className="text-3xl font-bold text-success mt-2">
                ${orders.reduce((acc, order) => acc + order.total, 0).toFixed(2)}
              </p>
            </div>
            {/* Total Orders Card */}
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-gray-400 text-sm font-medium">Total Orders</h3>
              <p className="text-3xl font-bold text-primary mt-2">{orders.length}</p>
            </div>
            {/* Returns Card */}
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-gray-400 text-sm font-medium">Returns</h3>
              <p className="text-3xl font-bold text-danger mt-2">0 <span className="text-lg">(0%)</span></p>
            </div>
          </div>
        </section>

        <h2 className="text-2xl font-bold text-light-gray mb-4">Order Management</h2>
        {/* Search and Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by ID, Customer, or Product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-1/2 bg-gray-700 border border-gray-600 rounded-md p-2"
          />
          <div className="flex-grow"></div>
          <button className="bg-primary text-background font-bold py-2 px-4 rounded-lg hover:bg-primary/80">Export Excel</button>
          <button className="bg-danger text-background font-bold py-2 px-4 rounded-lg hover:bg-danger/80">Export PDF</button>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs text-gray-300 uppercase bg-gray-700">
              <tr>
                <th scope="col" className="px-6 py-3">Order ID</th>
                <th scope="col" className="px-6 py-3">Customer</th>
                <th scope="col" className="px-6 py-3">Product Details</th>
                <th scope="col" className="px-6 py-3">Total</th>
                <th scope="col" className="px-6 py-3">Date</th>
                <th scope="col" className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700">
                  <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">{order.id}</th>
                  <td className="px-6 py-4">
                    <div>{order.customer.name}</div>
                    <div>{order.customer.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div>{order.quantity} x {order.product.name}</div>
                    <div className="text-xs text-gray-500">{order.options.color}, {order.options.size}, {order.options.design}</div>
                  </td>
                  <td className="px-6 py-4 font-bold text-success">${order.total.toFixed(2)}</td>
                  <td className="px-6 py-4">{new Date(order.date).toLocaleString()}</td>
                  <td className="px-6 py-4 space-x-2">
                    <button className="font-medium text-primary hover:underline">View</button>
                    <button className="font-medium text-yellow-400 hover:underline">Edit</button>
                    <button className="font-medium text-danger hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
