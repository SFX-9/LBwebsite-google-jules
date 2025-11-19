'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { saveToStorage, loadFromStorage } from '@/utils/storage';

const ERPContext = createContext();

// Initial sample data
const initialInventory = [
  {
    id: 1,
    itemNumber: 'ITM-001',
    name: 'Laptop Computer',
    description: 'High-performance business laptop',
    quantity: 15,
    unitCost: 800,
    totalCost: 12000,
    reorderLevel: 5,
    category: 'Electronics',
    dateAdded: new Date().toISOString(),
  },
  {
    id: 2,
    itemNumber: 'ITM-002',
    name: 'Office Chair',
    description: 'Ergonomic office chair',
    quantity: 25,
    unitCost: 150,
    totalCost: 3750,
    reorderLevel: 10,
    category: 'Furniture',
    dateAdded: new Date().toISOString(),
  },
];

const initialVendors = [
  {
    id: 1,
    name: 'Tech Supplies Inc.',
    contactPerson: 'John Smith',
    phone: '+1-555-0101',
    email: 'john@techsupplies.com',
    address: '123 Tech Street, Silicon Valley, CA',
    description: 'Computer and electronics supplier',
    dateAdded: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'Office Furniture Co.',
    contactPerson: 'Sarah Johnson',
    phone: '+1-555-0202',
    email: 'sarah@officefurniture.com',
    address: '456 Furniture Ave, New York, NY',
    description: 'Office furniture and equipment',
    dateAdded: new Date().toISOString(),
  },
];

const initialClients = [
  {
    id: 1,
    name: 'ABC Corporation',
    contactPerson: 'Michael Brown',
    phone: '+1-555-1001',
    email: 'michael@abccorp.com',
    address: '789 Business Blvd, Chicago, IL',
    type: 'Company',
    description: 'Large enterprise client',
    dateAdded: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'XYZ Retail',
    contactPerson: 'Emily Davis',
    phone: '+1-555-1002',
    email: 'emily@xyzretail.com',
    address: '321 Retail Road, Los Angeles, CA',
    type: 'Company',
    description: 'Retail chain customer',
    dateAdded: new Date().toISOString(),
  },
];

const initialPurchaseOrders = [
  {
    id: 1,
    poNumber: 'PO-2024-001',
    vendorId: 1,
    items: [
      {
        itemId: 1,
        itemName: 'Laptop Computer',
        quantity: 10,
        unitPrice: 800,
        discount: 5,
        discountType: 'percentage',
        total: 7600,
      },
    ],
    subtotal: 7600,
    tax: 608,
    totalAmount: 8208,
    status: 'purchased',
    dateCreated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    datePurchased: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    dateInvoiced: null,
    notes: 'Bulk order for Q4',
  },
];

const initialSalesOrders = [
  {
    id: 1,
    soNumber: 'SO-2024-001',
    clientId: 1,
    items: [
      {
        itemId: 1,
        itemName: 'Laptop Computer',
        quantity: 5,
        unitCost: 800,
        unitPrice: 1200,
        margin: 33.33,
        total: 6000,
      },
    ],
    subtotal: 6000,
    tax: 480,
    totalAmount: 6480,
    status: 'completed',
    dateCreated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    dateCompleted: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Priority order',
  },
];

const initialJournalEntries = [
  {
    id: 1,
    entryNumber: 'JE-2024-001',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Purchase Order PO-2024-001',
    reference: 'PO-2024-001',
    type: 'Purchase',
    entries: [
      { account: 'Inventory', accountType: 'Asset', debit: 8208, credit: 0 },
      { account: 'Accounts Payable', accountType: 'Liability', debit: 0, credit: 8208 },
    ],
  },
  {
    id: 2,
    entryNumber: 'JE-2024-002',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Sales Order SO-2024-001',
    reference: 'SO-2024-001',
    type: 'Sales',
    entries: [
      { account: 'Accounts Receivable', accountType: 'Asset', debit: 6480, credit: 0 },
      { account: 'Sales Revenue', accountType: 'Revenue', debit: 0, credit: 6480 },
      { account: 'Cost of Goods Sold', accountType: 'Expense', debit: 4000, credit: 0 },
      { account: 'Inventory', accountType: 'Asset', debit: 0, credit: 4000 },
    ],
  },
];

