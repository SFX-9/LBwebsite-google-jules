const db = require('../database');
const { updateItemStock } = require('./itemController');
const { createJournalEntry } = require('./accountingController');

// Generate PO Number
function generatePONumber(callback) {
  db.get('SELECT COUNT(*) as count FROM purchase_orders', [], (err, row) => {
    if (err) return callback(err);
    const count = row.count + 1;
    const poNumber = `PO-${new Date().getFullYear()}-${String(count).padStart(5, '0')}`;
    callback(null, poNumber);
  });
}

// Get all purchase orders
exports.getAllPurchaseOrders = (req, res) => {
  const query = `
    SELECT po.*, v.name as vendor_name
    FROM purchase_orders po
    LEFT JOIN vendors v ON po.vendor_id = v.id
    ORDER BY po.created_at DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get purchase order by ID with items
exports.getPurchaseOrderById = (req, res) => {
  const poQuery = `
    SELECT po.*, v.name as vendor_name, v.phone as vendor_phone, v.email as vendor_email
    FROM purchase_orders po
    LEFT JOIN vendors v ON po.vendor_id = v.id
    WHERE po.id = ?
  `;

  const itemsQuery = `
    SELECT poi.*, i.name as item_name, i.item_number, i.unit
    FROM purchase_order_items poi
    LEFT JOIN items i ON poi.item_id = i.id
    WHERE poi.po_id = ?
  `;

  db.get(poQuery, [req.params.id], (err, po) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!po) {
      return res.status(404).json({ error: 'Purchase order not found' });
    }

    db.all(itemsQuery, [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      po.items = items;
      res.json(po);
    });
  });
};

// Create new purchase order
exports.createPurchaseOrder = (req, res) => {
  const { vendor_id, order_date, expected_delivery_date, items, discount_percentage, tax_percentage, notes } = req.body;

  if (!vendor_id || !order_date || !items || items.length === 0) {
    return res.status(400).json({ error: 'Vendor, order date, and items are required' });
  }

  generatePONumber((err, po_number) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Calculate totals
    let subtotal = 0;
    items.forEach(item => {
      const lineTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0);
      subtotal += lineTotal;
    });

    const discount_amount = discount_percentage ? (subtotal * discount_percentage / 100) : 0;
    const taxable_amount = subtotal - discount_amount;
    const tax_amount = tax_percentage ? (taxable_amount * tax_percentage / 100) : 0;
    const total_amount = taxable_amount + tax_amount;

    const poQuery = `
      INSERT INTO purchase_orders (po_number, vendor_id, order_date, expected_delivery_date,
                                   subtotal, discount_percentage, discount_amount, tax_percentage,
                                   tax_amount, total_amount, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'created')
    `;

    db.run(poQuery, [po_number, vendor_id, order_date, expected_delivery_date, subtotal,
                     discount_percentage || 0, discount_amount, tax_percentage || 0,
                     tax_amount, total_amount, notes], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const po_id = this.lastID;

      // Insert PO items
      const itemQuery = `
        INSERT INTO purchase_order_items (po_id, item_id, quantity, unit_price, discount_percentage, discount_amount, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      let insertedItems = 0;
      items.forEach(item => {
        const lineTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0);
        db.run(itemQuery, [po_id, item.item_id, item.quantity, item.unit_price,
                          item.discount_percentage || 0, item.discount_amount || 0, lineTotal], (err) => {
          if (err) {
            console.error('Error inserting PO item:', err);
          }
          insertedItems++;
          if (insertedItems === items.length) {
            res.status(201).json({
              id: po_id,
              po_number: po_number,
              message: 'Purchase order created successfully'
            });
          }
        });
      });
    });
  });
};

// Update purchase order status
exports.updatePurchaseOrderStatus = (req, res) => {
  const { status } = req.body;
  const validStatuses = ['created', 'purchased', 'invoiced', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  // If status is being changed to 'purchased', update inventory
  if (status === 'purchased') {
    // Get PO items
    db.all('SELECT * FROM purchase_order_items WHERE po_id = ?', [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Get PO details
      db.get('SELECT * FROM purchase_orders WHERE id = ?', [req.params.id], (err, po) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Update inventory for each item
        items.forEach(item => {
          // Update item stock
          updateItemStock(item.item_id, item.quantity);

          // Update item base cost (moving average)
          db.get('SELECT quantity_in_stock, base_cost FROM items WHERE id = ?', [item.item_id], (err, currentItem) => {
            if (!err && currentItem) {
              const oldTotal = currentItem.quantity_in_stock * currentItem.base_cost;
              const newTotal = item.quantity * item.unit_price;
              const newQuantity = currentItem.quantity_in_stock + item.quantity;
              const newBaseCost = (oldTotal + newTotal) / newQuantity;

              db.run('UPDATE items SET base_cost = ? WHERE id = ?', [newBaseCost, item.item_id]);
            }
          });

          // Record inventory transaction
          db.run(`
            INSERT INTO inventory_transactions (item_id, transaction_type, reference_type, reference_id,
                                               quantity, unit_cost, total_cost, balance_quantity, notes)
            SELECT ?, 'purchase', 'purchase_order', ?, ?, ?, ?,
                   (SELECT quantity_in_stock FROM items WHERE id = ?),
                   'Purchase from PO: ' || (SELECT po_number FROM purchase_orders WHERE id = ?)
            FROM items WHERE id = ?
          `, [item.item_id, req.params.id, item.quantity, item.unit_price,
              item.quantity * item.unit_price, item.item_id, req.params.id, item.item_id]);
        });

        // Create journal entry for the purchase
        createJournalEntry({
          entry_date: new Date().toISOString().split('T')[0],
          description: `Purchase Order ${po.po_number}`,
          reference_type: 'purchase_order',
          reference_id: req.params.id,
          lines: [
            {
              account_code: '1200',
              account_name: 'Inventory',
              debit_amount: po.total_amount,
              credit_amount: 0,
              description: 'Inventory purchase'
            },
            {
              account_code: '2000',
              account_name: 'Accounts Payable',
              debit_amount: 0,
              credit_amount: po.total_amount,
              description: 'Amount due to vendor'
            }
          ]
        }, () => {});

        // Update PO status
        db.run('UPDATE purchase_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
               [status, req.params.id], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Purchase order status updated and inventory received' });
        });
      });
    });
  } else {
    // Just update status
    db.run('UPDATE purchase_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
           [status, req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Purchase order not found' });
      }
      res.json({ message: 'Purchase order status updated successfully' });
    });
  }
};

// Update purchase order
exports.updatePurchaseOrder = (req, res) => {
  const { vendor_id, order_date, expected_delivery_date, notes } = req.body;

  const query = `
    UPDATE purchase_orders
    SET vendor_id = ?, order_date = ?, expected_delivery_date = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'created'
  `;

  db.run(query, [vendor_id, order_date, expected_delivery_date, notes, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Purchase order not found or cannot be modified' });
    }
    res.json({ message: 'Purchase order updated successfully' });
  });
};

// Delete purchase order
exports.deletePurchaseOrder = (req, res) => {
  db.get('SELECT status FROM purchase_orders WHERE id = ?', [req.params.id], (err, po) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!po) {
      return res.status(404).json({ error: 'Purchase order not found' });
    }
    if (po.status !== 'created') {
      return res.status(400).json({ error: 'Only orders with status "created" can be deleted' });
    }

    db.run('DELETE FROM purchase_orders WHERE id = ?', [req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Purchase order deleted successfully' });
    });
  });
};
