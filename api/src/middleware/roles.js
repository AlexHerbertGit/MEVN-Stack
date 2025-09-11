// Roles Middleware

function requireRole(required) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== required) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}
module.exports = { requireRole };