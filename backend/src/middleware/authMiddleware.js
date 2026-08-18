const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Authentication middleware verifying JWT token
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication token is required to access this resource.'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'InvalidToken',
      message: 'Session has expired or token is invalid. Please log in again.'
    });
  }
}

/**
 * Role-based authorization middleware
 */
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required.'
      });
    }

    if (req.user.role !== role) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Requires ${role.toUpperCase()} role privilege.`
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};
