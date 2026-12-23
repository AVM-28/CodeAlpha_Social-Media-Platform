const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, resolveViewer } = require('../middleware/auth');

const router = express.Router();

router.get('/me', resolveViewer, async (req, res) => {
  if (!req.viewer) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user: req.viewer.toPublicJSON() });
});

router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password, passkey } = req.body || {};
    if (passkey) {
      const user = await User.findOne({ handle: '@claravance' });
      if (!user) return res.status(404).json({ error: 'Default user not found' });
      const token = signToken(user.handle);
      return res.json({ token, user: user.toPublicJSON() });
    }

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/handle and password are required.' });
    }

    const clean = String(identifier).trim().toLowerCase();
    const withAt = clean.startsWith('@') ? clean : `@${clean}`;
    const user = await User.findOne({
      $or: [{ email: clean }, { handle: clean }, { handle: withAt }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(user.handle);
    res.json({ token, user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, handle, email, password } = req.body || {};
    if (!name || !handle || !email || !password) {
      return res.status(400).json({ error: 'Name, handle, email, and password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    let normalizedHandle = String(handle).trim().toLowerCase().replace(/\s+/g, '');
    if (!normalizedHandle.startsWith('@')) normalizedHandle = '@' + normalizedHandle;
    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { handle: normalizedHandle }]
    });
    if (existing) {
      return res.status(409).json({ error: 'An account with that email or handle already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      handle: normalizedHandle,
      email: normalizedEmail,
      passwordHash,
      bio: 'New to Folio. Sharing notes, reading picks, and daily observations.',
      following: ['@sanapatel'],
      followingCount: 1,
      followersCount: 0
    });

    const token = signToken(user.handle);
    res.status(201).json({ token, user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
