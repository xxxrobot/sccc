import { queryAll, queryOne, execute } from './database'
import { generateQRDataUrl } from './qrcode'
import { generateCertImageDataUrl, generateLabelImageDataUrl } from './imageCanvas'

/**
 * Generate a certificate number: YYYYMMDD-XXXXXXXXX
 * @returns {string} Certificate number
 */
function generateCertNo() {
  const now = new Date()
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = Math.random().toString(36).substring(2, 11).toUpperCase()
  return `${datePart}-${randomPart}`
}

/**
 * Format date to YYYY-MM-DD HH:mm:ss
 * @param {Date|string} date - Date object or ISO string
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * Format date to YYYY-MM-DD
 * @param {Date|string} date - Date object or ISO string
 * @returns {string} Short date string
 */
function formatShortDate(date) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Create a new certificate with generated image and QR code.
 * @param {Object} data - Certificate data
 * @param {string} data.productName - Product name
 * @param {string} data.productCategory - Product category code
 * @param {number} data.productQty - Product quantity
 * @param {string} data.unit - Unit of measurement
 * @param {string} data.origin - Origin location
 * @param {number} data.promiseBasis - Promise basis (1/2/3)
 * @param {string} data.issuerName - Issuer name
 * @param {string} data.issuerPhone - Issuer phone
 * @returns {Promise<Object>} Created certificate with image URLs
 */
export async function createCertificate(data) {
  const certNo = generateCertNo()
  const now = new Date()
  const validUntil = new Date(now)
  validUntil.setFullYear(validUntil.getFullYear() + 1)

  const promiseContent = JSON.stringify([
    '未使用禁用农药、兽药及其他化合物',
    '使用的常规农药、兽药残留不超标',
  ])

  const certRecord = {
    certNo,
    productName: data.productName,
    productCategory: data.productCategory || '99',
    productQty: data.productQty,
    unit: data.unit,
    origin: data.origin,
    promiseContent,
    promiseBasis: data.promiseBasis || 1,
    issuerId: data.issuerId || 0,
    issuerName: data.issuerName,
    issuerPhone: data.issuerPhone || '',
    issueTime: formatDate(now),
    validUntil: formatDate(validUntil),
    status: 1,
  }

  // Generate QR code data URL
  const qrDataUrl = await generateQRDataUrl(certNo)

  // Generate certificate image as data URL
  const imageDataUrl = await generateCertImageDataUrl(certRecord, qrDataUrl)

  // Generate label image as data URL
  const labelDataUrl = await generateLabelImageDataUrl(certRecord, qrDataUrl)

  certRecord.imageUrl = imageDataUrl
  certRecord.qrCodeUrl = qrDataUrl

  // Store in database
  const sql = `INSERT INTO certificates (
    certNo, productName, productCategory, productQty, unit, origin,
    promiseContent, promiseBasis, issuerId, issuerName, issuerPhone,
    issueTime, validUntil, qrCodeUrl, imageUrl, status
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

  const result = execute(sql, [
    certRecord.certNo,
    certRecord.productName,
    certRecord.productCategory,
    certRecord.productQty,
    certRecord.unit,
    certRecord.origin,
    certRecord.promiseContent,
    certRecord.promiseBasis,
    certRecord.issuerId,
    certRecord.issuerName,
    certRecord.issuerPhone,
    certRecord.issueTime,
    certRecord.validUntil,
    certRecord.qrCodeUrl,
    certRecord.imageUrl,
    certRecord.status,
  ])

  return { ...certRecord, id: result.insertId, labelDataUrl }
}

/**
 * List certificates with pagination.
 * @param {Object} params - { page, pageSize }
 * @returns {Promise<Object>} { list, total, page, pageSize }
 */
export async function listCertificates(params = {}) {
  const page = params.page || 1
  const pageSize = params.pageSize || 20
  const offset = (page - 1) * pageSize

  const countResult = queryOne('SELECT COUNT(*) as total FROM certificates')
  const total = countResult ? countResult.total : 0

  const rows = queryAll(
    'SELECT * FROM certificates ORDER BY createdAt DESC LIMIT ? OFFSET ?',
    [pageSize, offset]
  )

  return { list: rows, total, page, pageSize }
}

/**
 * Get certificate detail by ID.
 * @param {number} id - Certificate ID
 * @returns {Promise<Object|null>} Certificate object or null
 */
export async function getCertificateDetail(id) {
  return queryOne('SELECT * FROM certificates WHERE id = ?', [id])
}

/**
 * Query certificate by certNo.
 * @param {string} certNo - Certificate number
 * @returns {Promise<Object|null>} Certificate object or null
 */
export async function queryCertificate(certNo) {
  return queryOne('SELECT * FROM certificates WHERE certNo = ?', [certNo])
}

/**
 * Void a certificate by ID.
 * @param {number} id - Certificate ID
 * @returns {Promise<boolean>} Success status
 */
export async function voidCertificate(id) {
  execute('UPDATE certificates SET status = 0, updatedAt = ? WHERE id = ?', [
    formatDate(new Date()),
    id,
  ])
  return true
}

/**
 * Verify a certificate by certNo.
 * @param {string} certNo - Certificate number
 * @returns {Promise<Object>} Verification result
 */
export async function verifyCertificate(certNo) {
  const cert = await queryCertificate(certNo)
  if (!cert) {
    return { valid: false, message: 'Certificate not found' }
  }

  const now = new Date()
  const validUntil = cert.validUntil ? new Date(cert.validUntil) : null
  const isValid = cert.status === 1 && (!validUntil || validUntil > now)

  return {
    valid: isValid,
    status: cert.status,
    issuerName: cert.issuerName,
    productName: cert.productName,
    issueTime: cert.issueTime,
    validUntil: cert.validUntil,
    message: isValid ? 'Certificate is valid' : 'Certificate is invalid or expired',
  }
}

/**
 * Get label image for a certificate.
 * @param {number} id - Certificate ID
 * @returns {Promise<string|null>} Label data URL or null
 */
export async function getCertificateLabel(id) {
  const cert = await getCertificateDetail(id)
  if (!cert) return null

  const qrDataUrl = cert.qrCodeUrl || await generateQRDataUrl(cert.certNo)
  return generateLabelImageDataUrl(cert, qrDataUrl)
}

export { formatShortDate, formatDate }
