import QRCode from 'qrcode'

/**
 * Generate a QR code data URL for a certificate.
 * @param {string} certNo - Certificate number
 * @returns {Promise<string>} QR code data URL
 */
export async function generateQRDataUrl(certNo) {
  return QRCode.toDataURL(certNo, {
    width: 200,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  })
}
