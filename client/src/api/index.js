/**
 * Local API layer - wraps in-browser service calls with the same interface
 * as the previous server-based API, so views require minimal changes.
 */
import * as certService from '../services/certificateService.js'

/**
 * Create a new certificate locally.
 * @param {Object} data - Certificate form data
 * @returns {Promise<{data: {data: Object, success: boolean, message: string}}>}
 */
export async function createCertificate(data) {
  const result = await certService.createCertificate(data)
  return {
    data: {
      success: true,
      message: 'Certificate created successfully',
      data: result,
    },
  }
}

/**
 * List certificates with pagination.
 * @param {Object} params - { page, pageSize }
 * @returns {Promise<{data: {data: {list: Array, total: number, page: number, pageSize: number}}}>}
 */
export async function listCertificates(params = {}) {
  const result = await certService.listCertificates(params)
  return {
    data: {
      success: true,
      data: result,
    },
  }
}

/**
 * Get certificate detail by ID.
 * @param {number} id - Certificate ID
 * @returns {Promise<{data: {data: Object|null}}>}
 */
export async function getCertificateDetail(id) {
  const cert = await certService.getCertificateDetail(id)
  return {
    data: {
      success: true,
      data: cert,
    },
  }
}

/**
 * Query certificate by certNo.
 * @param {string} certNo - Certificate number
 * @returns {Promise<{data: {data: Object|null}}>}
 */
export async function queryCertificate(certNo) {
  const cert = await certService.queryCertificate(certNo)
  return {
    data: {
      success: true,
      data: cert,
    },
  }
}

/**
 * Void a certificate by ID.
 * @param {number} id - Certificate ID
 * @returns {Promise<{data: {success: boolean}}>}
 */
export async function voidCertificate(id) {
  await certService.voidCertificate(id)
  return {
    data: {
      success: true,
      message: 'Certificate voided successfully',
    },
  }
}

/**
 * Verify a certificate by certNo.
 * @param {string} certNo - Certificate number
 * @returns {Promise<{data: {data: Object}}>}
 */
export async function verifyCertificate(certNo) {
  const result = await certService.verifyCertificate(certNo)
  return {
    data: {
      success: true,
      data: result,
    },
  }
}

/**
 * Get label image data URL for a certificate.
 * Used for the print functionality.
 * @param {number} id - Certificate ID
 * @returns {Promise<string|null>}
 */
export async function getCertificateLabel(id) {
  return certService.getCertificateLabel(id)
}
