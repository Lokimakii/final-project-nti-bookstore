
const jwt = require('jsonwebtoken');

// Runs BEFORE any protected controller. Checks the token is valid.
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization; // expected format: "Bearer <token>"

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided, access denied' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach { id, role } to the request for later use
    next(); // token is valid, let the request continue
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Runs AFTER protect. Only lets admins through.
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Admins only' });
  }
};

module.exports = { protect, adminOnly };


