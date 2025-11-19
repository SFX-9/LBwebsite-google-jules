'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { saveToStorage, loadFromStorage } from '@/utils/storage';

const ERPContext = createContext();

// Initial sample data
const initialData = {
  vendors: [
    {
      id: 1,
      name: 'Tech Supplies Co.',
      phone: '+1-555-0101',
      email: 'contact@techsupplies.com',
      location: '123 Business St, New York, NY',
      description: 'Electronics and tech equipment supplier',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: 'Office Essentials Ltd',
      phone: '+1-555-0102',
      email: 'sales@officeessentials.com',
      location: '456 Commerce Ave, Los Angeles, CA',
      description: 'Office supplies and furniture',
      createdAt: new Date().toISOString(),
    },
  ],
  clients: [
    {
      id: 1,
      name: 'ABC Corporation',
      phone: '+1-555-0201',
      email: 'purchasing@abccorp.com',
      location: '789 Corporate Blvd, Chicago, IL',
      type: 'Company',
      description: 'Large enterprise client',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: 'John Smith',
      phone: '+1-555-0202',
      email: 'john.smith@email.com',
      location: '321 Residential St, Boston, MA',
      type: 'Individual',
      description: 'Regular customer',
      createdAt: new Date().toISOString(),
    },
  ],
  inventory: [
    {
      id: 1,
      itemNumber: 'ITM-001',
      name: 'Laptop Computer',
      description: 'High-performance business laptop',
      quantity: 15,
      unitCost: 800,
      reorderLevel: 5,
      category: 'Electronics',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      itemNumber: 'ITM-002',
      name: 'Office Chair',
      description: 'Ergonomic office chair',
      quantity: 30,
      unitCost: 150,
      reorderLevel: 10,
      category: 'Furniture',
      createdAt: new Date().toISOString(),
    },
  ],
  purchaseOrders: [
    {
      id: 1,
      poNumber: 'PO-001',
      vendorId: 1,
      items: [
        { itemId: 1, itemName: 'Laptop Computer', quantity: 10, unitPrice: 800, discount: 5, discountType: 'percentage', total: 7600 }
      ],
      subtotal: 8000,
      totalDiscount: 400,
      total: 7600,
      status: 'purchased',
      date: new Date().toISOString(),
      notes: 'Bulk order for Q4',
    },
  ],
  salesOrders: [
    {
      id: 1,
      soNumber: 'SO-001',
      clientId: 1,
      items: [
        { itemId: 1, itemName: 'Laptop Computer', quantity: 5, unitCost: 800, sellingPrice: 1200, margin: 33.33, profit: 2000, total: 6000 }
      ],
      subtotal: 6000,
      total: 6000,
      status: 'completed',
      date: new Date().toISOString(),
      notes: 'Corporate order',
    },
  ],
  journalEntries: [
    {
      id: 1,
      entryNumber: 'JE-001',
      date: new Date().toISOString(),
      description: 'Purchase Order PO-001',
      reference: 'PO-001',
      entries: [
        { account: 'Inventory', accountType: 'Asset', debit: 7600, credit: 0 },
        { account: 'Accounts Payable', accountType: 'Liability', debit: 0, credit: 7600 },
      ],
    },
    {
      id: 2,
      entryNumber: 'JE-002',
      date: new Date().toISOString(),
      description: 'Sales Order SO-001',
      reference: 'SO-001',
      entries: [
        { account: 'Accounts Receivable', accountType: 'Asset', debit: 6000, credit: 0 },
        { account: 'Sales Revenue', accountType: 'Revenue', debit: 0, credit: 6000 },
        { account: 'Cost of Goods Sold', accountType: 'Expense', debit: 4000, credit: 0 },
        { account: 'Inventory', accountType: 'Asset', debit: 0, credit: 4000 },
      ],
    },
  ],
};

