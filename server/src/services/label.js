const sharp = require("sharp");
const path = require("path");
const fs = require("fs");
const { getQRCodeDataUrl } = require("./qrcode");
const { dirs } = require("../paths");

const LABEL_DIR = dirs.labels;

function formatShortDate(date) {
  const d = new Date(date);
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

async function generateLabelImage(cert, baseUrl, ossImageUrl) {
  baseUrl = baseUrl || "";
  ossImageUrl = ossImageUrl || "";
  const qrDataUrl = await getQRCodeDataUrl(cert.certNo, baseUrl, ossImageUrl);
  const filePath = path.join(LABEL_DIR, cert.certNo + ".png");
  const svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400\" height=\"280\">";
  svg += "<rect x=\"0\" y=\"0\" width=\"400\" height=\"280\" fill=\"#fff\" rx=\"4\"/>";
  svg += "<rect x=\"6\" y=\"6\" width=\"388\" height=\"42\" fill=\"#1a6b3c\" rx=\"3\"/>";
  svg += "<text x=\"16\" y=\"32\" font-family=\"Microsoft YaHei,PingFang SC,sans-serif\" font-size=\"22\" font-weight=\"bold\" fill=\"#fff\">承诺达标合格证</text>";
  svg += "<text x=\"16\" y=\"80\" font-family=\"Microsoft YaHei,PingFang SC,sans-serif\" font-size=\"12\" fill=\"#333\">产品名称: " + cert.productName + "</text>";
  svg += "<text x=\"16\" y=\"105\" font-family=\"Microsoft YaHei,PingFang SC,sans-serif\" font-size=\"12\" fill=\"#333\">编号: " + cert.certNo + "</text>";
  svg += "<text x=\"16\" y=\"130\" font-family=\"Microsoft YaHei,PingFang SC,sans-serif\" font-size=\"12\" fill=\"#333\">日期: " + formatShortDate(cert.issueTime) + "</text>";
  svg += "<image x=\"280\" y=\"60\" width=\"100\" height=\"100\" href=\"" + qrDataUrl + "\"/>";
  svg += "<text x=\"330\" y=\"175\" font-family=\"Microsoft YaHei,PingFang SC,sans-serif\" font-size=\"10\" fill=\"#666\" text-anchor=\"middle\">扫码查验</text>";
  svg += "<!-- Watermark -->
  <text x="360" y="260" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="10" fill="rgba(200, 200, 200, 0.5)" text-anchor="middle">八仙联萌</text>
</svg>";
  await sharp(Buffer.from(svg)).png().toFile(filePath);
  return filePath;
}

module.exports = { generateLabelImage };

