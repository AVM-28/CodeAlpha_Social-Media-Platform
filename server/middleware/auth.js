const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'folio_dev_secret_change_in_production';
}

function signToken(handle) {
  return jwt.sign({ handle }, getJwtSecret(), { expiresIn: '7d' });
}

async function resolveViewer(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    let handle = '@claravance';

    if (token) {
      try {
        const decoded = jwt.verify(token, getJwtSecret());
        if (decoded && decoded.handle) handle = decoded.handle;
      } catch (_) {
        // Invalid/expired token falls back to default viewer handle
      }
    }

    let user = await User.findOne({ handle });
    if (!user) {
      user = await User.findOne({ handle: '@claravance' });
    }
    req.viewer = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { signToken, resolveViewer };
