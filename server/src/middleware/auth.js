const jwt = require('jsonwebtoken');

// Use a default secret for development; override via JWT_SECRET in .env
const JWT_SECRET = process.env.JWT_SECRET || 'certificate-dev-secret-key-change-in-production';
const TOKEN_EXPIRY = '7d';

/**
 * Generate a JWT token for a given user.
 * @param {Object} user - User object (must have id and phone)
 * @returns {string} Signed JWT token
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, phone: user.phone },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

/**
 * Authentication middleware - verifies JWT token from Authorization header.
 * Attaches decoded user payload to req.user on success.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: '未提供认证令牌',
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: '认证令牌无效或已过期',
    });
  }
}

/**
 * Optional auth middleware - attaches user if token present, but does not block.
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      // Token invalid, continue without user
    }
  }
  next();
}

module.exports = { generateToken, authMiddleware, optionalAuth };
