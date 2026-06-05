import { getDatabase, execute, queryOne } from './database.js'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

/**
 * Hash a password using SHA-256 via the Web Crypto API.
 * @param {string} password - Plaintext password
 * @returns {string} Hex-encoded hash
 */
async function hashPassword(password) {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate a simple local token (simulating JWT for local mode).
 * @param {Object} user - User object
 * @returns {string} Token string
 */
function generateLocalToken(user) {
  const payload = {
    id: user.id,
    phone: user.phone,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  }
  return btoa(JSON.stringify(payload))
}

/**
 * Register a new user locally.
 * @param {Object} data - Registration data
 * @returns {Promise<{success: boolean, message: string, data?: Object}>}
 */
export async function registerUser(data) {
  const { phone, password, name, userType, address, creditCode, idCard } = data

  // Validate phone format (Chinese mobile)
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return { success: false, message: '手机号格式不正确' }
  }

  if (password.length < 6) {
    return { success: false, message: '密码长度不能少于6位' }
  }

  // Check if phone already exists
  const existingUser = queryOne('SELECT id FROM user_info WHERE phone = ?', [phone])
  if (existingUser) {
    return { success: false, message: '该手机号已注册' }
  }

  const hashedPassword = await hashPassword(password)
  const result = execute(
    `INSERT INTO user_info (userType, name, phone, password, address, creditCode, idCard)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userType, name, phone, hashedPassword, address || '', creditCode || '', idCard || '']
  )

  const user = { id: result.insertId, phone, name, userType, address, creditCode, idCard }
  const token = generateLocalToken(user)

  // Save auth state
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))

  return {
    success: true,
    message: '注册成功',
    data: { user, token },
  }
}

/**
 * Login a user locally.
 * @param {string} phone - Phone number
 * @param {string} password - Plaintext password
 * @returns {Promise<{success: boolean, message: string, data?: Object}>}
 */
export async function loginUser(phone, password) {
  const user = queryOne('SELECT * FROM user_info WHERE phone = ?', [phone])
  if (!user) {
    return { success: false, message: '手机号未注册' }
  }

  if (user.status === 0) {
    return { success: false, message: '账号已被禁用，请联系管理员' }
  }

  const hashedPassword = await hashPassword(password)
  if (user.password !== hashedPassword) {
    return { success: false, message: '密码错误' }
  }

  // Remove password before saving to localStorage
  const { password: _, ...safeUser } = user
  const token = generateLocalToken(safeUser)

  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(safeUser))

  return {
    success: true,
    message: '登录成功',
    data: { user: safeUser, token },
  }
}

/**
 * Logout the current user.
 */
export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Get the current authenticated user from localStorage.
 * @returns {Object|null} User object or null if not logged in
 */
export function getCurrentUser() {
  const stored = localStorage.getItem(USER_KEY)
  return stored ? JSON.parse(stored) : null
}

/**
 * Get the auth token from localStorage.
 * @returns {string|null} Token or null
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

/**
 * Check if the user is authenticated.
 * @returns {boolean}
 */
export function isAuthenticated() {
  const token = getToken()
  if (!token) return false

  // Check if token is expired (local tokens only)
  try {
    const payload = JSON.parse(atob(token))
    if (payload.exp && payload.exp < Date.now()) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      return false
    }
    return true
  } catch {
    return false
  }
}
