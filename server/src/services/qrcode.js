const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");
const { dirs } = require("../paths");

const QR_DIR = dirs.qrcodes;
function buildVerifyUrl(certNo, baseUrl) {
  if (!baseUrl) return certNo;
  const normalized = baseUrl.replace(/\/+$/, "");
  return normalized + "/verify.html?certNo=" + encodeURIComponent(certNo);
}

async function generateQRCode(certNo, baseUrl, ossImageUrl) {
  baseUrl = baseUrl || "";
  ossImageUrl = ossImageUrl || "";
  const content = ossImageUrl || buildVerifyUrl(certNo, baseUrl);
  const filePath = path.join(QR_DIR, certNo + ".png");
  await QRCode.toFile(filePath, content, { width: 300, margin: 2, color: { dark: "#000000", light: "#ffffff" } });
  return filePath;
}

async function getQRCodeDataUrl(certNo, baseUrl, ossImageUrl) {
  baseUrl = baseUrl || "";
  ossImageUrl = ossImageUrl || "";
  const content = ossImageUrl || buildVerifyUrl(certNo, baseUrl);
  return await QRCode.toDataURL(content, { width: 200, margin: 2 });
}

module.exports = { generateQRCode, getQRCodeDataUrl };
