const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '..', 'erp_database.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the ERP database.');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Vendors Table
    db.run(`
      CREATE TABLE IF NOT EXISTS vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        city TEXT,
        country TEXT,
        description TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Clients Table
    db.run(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT, -- individual, company, group
        phone TEXT,
        email TEXT,
        address TEXT,
        city TEXT,
        country TEXT,
        company_name TEXT,
        tax_id TEXT,
        description TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Items/Products Table
    db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_number TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT,
        unit TEXT DEFAULT 'unit',
        base_cost REAL DEFAULT 0,
        selling_price REAL DEFAULT 0,
        margin_percentage REAL DEFAULT 0,
        quantity_in_stock INTEGER DEFAULT 0,
        reorder_level INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Purchase Orders Table
    db.run(`
      CREATE TABLE IF NOT EXISTS purchase_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        po_number TEXT UNIQUE NOT NULL,
        vendor_id INTEGER NOT NULL,
        order_date DATE NOT NULL,
        expected_delivery_date DATE,
        status TEXT DEFAULT 'created', -- created, purchased, invoiced, cancelled
        subtotal REAL DEFAULT 0,
        discount_percentage REAL DEFAULT 0,
        discount_amount REAL DEFAULT 0,
        tax_percentage REAL DEFAULT 0,
        tax_amount REAL DEFAULT 0,
        total_amount REAL DEFAULT 0,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )
    `);

    // Purchase Order Items Table
    db.run(`
      CREATE TABLE IF NOT EXISTS purchase_order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        po_id INTEGER NOT NULL,
        item_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        discount_percentage REAL DEFAULT 0,
        discount_amount REAL DEFAULT 0,
        line_total REAL NOT NULL,
        received_quantity INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
        FOREIGN KEY (item_id) REFERENCES items(id)
      )
    `);

    // Sales Orders Table
    db.run(`
      CREATE TABLE IF NOT EXISTS sales_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        so_number TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        order_date DATE NOT NULL,
        delivery_date DATE,
        status TEXT DEFAULT 'pending', -- pending, confirmed, shipped, delivered, cancelled
        subtotal REAL DEFAULT 0,
        discount_percentage REAL DEFAULT 0,
        discount_amount REAL DEFAULT 0,
        tax_percentage REAL DEFAULT 0,
        tax_amount REAL DEFAULT 0,
        total_amount REAL DEFAULT 0,
        payment_status TEXT DEFAULT 'unpaid', -- unpaid, partial, paid
        payment_method TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id)
      )
    `);

    // Sales Order Items Table
    db.run(`
      CREATE TABLE IF NOT EXISTS sales_order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        so_id INTEGER NOT NULL,
        item_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        cost_price REAL NOT NULL,
        margin_amount REAL NOT NULL,
        discount_percentage REAL DEFAULT 0,
        discount_amount REAL DEFAULT 0,
        line_total REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (so_id) REFERENCES sales_orders(id) ON DELETE CASCADE,
        FOREIGN KEY (item_id) REFERENCES items(id)
      )
    `);

    // Inventory Transactions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS inventory_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id INTEGER NOT NULL,
        transaction_type TEXT NOT NULL, -- purchase, sale, adjustment, return
        reference_type TEXT, -- purchase_order, sales_order, adjustment
        reference_id INTEGER,
        quantity INTEGER NOT NULL,
        unit_cost REAL,
        total_cost REAL,
        balance_quantity INTEGER NOT NULL,
        transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        notes TEXT,
        created_by TEXT,
        FOREIGN KEY (item_id) REFERENCES items(id)
      )
    `);

    // General Journal Entries Table
    db.run(`
      CREATE TABLE IF NOT EXISTS journal_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_number TEXT UNIQUE NOT NULL,
        entry_date DATE NOT NULL,
        description TEXT,
        reference_type TEXT, -- purchase_order, sales_order, payment, adjustment
        reference_id INTEGER,
        total_debit REAL DEFAULT 0,
        total_credit REAL DEFAULT 0,
        status TEXT DEFAULT 'posted', -- draft, posted, reversed
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT
      )
    `);

    // Journal Entry Lines Table
    db.run(`
      CREATE TABLE IF NOT EXISTS journal_entry_lines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id INTEGER NOT NULL,
        account_code TEXT NOT NULL,
        account_name TEXT NOT NULL,
        description TEXT,
        debit_amount REAL DEFAULT 0,
        credit_amount REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (entry_id) REFERENCES journal_entries(id) ON DELETE CASCADE
      )
    `);

    // Chart of Accounts Table
    db.run(`
      CREATE TABLE IF NOT EXISTS chart_of_accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_code TEXT UNIQUE NOT NULL,
        account_name TEXT NOT NULL,
        account_type TEXT NOT NULL, -- asset, liability, equity, revenue, expense
        category TEXT,
        parent_account_code TEXT,
        is_active INTEGER DEFAULT 1,
        balance REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Payments Table
    db.run(`
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        payment_number TEXT UNIQUE NOT NULL,
        payment_type TEXT NOT NULL, -- purchase_payment, sales_receipt
        reference_type TEXT, -- purchase_order, sales_order
        reference_id INTEGER,
        party_id INTEGER, -- vendor_id or client_id
        party_type TEXT, -- vendor, client
        payment_date DATE NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT,
        bank_account TEXT,
        reference_number TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Pricing Rules Table (for group pricing)
    db.run(`
      CREATE TABLE IF NOT EXISTS pricing_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rule_name TEXT NOT NULL,
        rule_type TEXT NOT NULL, -- item_group, specific_items, client_group
        margin_percentage REAL,
        markup_percentage REAL,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Pricing Rule Items Table
    db.run(`
      CREATE TABLE IF NOT EXISTS pricing_rule_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pricing_rule_id INTEGER NOT NULL,
        item_id INTEGER NOT NULL,
        custom_price REAL,
        FOREIGN KEY (pricing_rule_id) REFERENCES pricing_rules(id) ON DELETE CASCADE,
        FOREIGN KEY (item_id) REFERENCES items(id)
      )
    `);

    // Insert default chart of accounts
    db.run(`
      INSERT OR IGNORE INTO chart_of_accounts (account_code, account_name, account_type, category)
      VALUES
        ('1000', 'Cash', 'asset', 'current_assets'),
        ('1100', 'Accounts Receivable', 'asset', 'current_assets'),
        ('1200', 'Inventory', 'asset', 'current_assets'),
        ('1500', 'Fixed Assets', 'asset', 'fixed_assets'),
        ('2000', 'Accounts Payable', 'liability', 'current_liabilities'),
        ('2100', 'Short Term Loans', 'liability', 'current_liabilities'),
        ('3000', 'Owner Equity', 'equity', 'equity'),
        ('3100', 'Retained Earnings', 'equity', 'equity'),
        ('4000', 'Sales Revenue', 'revenue', 'operating_revenue'),
        ('5000', 'Cost of Goods Sold', 'expense', 'direct_costs'),
        ('6000', 'Operating Expenses', 'expense', 'operating_expenses'),
        ('6100', 'Salaries Expense', 'expense', 'operating_expenses'),
        ('6200', 'Rent Expense', 'expense', 'operating_expenses'),
        ('6300', 'Utilities Expense', 'expense', 'operating_expenses')
    `);

    console.log('Database tables initialized successfully.');
  });
}

module.exports = db;
