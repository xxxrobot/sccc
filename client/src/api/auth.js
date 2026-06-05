/**
 * Auth API layer - wraps auth service calls for both local and server modes.
 */
import {
  registerUser as localRegister,
  loginUser as localLogin,
  logoutUser as localLogout,
  getCurrentUser,
  getToken,
  isAuthenticated,
} from '../services/authService.js'

/**
 * Register a new user.
 * @param {Object} data - { phone, password, name, userType, address?, creditCode?, idCard? }
 * @returns {Promise<{success: boolean, message: string, data?: {user: Object, token: string}}>}
 */
export async function register(data) {
  return localRegister(data)
}

/**
 * Login with phone number and password.
 * @param {string} phone - Phone number
 * @param {string} password - Plaintext password
 * @returns {Promise<{success: boolean, message: string, data?: {user: Object, token: string}}>}
 */
export async function login(phone, password) {
  return localLogin(phone, password)
}

/**
 * Logout the current user.
 */
export function logout() {
  localLogout()
}

/**
 * Get the current authenticated user.
 * @returns {Object|null}
 */
export function currentUser() {
  return getCurrentUser()
}

/**
 * Get the auth token.
 * @returns {string|null}
 */
export function authToken() {
  return getToken()
}

/**
 * Check if the user is authenticated.
 * @returns {boolean}
 */
export function loggedIn() {
  return isAuthenticated()
}
