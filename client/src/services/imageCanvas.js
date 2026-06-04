/**
 * Canvas-based certificate and label image generation.
 * Replaces the server-side sharp-based image generation for in-browser use.
 */

const FONT_STACK = "'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Helvetica Neue', sans-serif"
const PRIMARY_COLOR = '#1a6b3c'
const SECONDARY_COLOR = '#2d8f5e'
const BG_COLOR = '#ffffff'
const TEXT_COLOR = '#333333'
const LABEL_COLOR = '#666666'
const BORDER_LIGHT = '#cccccc'

/**
 * Load an image from a data URL or blob URL.
 * @param {string} url - Image URL
 * @returns {Promise<HTMLImageElement>} Loaded image
 */
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

/**
 * Format date to YYYY-MM-DD HH:mm:ss
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
function formatDate(date) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * Format date to YYYY-MM-DD
 * @param {Date|string} date - Date to format
 * @returns {string} Short date
 */
function formatShortDate(date) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Get the promise basis text by code.
 * @param {number} code - Promise basis code
 * @returns {string} Promise basis text
 */
function getBasisText(code) {
  const map = {
    1: '质量安全控制符合要求',
    2: '自行检测合格',
    3: '委托检测合格',
  }
  return map[code] || '未知'
}

/**
 * Draw rounded rectangle on canvas.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - Start X
 * @param {number} y - Start Y
 * @param {number} w - Width
 * @param {number} h - Height
 * @param {number} r - Corner radius
 */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * Generate a certificate image as a data URL.
 * @param {Object} cert - Certificate data object
 * @param {string} qrDataUrl - QR code data URL
 * @returns {Promise<string>} PNG data URL
 */
export async function generateCertImageDataUrl(cert, qrDataUrl) {
  const W = 600
  const H = 700
  const scale = 2 // 2x for retina quality
  const canvas = new OffscreenCanvas(W * scale, H * scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)

  const qrImg = await loadImage(qrDataUrl)

  // White background
  ctx.fillStyle = BG_COLOR
  ctx.fillRect(0, 0, W, H)

  // Outer border
  ctx.strokeStyle = PRIMARY_COLOR
  ctx.lineWidth = 4
  roundRect(ctx, 20, 20, W - 40, H - 40, 4)
  ctx.stroke()

  // Inner border
  ctx.strokeStyle = SECONDARY_COLOR
  ctx.lineWidth = 1
  roundRect(ctx, 30, 30, W - 60, H - 60, 2)
  ctx.stroke()

  // Title
  ctx.fillStyle = PRIMARY_COLOR
  ctx.font = `bold 24px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText('承诺达标合格证', W / 2, 85)

  // Title underline
  ctx.strokeStyle = SECONDARY_COLOR
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(200, 100)
  ctx.lineTo(400, 100)
  ctx.stroke()

  // === Promise section ===
  ctx.fillStyle = TEXT_COLOR
  ctx.font = `bold 16px ${FONT_STACK}`
  ctx.textAlign = 'left'
  ctx.fillText('承 诺 事 项：', 50, 145)

  ctx.font = `14px ${FONT_STACK}`
  ctx.fillText('1. 未使用禁用农药、兽药及其他化合物', 50, 170)
  ctx.fillText('2. 使用的常规农药、兽药残留不超标', 50, 194)

  ctx.font = `bold 16px ${FONT_STACK}`
  ctx.fillText('承 诺 依 据：', 50, 228)

  ctx.font = `14px ${FONT_STACK}`
  const basisText = getBasisText(cert.promiseBasis)
  ctx.fillText(`☑ ${basisText}`, 50, 255)

  // Separator
  ctx.strokeStyle = BORDER_LIGHT
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(50, 280)
  ctx.lineTo(W - 50, 280)
  ctx.stroke()

  // === Product info ===
  ctx.font = `bold 16px ${FONT_STACK}`
  ctx.fillText('产 品 信 息', 50, 310)

  ctx.font = `14px ${FONT_STACK}`
  ctx.fillText(`产品名称：${cert.productName}`, 50, 340)
  ctx.fillText(`产品数量：${cert.productQty} ${cert.unit}`, 50, 366)
  ctx.fillText(`产    地：${cert.origin}`, 50, 392)

  // Separator
  ctx.beginPath()
  ctx.moveTo(50, 410)
  ctx.lineTo(W - 50, 410)
  ctx.stroke()

  // === Issuer info ===
  ctx.font = `bold 16px ${FONT_STACK}`
  ctx.fillText('开 具 信 息', 50, 440)

  ctx.font = `14px ${FONT_STACK}`
  ctx.fillText(`承诺主体：${cert.issuerName}`, 50, 468)
  ctx.fillText(`联系方式：${cert.issuerPhone || '-'}`, 50, 494)
  ctx.fillText(`合格证编号：${cert.certNo}`, 50, 520)
  ctx.fillText(`开具时间：${formatDate(cert.issueTime)}`, 50, 546)

  // QR Code
  const qrX = W - 50 - 120
  const qrY = H - 50 - 120
  ctx.drawImage(qrImg, qrX, qrY, 120, 120)
  ctx.fillStyle = LABEL_COLOR
  ctx.font = `11px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText('扫码查验真伪', qrX + 60, qrY + 138)

  // Footer
  ctx.fillStyle = '#999999'
  ctx.font = `11px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText(
    '本合格证依据《农产品质量安全承诺达标合格证管理办法》开具',
    W / 2,
    H - 22
  )

  // Watermark
  ctx.fillStyle = 'rgba(200, 200, 200, 0.35)'
  ctx.font = `14px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText('八仙联萌', W - 80, H - 50)

  // Export as PNG data URL
  const blob = await canvas.convertToBlob({ type: 'image/png' })
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
}

