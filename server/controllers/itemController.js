const db = require('../database');

// Get all items
exports.getAllItems = (req, res) => {
  const query = 'SELECT * FROM items ORDER BY created_at DESC';
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get item by ID
exports.getItemById = (req, res) => {
  const query = 'SELECT * FROM items WHERE id = ?';
  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(row);
  });
};

// Create new item
exports.createItem = (req, res) => {
  const { item_number, name, description, category, unit, base_cost, selling_price, margin_percentage, reorder_level } = req.body;

  if (!item_number || !name) {
    return res.status(400).json({ error: 'Item number and name are required' });
  }

  const query = `
    INSERT INTO items (item_number, name, description, category, unit, base_cost, selling_price, margin_percentage, reorder_level)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [item_number, name, description, category, unit, base_cost || 0, selling_price || 0, margin_percentage || 0, reorder_level || 0], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Item number already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Item created successfully' });
  });
};

// Update item
exports.updateItem = (req, res) => {
  const { item_number, name, description, category, unit, base_cost, selling_price, margin_percentage, reorder_level, status } = req.body;

  const query = `
    UPDATE items
    SET item_number = ?, name = ?, description = ?, category = ?, unit = ?,
        base_cost = ?, selling_price = ?, margin_percentage = ?, reorder_level = ?,
        status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [item_number, name, description, category, unit, base_cost, selling_price, margin_percentage, reorder_level, status, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item updated successfully' });
  });
};

// Update item stock quantity
exports.updateItemStock = (item_id, quantity_change, callback) => {
  const query = `
    UPDATE items
    SET quantity_in_stock = quantity_in_stock + ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [quantity_change, item_id], function(err) {
    if (callback) callback(err, this);
  });
};

// Delete item
exports.deleteItem = (req, res) => {
  const query = 'DELETE FROM items WHERE id = ?';
  db.run(query, [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
  });
};

// Get items by category
exports.getItemsByCategory = (req, res) => {
  const query = 'SELECT * FROM items WHERE category = ? ORDER BY name';
  db.all(query, [req.params.category], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get low stock items
exports.getLowStockItems = (req, res) => {
  const query = 'SELECT * FROM items WHERE quantity_in_stock <= reorder_level AND status = "active" ORDER BY quantity_in_stock';
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};
