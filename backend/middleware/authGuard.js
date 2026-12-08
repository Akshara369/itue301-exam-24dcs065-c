const jwt = require('jsonwebtoken');

const ROLES = new Set(['patient', 'doctor', 'admin']);

module.exports = function authGuard(req, res, next) {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(/\s+/, 2);

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'A valid Bearer token is required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.id || !ROLES.has(payload.role)) {
      return res.status(401).json({ success: false, message: 'The token is invalid or expired.' });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'The token is invalid or expired.' });
  }
};