/**
 * Generate a label image as a data URL.
 * @param {Object} cert - Certificate data object
 * @param {string} qrDataUrl - QR code data URL
 * @returns {Promise<string>} PNG data URL
 */
export async function generateLabelImageDataUrl(cert, qrDataUrl) {
  const W = 400
  const H = 280
  const scale = 2
  const canvas = new OffscreenCanvas(W * scale, H * scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)

  const qrImg = await loadImage(qrDataUrl)

  // White background with rounded corners
  ctx.fillStyle = BG_COLOR
  roundRect(ctx, 0, 0, W, H, 4)
  ctx.fill()

  // Green header bar
  ctx.fillStyle = PRIMARY_COLOR
  roundRect(ctx, 6, 6, W - 12, 42, 3)
  ctx.fill()

  // Header title
  ctx.fillStyle = '#ffffff'
  ctx.font = `bold 22px ${FONT_STACK}`
  ctx.textAlign = 'left'
  ctx.fillText('承诺达标合格证', 16, 32)

  // Product name
  ctx.fillStyle = TEXT_COLOR
  ctx.font = `12px ${FONT_STACK}`
  ctx.textAlign = 'left'
  ctx.fillText(`产品名称: ${cert.productName}`, 16, 80)

  // Cert number
  ctx.fillText(`编号: ${cert.certNo}`, 16, 105)

  // Issue date
  ctx.fillText(`日期: ${formatShortDate(cert.issueTime)}`, 16, 130)

  // QR Code
  ctx.drawImage(qrImg, 280, 60, 100, 100)

  // "扫码查验" text
  ctx.fillStyle = LABEL_COLOR
  ctx.font = `10px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText('扫码查验', 330, 175)

  // Watermark
  ctx.fillStyle = 'rgba(200, 200, 200, 0.35)'
  ctx.font = `10px ${FONT_STACK}`
  ctx.textAlign = 'center'
  ctx.fillText('八仙联萌', 360, 260)

  // Export
  const blob = await canvas.convertToBlob({ type: 'image/png' })
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
}

// Re-export formatDate/formatShortDate for consistency
export { formatDate, formatShortDate }
