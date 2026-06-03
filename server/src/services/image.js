const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { getQRCodeDataUrl } = require('./qrcode');
const { dirs } = require('../paths');

const IMG_DIR = dirs.images;

/**
 * Format date to YYYY-MM-DD HH:mm:ss
 */
function formatDate(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Build the certificate image SVG content.
 * @param {Object} cert - Certificate data
 * @param {string} qrDataUrl - QR code as base64 data URL
 * @returns {string} SVG markup
 */
function buildCertSvg(cert, qrDataUrl) {
  const { productName, productQty, unit, origin, promiseBasis, issuerName, issuerPhone, certNo, issueTime } = cert;

  const promiseBasisText = {
    1: '质量安全控制符合要求',
    2: '自行检测合格',
    3: '委托检测合格',
  }[promiseBasis] || '未知';

  const w = 600;
  const h = 600;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <style>
        text { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; }
        .title { font-size: 24px; font-weight: bold; fill: #1a6b3c; text-anchor: middle; }
        .section-title { font-size: 16px; font-weight: bold; fill: #333; }
        .body-text { font-size: 14px; fill: #333; }
        .label-text { fill: #666; font-size: 11px; text-anchor: middle; }
        .footer-text { fill: #999; font-size: 11px; text-anchor: middle; }
      </style>
    </defs>

    <!-- White background -->
    <rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff" />

    <!-- Outer border -->
    <rect x="20" y="20" width="${w - 40}" height="${h - 40}" fill="none" stroke="#1a6b3c" stroke-width="4" rx="4" />

    <!-- Inner border -->
    <rect x="30" y="30" width="${w - 60}" height="${h - 60}" fill="none" stroke="#2d8f5e" stroke-width="1" rx="2" />

    <!-- Title -->
    <text x="${w / 2}" y="85" class="title">承诺达标合格证</text>
    <line x1="200" y1="100" x2="400" y2="100" stroke="#2d8f5e" stroke-width="2" />

    <!-- Promise section -->
    <text x="50" y="145" class="section-title">承 诺 事 项：</text>
    <text x="50" y="170" class="body-text">1. 未使用禁用农药、兽药及其他化合物</text>
    <text x="50" y="194" class="body-text">2. 使用的常规农药、兽药残留不超标</text>

    <text x="50" y="228" class="section-title">承 诺 依 据：</text>
    <text x="50" y="255" class="body-text">☑ ${promiseBasisText}</text>

    <!-- Separator -->
    <line x1="50" y1="280" x2="${w - 50}" y2="280" stroke="#ccc" stroke-width="1" />

    <!-- Product info -->
    <text x="50" y="310" class="section-title">产 品 信 息</text>
    <text x="50" y="340" class="body-text">产品名称：${productName}</text>
    <text x="50" y="366" class="body-text">产品数量：${productQty} ${unit}</text>
    <text x="50" y="392" class="body-text">产    地：${origin}</text>

    <!-- Separator -->
    <line x1="50" y1="410" x2="${w - 50}" y2="410" stroke="#ccc" stroke-width="1" />

    <!-- Issuer info -->
    <text x="50" y="440" class="section-title">开 具 信 息</text>
    <text x="50" y="468" class="body-text">承诺主体：${issuerName}</text>
    <text x="50" y="494" class="body-text">联系方式：${issuerPhone}</text>
    <text x="50" y="520" class="body-text">合格证编号：${certNo}</text>
    <text x="50" y="546" class="body-text">开具时间：${issueTime}</text>

    <!-- QR Code -->
    <image x="${w - 50 - 120}" y="${h - 50 - 120}" width="120" height="120" href="${qrDataUrl}" />
    <text x="${w - 50 - 60}" y="${h - 50 - 120 + 138}" class="label-text">扫码查验真伪</text>

    <!-- Footer -->
    <text x="${w / 2}" y="${h - 22}" class="footer-text">本合格证依据《农产品质量安全承诺达标合格证管理办法》开具</text>

    <!-- Watermark -->
    <text x="${w - 80}" y="${h - 50}" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="14" fill="rgba(200, 200, 200, 0.5)" text-anchor="middle">八仙联萌</text>
  </svg>`;
}

/**
 * Generate a certificate image as PNG.
 * @param {Object} cert - Certificate data object
 * @param {string} [baseUrl] - Server base URL for QR code content
 * @param {string} [ossImageUrl] - OSS image URL for QR code content
 * @returns {Promise<string>} - File path of the generated image
 */
async function generateCertificateImage(cert, baseUrl = '', ossImageUrl = '') {
  // Format dates
  const formattedCert = {
    ...cert,
    issueTime: formatDate(cert.issueTime),
  };

  // Get QR code as data URL (embed into SVG)
  const qrDataUrl = await getQRCodeDataUrl(cert.certNo, baseUrl, ossImageUrl);

  // Build SVG and convert to PNG
  const svg = buildCertSvg(formattedCert, qrDataUrl);
  const filePath = path.join(IMG_DIR, `${cert.certNo}.png`);
  await sharp(Buffer.from(svg)).png().toFile(filePath);

  return filePath;
}

module.exports = { generateCertificateImage };