export function ERPProvider({ children }) {
  // State for all modules
  const [inventory, setInventory] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [clients, setClients] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [pricingRules, setPricingRules] = useState([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadedInventory = loadFromStorage('erp_inventory', initialInventory);
    const loadedVendors = loadFromStorage('erp_vendors', initialVendors);
    const loadedClients = loadFromStorage('erp_clients', initialClients);
    const loadedPOs = loadFromStorage('erp_purchase_orders', initialPurchaseOrders);
    const loadedSOs = loadFromStorage('erp_sales_orders', initialSalesOrders);
    const loadedJEs = loadFromStorage('erp_journal_entries', initialJournalEntries);
    const loadedPricing = loadFromStorage('erp_pricing_rules', []);

    setInventory(loadedInventory);
    setVendors(loadedVendors);
    setClients(loadedClients);
    setPurchaseOrders(loadedPOs);
    setSalesOrders(loadedSOs);
    setJournalEntries(loadedJEs);
    setPricingRules(loadedPricing);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    saveToStorage('erp_inventory', inventory);
  }, [inventory]);

  useEffect(() => {
    saveToStorage('erp_vendors', vendors);
  }, [vendors]);

  useEffect(() => {
    saveToStorage('erp_clients', clients);
  }, [clients]);

  useEffect(() => {
    saveToStorage('erp_purchase_orders', purchaseOrders);
  }, [purchaseOrders]);

  useEffect(() => {
    saveToStorage('erp_sales_orders', salesOrders);
  }, [salesOrders]);

  useEffect(() => {
    saveToStorage('erp_journal_entries', journalEntries);
  }, [journalEntries]);

  useEffect(() => {
    saveToStorage('erp_pricing_rules', pricingRules);
  }, [pricingRules]);

  // Inventory functions
  const addInventoryItem = (item) => {
    const newItem = {
      ...item,
      id: Date.now(),
      dateAdded: new Date().toISOString(),
      totalCost: item.quantity * item.unitCost,
    };
    setInventory(prev => [...prev, newItem]);
    return newItem;
  };

  const updateInventoryItem = (id, updates) => {
    setInventory(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, ...updates, totalCost: (updates.quantity || item.quantity) * (updates.unitCost || item.unitCost) }
          : item
      )
    );
  };

  const deleteInventoryItem = (id) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const updateInventoryQuantity = (itemId, quantityChange) => {
    setInventory(prev =>
      prev.map(item =>
        item.id === itemId
          ? {
              ...item,
              quantity: item.quantity + quantityChange,
              totalCost: (item.quantity + quantityChange) * item.unitCost,
            }
          : item
      )
    );
  };

  // Vendor functions
  const addVendor = (vendor) => {
    const newVendor = {
      ...vendor,
      id: Date.now(),
      dateAdded: new Date().toISOString(),
    };
    setVendors(prev => [...prev, newVendor]);
    return newVendor;
  };

  const updateVendor = (id, updates) => {
    setVendors(prev => prev.map(vendor => (vendor.id === id ? { ...vendor, ...updates } : vendor)));
  };

  const deleteVendor = (id) => {
    setVendors(prev => prev.filter(vendor => vendor.id !== id));
  };

  // Client functions
  const addClient = (client) => {
    const newClient = {
      ...client,
      id: Date.now(),
      dateAdded: new Date().toISOString(),
    };
    setClients(prev => [...prev, newClient]);
    return newClient;
  };

  const updateClient = (id, updates) => {
    setClients(prev => prev.map(client => (client.id === id ? { ...client, ...updates } : client)));
  };

  const deleteClient = (id) => {
    setClients(prev => prev.filter(client => client.id !== id));
  };

  // Purchase Order functions
  const addPurchaseOrder = (po) => {
    const newPO = {
      ...po,
      id: Date.now(),
      poNumber: `PO-${new Date().getFullYear()}-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      dateCreated: new Date().toISOString(),
      status: 'created',
    };
    setPurchaseOrders(prev => [...prev, newPO]);
    return newPO;
  };

  const updatePurchaseOrder = (id, updates) => {
    setPurchaseOrders(prev =>
      prev.map(po => {
        if (po.id === id) {
          const updatedPO = { ...po, ...updates };
          
          // If status changed to 'purchased', update inventory and create journal entry
          if (updates.status === 'purchased' && po.status !== 'purchased') {
            updatedPO.datePurchased = new Date().toISOString();
            
            // Update inventory
            po.items.forEach(item => {
              const existingItem = inventory.find(inv => inv.id === item.itemId);
              if (existingItem) {
                updateInventoryQuantity(item.itemId, item.quantity);
              } else {
                // Add new item to inventory
                addInventoryItem({
                  itemNumber: `ITM-${String(inventory.length + 1).padStart(3, '0')}`,
                  name: item.itemName,
                  quantity: item.quantity,
                  unitCost: item.unitPrice,
                  category: 'General',
                });
              }
            });
            
            // Create journal entry
            createJournalEntry({
              description: `Purchase Order ${updatedPO.poNumber}`,
              reference: updatedPO.poNumber,
              type: 'Purchase',
              entries: [
                { account: 'Inventory', accountType: 'Asset', debit: updatedPO.totalAmount, credit: 0 },
                { account: 'Accounts Payable', accountType: 'Liability', debit: 0, credit: updatedPO.totalAmount },
              ],
            });
          }
          
          // If status changed to 'invoiced'
          if (updates.status === 'invoiced' && po.status !== 'invoiced') {
            updatedPO.dateInvoiced = new Date().toISOString();
          }
          
          return updatedPO;
        }
        return po;
      })
    );
  };

  const deletePurchaseOrder = (id) => {
    setPurchaseOrders(prev => prev.filter(po => po.id !== id));
  };

  // Sales Order functions
  const addSalesOrder = (so) => {
    const newSO = {
      ...so,
      id: Date.now(),
      soNumber: `SO-${new Date().getFullYear()}-${String(salesOrders.length + 1).padStart(3, '0')}`,
      dateCreated: new Date().toISOString(),
      status: 'pending',
    };
    setSalesOrders(prev => [...prev, newSO]);
    
    // Update inventory and create journal entry if status is completed
    if (newSO.status === 'completed') {
      processSalesOrder(newSO);
    }
    
    return newSO;
  };

  const updateSalesOrder = (id, updates) => {
    setSalesOrders(prev =>
      prev.map(so => {
        if (so.id === id) {
          const updatedSO = { ...so, ...updates };
          
          // If status changed to 'completed', process the sale
          if (updates.status === 'completed' && so.status !== 'completed') {
            updatedSO.dateCompleted = new Date().toISOString();
            processSalesOrder(updatedSO);
          }
          
          return updatedSO;
        }
        return so;
      })
    );
  };

  const processSalesOrder = (so) => {
    // Deduct from inventory
    so.items.forEach(item => {
      updateInventoryQuantity(item.itemId, -item.quantity);
    });
    
    // Calculate COGS
    const cogs = so.items.reduce((sum, item) => sum + (item.unitCost * item.quantity), 0);
    
    // Create journal entry
    createJournalEntry({
      description: `Sales Order ${so.soNumber}`,
      reference: so.soNumber,
      type: 'Sales',
      entries: [
        { account: 'Accounts Receivable', accountType: 'Asset', debit: so.totalAmount, credit: 0 },
        { account: 'Sales Revenue', accountType: 'Revenue', debit: 0, credit: so.totalAmount },
        { account: 'Cost of Goods Sold', accountType: 'Expense', debit: cogs, credit: 0 },
        { account: 'Inventory', accountType: 'Asset', debit: 0, credit: cogs },
      ],
    });
  };

  const deleteSalesOrder = (id) => {
    setSalesOrders(prev => prev.filter(so => so.id !== id));
  };

  // Journal Entry functions
  const createJournalEntry = (entry) => {
    const newEntry = {
      ...entry,
      id: Date.now(),
      entryNumber: `JE-${new Date().getFullYear()}-${String(journalEntries.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
    };
    setJournalEntries(prev => [...prev, newEntry]);
    return newEntry;
  };

  const deleteJournalEntry = (id) => {
    setJournalEntries(prev => prev.filter(entry => entry.id !== id));
  };

  // Pricing Rules functions
  const addPricingRule = (rule) => {
    const newRule = {
      ...rule,
      id: Date.now(),
      dateCreated: new Date().toISOString(),
    };
    setPricingRules(prev => [...prev, newRule]);
    return newRule;
  };

  const updatePricingRule = (id, updates) => {
    setPricingRules(prev => prev.map(rule => (rule.id === id ? { ...rule, ...updates } : rule)));
  };

  const deletePricingRule = (id) => {
    setPricingRules(prev => prev.filter(rule => rule.id !== id));
  };

  const value = {
    // Inventory
    inventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    updateInventoryQuantity,
    
    // Vendors
    vendors,
    addVendor,
    updateVendor,
    deleteVendor,
    
    // Clients
    clients,
    addClient,
    updateClient,
    deleteClient,
    
    // Purchase Orders
    purchaseOrders,
    addPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    
    // Sales Orders
    salesOrders,
    addSalesOrder,
    updateSalesOrder,
    deleteSalesOrder,
    
    // Journal Entries
    journalEntries,
    createJournalEntry,
    deleteJournalEntry,
    
    // Pricing Rules
    pricingRules,
    addPricingRule,
    updatePricingRule,
    deletePricingRule,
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
