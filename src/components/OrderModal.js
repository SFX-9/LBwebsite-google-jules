import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useOrders } from '@/context/OrderContext';

const libyanPhoneNumberRegex = /^(?:\+218|09)[0-9]{8}$/;

export default function OrderModal({ product, onClose }) {
  const { addOrder } = useOrders();
  const [formData, setFormData] = useState({
    color: 'Neon Blue',
    size: 'Medium',
    design: 'Standard',
    quantity: 1,
    fullName: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    if (product) {
      // Reset form when a new product is selected
      setFormData({
        color: 'Neon Blue',
        size: 'Medium',
        design: 'Standard',
        quantity: 1,
        fullName: '',
        phone: '',
        address: '',
        notes: '',
      });
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;

    const basePrice = product.price * (1 - (product.discount || 0) / 100);
    let additionalCharges = 0;
    if (formData.design === 'Custom Graphic (+10.00)') {
      additionalCharges = 10;
    }
    setTotalPrice((basePrice + additionalCharges) * formData.quantity);
  }, [product, formData.quantity, formData.design]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'phone') {
      if (!libyanPhoneNumberRegex.test(value)) {
        setPhoneError('Invalid Libyan phone number. Use +218xxxxxxxxx or 09xxxxxxxx.');
      } else {
        setPhoneError('');
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!libyanPhoneNumberRegex.test(formData.phone)) {
      setPhoneError('Please fix the phone number before submitting.');
      return;
    }
    if (phoneError) return;

    const newOrder = {
      customer: {
        name: formData.fullName,
        phone: formData.phone,
        address: formData.address,
      },
      product: { name: product.name },
      options: {
        color: formData.color,
        size: formData.size,
        design: formData.design,
      },
      quantity: formData.quantity,
      price: (totalPrice / formData.quantity), // price per item
      total: totalPrice,
      notes: formData.notes,
    };

    addOrder(newOrder);

    alert('منور يا سيدها ان شاء الله تعجبك');
    onClose();
  };

  if (!product) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="bg-dark-gray rounded-lg shadow-primary/50 shadow-lg w-full max-w-2xl p-8 relative overflow-y-auto max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-2xl">&times;</button>
          <h2 className="text-3xl font-bold text-primary mb-6">Place Your Order</h2>

          <div className="flex items-center mb-6">
            <div className="relative w-24 h-24 mr-6 flex-shrink-0">
              <Image src={product.image} alt={product.name} layout="fill" objectFit="cover" className="rounded-md" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">{product.name}</h3>
              <p className="text-xl text-success font-bold">${totalPrice.toFixed(2)}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="color" className="block text-sm font-medium mb-1">Color</label>
                <select id="color" name="color" value={formData.color} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2">
                  <option>Neon Blue</option>
                  <option>Cyber Pink</option>
                  <option>Stealth Black</option>
                </select>
              </div>
              <div>
                <label htmlFor="size" className="block text-sm font-medium mb-1">Size</label>
                <select id="size" name="size" value={formData.size} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2">
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Large</option>
                  <option>X-Large</option>
                </select>
              </div>
              <div>
                <label htmlFor="design" className="block text-sm font-medium mb-1">Design</label>
                <select id="design" name="design" value={formData.design} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2">
                  <option>Standard</option>
                  <option>Custom Graphic (+10.00)</option>
                </select>
              </div>
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium mb-1">Quantity</label>
                <input type="number" id="quantity" name="quantity" value={formData.quantity} onChange={handleChange} min="1" className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium mb-1">Full Name</label>
                <input type="text" id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone Number</label>
                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required className="w-full bg-gray-700 border border-gray-600 rounded-md p-2" />
                {phoneError && <p className="text-danger text-sm mt-1">{phoneError}</p>}
              </div>
              <div>
                <label htmlFor="address" className="block text-sm font-medium mb-1">Address</label>
                <textarea id="address" name="address" rows="3" value={formData.address} onChange={handleChange} required className="w-full bg-gray-700 border border-gray-600 rounded-md p-2"></textarea>
              </div>
              <div>
                <label htmlFor="notes" className="block text-sm font-medium mb-1">Notes (Optional)</label>
                <textarea id="notes" name="notes" rows="2" value={formData.notes} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2"></textarea>
              </div>
            </div>

            <div className="mt-8 text-right">
              <button type="submit" disabled={!!phoneError} className="bg-success text-background font-bold py-3 px-8 rounded-lg hover:bg-success/80 transition-colors duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                Confirm Order
              </button>
            </div>
          </form>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