export function ERPProvider({ children }) {
  const [vendors, setVendors] = useState([]);
  const [clients, setClients] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadedVendors = loadFromStorage('erp_vendors', initialData.vendors);
    const loadedClients = loadFromStorage('erp_clients', initialData.clients);
    const loadedInventory = loadFromStorage('erp_inventory', initialData.inventory);
    const loadedPOs = loadFromStorage('erp_purchaseOrders', initialData.purchaseOrders);
    const loadedSOs = loadFromStorage('erp_salesOrders', initialData.salesOrders);
    const loadedJEs = loadFromStorage('erp_journalEntries', initialData.journalEntries);

    setVendors(loadedVendors);
    setClients(loadedClients);
    setInventory(loadedInventory);
    setPurchaseOrders(loadedPOs);
    setSalesOrders(loadedSOs);
    setJournalEntries(loadedJEs);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (vendors.length > 0) saveToStorage('erp_vendors', vendors);
  }, [vendors]);

  useEffect(() => {
    if (clients.length > 0) saveToStorage('erp_clients', clients);
  }, [clients]);

  useEffect(() => {
    if (inventory.length > 0) saveToStorage('erp_inventory', inventory);
  }, [inventory]);

  useEffect(() => {
    if (purchaseOrders.length > 0) saveToStorage('erp_purchaseOrders', purchaseOrders);
  }, [purchaseOrders]);

  useEffect(() => {
    if (salesOrders.length > 0) saveToStorage('erp_salesOrders', salesOrders);
  }, [salesOrders]);

  useEffect(() => {
    if (journalEntries.length > 0) saveToStorage('erp_journalEntries', journalEntries);
  }, [journalEntries]);

  // Vendor operations
  const addVendor = (vendor) => {
    const newVendor = {
      ...vendor,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    setVendors(prev => [newVendor, ...prev]);
    return newVendor;
  };

  const updateVendor = (id, updates) => {
    setVendors(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const deleteVendor = (id) => {
    setVendors(prev => prev.filter(v => v.id !== id));
  };

  // Client operations
  const addClient = (client) => {
    const newClient = {
      ...client,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    setClients(prev => [newClient, ...prev]);
    return newClient;
  };

  const updateClient = (id, updates) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteClient = (id) => {
    setClients(prev => prev.filter(c => c.id !== id));
  };

  // Inventory operations
  const addInventoryItem = (item) => {
    const newItem = {
      ...item,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    setInventory(prev => [newItem, ...prev]);
    return newItem;
  };

  const updateInventoryItem = (id, updates) => {
    setInventory(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const deleteInventoryItem = (id) => {
    setInventory(prev => prev.filter(i => i.id !== id));
  };

  const adjustInventoryQuantity = (itemId, quantityChange) => {
    setInventory(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, quantity: item.quantity + quantityChange }
        : item
    ));
  };

  // Purchase Order operations
  const addPurchaseOrder = (po) => {
    const newPO = {
      ...po,
      id: Date.now(),
      poNumber: `PO-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
    };
    setPurchaseOrders(prev => [newPO, ...prev]);

    // If status is 'purchased', update inventory and create journal entry
    if (newPO.status === 'purchased') {
      updateInventoryFromPO(newPO);
      createJournalEntryForPO(newPO);
    }

    return newPO;
  };

  const updatePurchaseOrder = (id, updates) => {
    const oldPO = purchaseOrders.find(po => po.id === id);
    const newPO = { ...oldPO, ...updates };

    setPurchaseOrders(prev => prev.map(po => po.id === id ? newPO : po));

    // If status changed to 'purchased', update inventory
    if (oldPO.status !== 'purchased' && newPO.status === 'purchased') {
      updateInventoryFromPO(newPO);
      createJournalEntryForPO(newPO);
    }
  };

  const deletePurchaseOrder = (id) => {
    setPurchaseOrders(prev => prev.filter(po => po.id !== id));
  };

  const updateInventoryFromPO = (po) => {
    po.items.forEach(item => {
      const existingItem = inventory.find(inv => inv.id === item.itemId);
      if (existingItem) {
        adjustInventoryQuantity(item.itemId, item.quantity);
      } else {
        // Create new inventory item if it doesn't exist
        addInventoryItem({
          itemNumber: `ITM-${String(inventory.length + 1).padStart(3, '0')}`,
          name: item.itemName,
          quantity: item.quantity,
          unitCost: item.unitPrice,
          reorderLevel: 5,
          category: 'General',
        });
      }
    });
  };

  const createJournalEntryForPO = (po) => {
    const newEntry = {
      id: Date.now(),
      entryNumber: `JE-${String(journalEntries.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
      description: `Purchase Order ${po.poNumber}`,
      reference: po.poNumber,
      entries: [
        { account: 'Inventory', accountType: 'Asset', debit: po.total, credit: 0 },
        { account: 'Accounts Payable', accountType: 'Liability', debit: 0, credit: po.total },
      ],
    };
    setJournalEntries(prev => [newEntry, ...prev]);
  };

  // Sales Order operations
  const addSalesOrder = (so) => {
    const newSO = {
      ...so,
      id: Date.now(),
      soNumber: `SO-${String(salesOrders.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
    };
    setSalesOrders(prev => [newSO, ...prev]);

    // Update inventory and create journal entry
    if (newSO.status === 'completed') {
      updateInventoryFromSO(newSO);
      createJournalEntryForSO(newSO);
    }

    return newSO;
  };

  const updateSalesOrder = (id, updates) => {
    const oldSO = salesOrders.find(so => so.id === id);
    const newSO = { ...oldSO, ...updates };

    setSalesOrders(prev => prev.map(so => so.id === id ? newSO : so));

    // If status changed to 'completed', update inventory
    if (oldSO.status !== 'completed' && newSO.status === 'completed') {
      updateInventoryFromSO(newSO);
      createJournalEntryForSO(newSO);
    }
  };

  const deleteSalesOrder = (id) => {
    setSalesOrders(prev => prev.filter(so => so.id !== id));
  };

  const updateInventoryFromSO = (so) => {
    so.items.forEach(item => {
      adjustInventoryQuantity(item.itemId, -item.quantity);
    });
  };

  const createJournalEntryForSO = (so) => {
    const totalCOGS = so.items.reduce((sum, item) => sum + (item.unitCost * item.quantity), 0);
    
    const newEntry = {
      id: Date.now(),
      entryNumber: `JE-${String(journalEntries.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
      description: `Sales Order ${so.soNumber}`,
      reference: so.soNumber,
      entries: [
        { account: 'Accounts Receivable', accountType: 'Asset', debit: so.total, credit: 0 },
        { account: 'Sales Revenue', accountType: 'Revenue', debit: 0, credit: so.total },
        { account: 'Cost of Goods Sold', accountType: 'Expense', debit: totalCOGS, credit: 0 },
        { account: 'Inventory', accountType: 'Asset', debit: 0, credit: totalCOGS },
      ],
    };
    setJournalEntries(prev => [newEntry, ...prev]);
  };

  // Journal Entry operations
  const addJournalEntry = (entry) => {
    const newEntry = {
      ...entry,
      id: Date.now(),
      entryNumber: `JE-${String(journalEntries.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
    };
    setJournalEntries(prev => [newEntry, ...prev]);
    return newEntry;
  };

  const deleteJournalEntry = (id) => {
    setJournalEntries(prev => prev.filter(je => je.id !== id));
  };

  const value = {
    vendors,
    clients,
    inventory,
    purchaseOrders,
    salesOrders,
    journalEntries,
    addVendor,
    updateVendor,
    deleteVendor,
    addClient,
    updateClient,
    deleteClient,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    adjustInventoryQuantity,
    addPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    addSalesOrder,
    updateSalesOrder,
    deleteSalesOrder,
    addJournalEntry,
    deleteJournalEntry,
  };

  return <ERPContext.Provider value={value}>{children}</ERPContext.Provider>;
}

export function useERP() {
  const context = useContext(ERPContext);
  if (context === undefined) {
    throw new Error('useERP must be used within an ERPProvider');
  }
  return context;
}
