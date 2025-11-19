// Utility functions for financial calculations

export const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + (item.total || 0), 0);
};

export const calculateItemTotal = (quantity, unitPrice, discount = 0, discountType = 'percentage') => {
  const subtotal = quantity * unitPrice;
  if (discountType === 'percentage') {
    return subtotal - (subtotal * discount / 100);
  }
  return subtotal - discount;
};

export const calculateMargin = (sellingPrice, costPrice) => {
  if (sellingPrice === 0) return 0;
  return ((sellingPrice - costPrice) / sellingPrice) * 100;
};

export const calculateProfit = (sellingPrice, costPrice, quantity = 1) => {
  return (sellingPrice - costPrice) * quantity;
};

export const calculateMarkup = (costPrice, markupPercentage) => {
  return costPrice * (1 + markupPercentage / 100);
};

export const calculateInventoryValue = (items) => {
  return items.reduce((sum, item) => {
    return sum + (item.quantity * item.unitCost);
  }, 0);
};

export const calculateCOGS = (salesItems, inventory) => {
  return salesItems.reduce((sum, saleItem) => {
    const inventoryItem = inventory.find(inv => inv.id === saleItem.itemId);
    if (inventoryItem) {
      return sum + (inventoryItem.unitCost * saleItem.quantity);
    }
    return sum;
  }, 0);
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
