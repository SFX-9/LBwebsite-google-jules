const db = require('../database');
const { updateItemStock } = require('./itemController');
const { createJournalEntry } = require('./accountingController');

// Generate SO Number
function generateSONumber(callback) {
  db.get('SELECT COUNT(*) as count FROM sales_orders', [], (err, row) => {
    if (err) return callback(err);
    const count = row.count + 1;
    const soNumber = `SO-${new Date().getFullYear()}-${String(count).padStart(5, '0')}`;
    callback(null, soNumber);
  });
}

// Get all sales orders
exports.getAllSalesOrders = (req, res) => {
  const query = `
    SELECT so.*, c.name as client_name
    FROM sales_orders so
    LEFT JOIN clients c ON so.client_id = c.id
    ORDER BY so.created_at DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get sales order by ID with items
exports.getSalesOrderById = (req, res) => {
  const soQuery = `
    SELECT so.*, c.name as client_name, c.phone as client_phone, c.email as client_email
    FROM sales_orders so
    LEFT JOIN clients c ON so.client_id = c.id
    WHERE so.id = ?
  `;

  const itemsQuery = `
    SELECT soi.*, i.name as item_name, i.item_number, i.unit
    FROM sales_order_items soi
    LEFT JOIN items i ON soi.item_id = i.id
    WHERE soi.so_id = ?
  `;

  db.get(soQuery, [req.params.id], (err, so) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!so) {
      return res.status(404).json({ error: 'Sales order not found' });
    }

    db.all(itemsQuery, [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      so.items = items;
      res.json(so);
    });
  });
};

// Create new sales order
exports.createSalesOrder = (req, res) => {
  const { client_id, order_date, delivery_date, items, discount_percentage, tax_percentage, payment_method, notes } = req.body;

  if (!client_id || !order_date || !items || items.length === 0) {
    return res.status(400).json({ error: 'Client, order date, and items are required' });
  }

  generateSONumber((err, so_number) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Calculate totals
    let subtotal = 0;
    let totalCost = 0;
    let totalMargin = 0;

    items.forEach(item => {
      const lineTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0);
      const lineCost = item.quantity * item.cost_price;
      subtotal += lineTotal;
      totalCost += lineCost;
      totalMargin += (lineTotal - lineCost);
    });

    const discount_amount = discount_percentage ? (subtotal * discount_percentage / 100) : 0;
    const taxable_amount = subtotal - discount_amount;
    const tax_amount = tax_percentage ? (taxable_amount * tax_percentage / 100) : 0;
    const total_amount = taxable_amount + tax_amount;

    const soQuery = `
      INSERT INTO sales_orders (so_number, client_id, order_date, delivery_date,
                                subtotal, discount_percentage, discount_amount, tax_percentage,
                                tax_amount, total_amount, payment_method, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `;

    db.run(soQuery, [so_number, client_id, order_date, delivery_date, subtotal,
                     discount_percentage || 0, discount_amount, tax_percentage || 0,
                     tax_amount, total_amount, payment_method, notes], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const so_id = this.lastID;

      // Insert SO items
      const itemQuery = `
        INSERT INTO sales_order_items (so_id, item_id, quantity, unit_price, cost_price, margin_amount, discount_percentage, discount_amount, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      let insertedItems = 0;
      items.forEach(item => {
        const lineTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0);
        const marginAmount = lineTotal - (item.quantity * item.cost_price);

        db.run(itemQuery, [so_id, item.item_id, item.quantity, item.unit_price, item.cost_price,
                          marginAmount, item.discount_percentage || 0, item.discount_amount || 0, lineTotal], (err) => {
          if (err) {
            console.error('Error inserting SO item:', err);
          }
          insertedItems++;
          if (insertedItems === items.length) {
            res.status(201).json({
              id: so_id,
              so_number: so_number,
              message: 'Sales order created successfully'
            });
          }
        });
      });
    });
  });
};

