import initSqlJs from 'sql.js'
import schema from '../db/schema.sql?raw'

let db = null

/**
 * Initialize the SQL.js database.
 * Attempts to load an existing DB from localStorage; falls back to fresh schema.
 * @returns {Promise<Object>} database instance
 */
export async function initDatabase() {
  if (db) return db

  const SQL = await initSqlJs({
    locateFile: (file) => '/sql-wasm.wasm',
  })

  // Try to load existing database from localStorage
  const saved = localStorage.getItem('certificate_db')
  if (saved) {
    try {
      const buffer = Uint8Array.from(atob(saved), (c) => c.charCodeAt(0))
      db = new SQL.Database(buffer)
    } catch {
      console.warn('Failed to load saved DB, creating new one')
      db = new SQL.Database()
    }
  } else {
    db = new SQL.Database()
  }

  // Run schema to ensure tables exist
  db.run(schema)
  persistDatabase()

  return db
}

/**
 * Persist the current database to localStorage as base64.
 */
export function persistDatabase() {
  if (!db) return
  const data = db.export()
  const binary = Array.from(data)
    .map((b) => String.fromCharCode(b))
    .join('')
  localStorage.setItem('certificate_db', btoa(binary))
}

/**
 * Get the database instance (must call initDatabase first).
 * @returns {Object}
 */
export function getDatabase() {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.')
  return db
}

/**
 * Execute a query that returns rows.
 * @param {string} sql - SQL query
 * @param {Array} params - Query parameters
 * @returns {Array<Object>} Array of row objects
 */
export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length > 0) stmt.bind(params)
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

/**
 * Execute a query and return the first row.
 * @param {string} sql - SQL query
 * @param {Array} params - Query parameters
 * @returns {Object|null} First row or null
 */
export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params)
  return rows.length > 0 ? rows[0] : null
}

/**
 * Execute a write statement (INSERT, UPDATE, DELETE).
 * @param {string} sql - SQL statement
 * @param {Array} params - Statement parameters
 * @returns {Object} Result with affectedRows and insertId
 */
export function execute(sql, params = []) {
  db.run(sql, params)
  persistDatabase()
  const lastId = db.exec("SELECT last_insert_rowid() as id")
  const affectedRows = db.getRowsModified()
  const insertId = lastId.length > 0 ? lastId[0].values[0][0] : null
  return { affectedRows, insertId }
}

/**
 * Export database as Uint8Array for backup.
 * @returns {Uint8Array}
 */
export function exportDatabase() {
  return db.export()
}
