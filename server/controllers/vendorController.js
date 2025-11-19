const db = require('../database');

// Get all vendors
exports.getAllVendors = (req, res) => {
  const query = 'SELECT * FROM vendors ORDER BY created_at DESC';
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get vendor by ID
exports.getVendorById = (req, res) => {
  const query = 'SELECT * FROM vendors WHERE id = ?';
  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Vendor not found' });
    }
    res.json(row);
  });
};

// Create new vendor
exports.createVendor = (req, res) => {
  const { name, phone, email, address, city, country, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Vendor name is required' });
  }

  const query = `
    INSERT INTO vendors (name, phone, email, address, city, country, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [name, phone, email, address, city, country, description], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Vendor created successfully' });
  });
};

// Update vendor
exports.updateVendor = (req, res) => {
  const { name, phone, email, address, city, country, description, status } = req.body;

  const query = `
    UPDATE vendors
    SET name = ?, phone = ?, email = ?, address = ?, city = ?, country = ?,
        description = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [name, phone, email, address, city, country, description, status, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }
    res.json({ message: 'Vendor updated successfully' });
  });
};

// Delete vendor
exports.deleteVendor = (req, res) => {
  const query = 'DELETE FROM vendors WHERE id = ?';
  db.run(query, [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }
    res.json({ message: 'Vendor deleted successfully' });
  });
};
