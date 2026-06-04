-- Certificate database schema
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  certNo TEXT UNIQUE NOT NULL,
  productName TEXT NOT NULL,
  productCategory TEXT DEFAULT '99',
  productQty REAL NOT NULL,
  unit TEXT NOT NULL,
  origin TEXT NOT NULL,
  promiseContent TEXT NOT NULL,
  promiseBasis INTEGER NOT NULL DEFAULT 1,
  issuerId INTEGER NOT NULL DEFAULT 0,
  issuerName TEXT NOT NULL,
  issuerPhone TEXT DEFAULT '',
  issueTime TEXT NOT NULL,
  validUntil TEXT,
  qrCodeUrl TEXT DEFAULT '',
  imageUrl TEXT DEFAULT '',
  status INTEGER DEFAULT 1,
  createdAt TEXT DEFAULT (datetime('now', 'localtime')),
  updatedAt TEXT DEFAULT (datetime('now', 'localtime'))
);
