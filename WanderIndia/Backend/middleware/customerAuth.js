const jwt = require('jsonwebtoken');

function getSecret() {
  const secret = String(process.env.JWT_SECRET || '');
  if (!secret) throw new Error('JWT_SECRET is not configured.');
  return secret;
}

function requireCustomer(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Customer sign-in required.' });
  try {
    const payload = jwt.verify(token, getSecret());
    if (payload.role !== 'customer' || !payload.sub) return res.status(403).json({ message: 'Customer access required.' });
    req.customer = payload;
    next();
  } catch (error) {
    return res.status(error.message.includes('not configured') ? 503 : 401)
      .json({ message: error.message.includes('not configured') ? error.message : 'Customer session expired. Sign in again.' });
  }
}

module.exports = { getSecret, requireCustomer };
