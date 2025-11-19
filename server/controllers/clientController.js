const db = require('../database');

// Get all clients
exports.getAllClients = (req, res) => {
  const query = 'SELECT * FROM clients ORDER BY created_at DESC';
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get client by ID
exports.getClientById = (req, res) => {
  const query = 'SELECT * FROM clients WHERE id = ?';
  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(row);
  });
};

// Create new client
exports.createClient = (req, res) => {
  const { name, type, phone, email, address, city, country, company_name, tax_id, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Client name is required' });
  }

  const query = `
    INSERT INTO clients (name, type, phone, email, address, city, country, company_name, tax_id, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [name, type, phone, email, address, city, country, company_name, tax_id, description], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Client created successfully' });
  });
};

// Update client
exports.updateClient = (req, res) => {
  const { name, type, phone, email, address, city, country, company_name, tax_id, description, status } = req.body;

  const query = `
    UPDATE clients
    SET name = ?, type = ?, phone = ?, email = ?, address = ?, city = ?, country = ?,
        company_name = ?, tax_id = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [name, type, phone, email, address, city, country, company_name, tax_id, description, status, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json({ message: 'Client updated successfully' });
  });
};

// Delete client
exports.deleteClient = (req, res) => {
  const query = 'DELETE FROM clients WHERE id = ?';
  db.run(query, [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json({ message: 'Client deleted successfully' });
  });
};
