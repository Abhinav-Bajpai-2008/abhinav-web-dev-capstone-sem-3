const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authenticate a request using an Authorization bearer access token.
 */
async function protect(req, res, next) {
  try {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub).select('_id role');
    if (!user) return res.status(401).json({ message: 'Invalid access token' });

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired access token' });
    }
    return next(error);
  }
}

/**
 * Restrict a route to one or more user roles.
 * @param {...string} roles
 */
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication required' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource' });
    }
    return next();
  };
}

module.exports = { protect, authorizeRoles };