// Update sales order status
exports.updateSalesOrderStatus = (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  // If status is being changed to 'confirmed', update inventory and create journal entry
  if (status === 'confirmed') {
    db.all('SELECT * FROM sales_order_items WHERE so_id = ?', [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get('SELECT * FROM sales_orders WHERE id = ?', [req.params.id], (err, so) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        let totalCost = 0;

        // Update inventory for each item
        items.forEach(item => {
          // Reduce stock
          updateItemStock(item.item_id, -item.quantity);

          totalCost += (item.quantity * item.cost_price);

          // Record inventory transaction
          db.run(`
            INSERT INTO inventory_transactions (item_id, transaction_type, reference_type, reference_id,
                                               quantity, unit_cost, total_cost, balance_quantity, notes)
            SELECT ?, 'sale', 'sales_order', ?, ?, ?, ?,
                   (SELECT quantity_in_stock FROM items WHERE id = ?),
                   'Sale from SO: ' || (SELECT so_number FROM sales_orders WHERE id = ?)
            FROM items WHERE id = ?
          `, [item.item_id, req.params.id, -item.quantity, item.cost_price,
              -(item.quantity * item.cost_price), item.item_id, req.params.id, item.item_id]);
        });

        // Create journal entries for the sale
        createJournalEntry({
          entry_date: new Date().toISOString().split('T')[0],
          description: `Sales Order ${so.so_number}`,
          reference_type: 'sales_order',
          reference_id: req.params.id,
          lines: [
            {
              account_code: '1100',
              account_name: 'Accounts Receivable',
              debit_amount: so.total_amount,
              credit_amount: 0,
              description: 'Amount due from customer'
            },
            {
              account_code: '4000',
              account_name: 'Sales Revenue',
              debit_amount: 0,
              credit_amount: so.total_amount,
              description: 'Sales revenue'
            }
          ]
        }, () => {});

        // Record COGS
        createJournalEntry({
          entry_date: new Date().toISOString().split('T')[0],
          description: `COGS for Sales Order ${so.so_number}`,
          reference_type: 'sales_order',
          reference_id: req.params.id,
          lines: [
            {
              account_code: '5000',
              account_name: 'Cost of Goods Sold',
              debit_amount: totalCost,
              credit_amount: 0,
              description: 'Cost of goods sold'
            },
            {
              account_code: '1200',
              account_name: 'Inventory',
              debit_amount: 0,
              credit_amount: totalCost,
              description: 'Inventory reduction'
            }
          ]
        }, () => {});

        // Update SO status
        db.run('UPDATE sales_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
               [status, req.params.id], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Sales order confirmed and inventory updated' });
        });
      });
    });
  } else {
    // Just update status
    db.run('UPDATE sales_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
           [status, req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Sales order not found' });
      }
      res.json({ message: 'Sales order status updated successfully' });
    });
  }
};

// Update payment status
exports.updatePaymentStatus = (req, res) => {
  const { payment_status, payment_method } = req.body;
  const validStatuses = ['unpaid', 'partial', 'paid'];

  if (!validStatuses.includes(payment_status)) {
    return res.status(400).json({ error: 'Invalid payment status' });
  }

  db.run('UPDATE sales_orders SET payment_status = ?, payment_method = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
         [payment_status, payment_method, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Sales order not found' });
    }
    res.json({ message: 'Payment status updated successfully' });
  });
};

// Delete sales order
exports.deleteSalesOrder = (req, res) => {
  db.get('SELECT status FROM sales_orders WHERE id = ?', [req.params.id], (err, so) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!so) {
      return res.status(404).json({ error: 'Sales order not found' });
    }
    if (so.status !== 'pending') {
      return res.status(400).json({ error: 'Only orders with status "pending" can be deleted' });
    }

    db.run('DELETE FROM sales_orders WHERE id = ?', [req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Sales order deleted successfully' });
    });
  });
};
