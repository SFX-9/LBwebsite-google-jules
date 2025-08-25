import Image from 'next/image';
import { motion } from 'framer-motion';

export default function ProductCard({ product, onOrder }) {
  const { name, price, image, description, discount } = product;

  return (
    <motion.div
      className="bg-dark-gray rounded-lg overflow-hidden shadow-lg flex flex-col"
      whileHover={{ y: -10, scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <div className="relative w-full h-64">
        <Image
          src={image}
          alt={name}
          layout="fill"
          objectFit="cover"
        />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-light-gray">{name}</h3>
        <p className="text-sm text-gray-400 mt-1 flex-grow">{description}</p>
        <div className="mt-4 flex items-baseline justify-between">
          {discount ? (
            <div>
              <span className="text-lg line-through text-gray-500">${price}</span>
              <span className="text-2xl font-bold text-success ml-2">
                ${(price * (1 - discount / 100)).toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="text-2xl font-bold text-success">${price}</span>
          )}
          {discount && (
            <span className="text-base font-bold text-danger bg-red-500/20 px-2 py-1 rounded">
              {discount}% OFF
            </span>
          )}
        </div>
        <button
          onClick={() => onOrder(product)}
          className="mt-6 bg-primary text-background font-bold py-2 px-4 rounded-lg hover:bg-primary/80 transition-colors duration-300"
        >
          Order Now
        </button>
      </div>
    </div>
  );
}
