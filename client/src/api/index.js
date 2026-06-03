import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

/**
 * Create a new certificate
 * @param {Object} data - Certificate data
 * @returns {Promise}
 */
export function createCertificate(data) {
  return api.post('/certificate/create', data)
}

/**
 * List certificates
 * @param {Object} params - { page, pageSize }
 * @returns {Promise}
 */
export function listCertificates(params = {}) {
  return api.get('/certificate/list', { params })
}

/**
 * Get certificate detail by ID
 * @param {number} id - Certificate ID
 * @returns {Promise}
 */
export function getCertificateDetail(id) {
  return api.get(`/certificate/detail/${id}`)
}

/**
 * Query certificate by certNo
 * @param {string} certNo - Certificate number
 * @returns {Promise}
 */
export function queryCertificate(certNo) {
  return api.get('/certificate/query', { params: { certNo } })
}

/**
 * Void a certificate
 * @param {number} id - Certificate ID
 * @returns {Promise}
 */
export function voidCertificate(id) {
  return api.put(`/certificate/void/${id}`)
}

/**
 * Verify a certificate
 * @param {string} certNo - Certificate number
 * @returns {Promise}
 */
export function verifyCertificate(certNo) {
  return api.get('/certificate/verify', { params: { certNo } })
}
