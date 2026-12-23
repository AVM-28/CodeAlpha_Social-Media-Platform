const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const { resolveViewer } = require('../middleware/auth');

const router = express.Router();

router.get('/', resolveViewer, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const query = {};
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { handle: regex }, { bio: regex }];
    }
    const users = await User.find(query).limit(50);
    res.json({ users: users.map((u) => u.toPublicJSON()) });
  } catch (err) {
    next(err);
  }
});

router.patch('/me', resolveViewer, async (req, res, next) => {
  try {
    const viewer = req.viewer;
    if (!viewer) return res.status(401).json({ error: 'Authentication required' });

    const { name, bio, avatar } = req.body || {};
    if (typeof name === 'string' && name.trim()) viewer.name = name.trim();
    if (typeof bio === 'string') viewer.bio = bio.trim();
    if (typeof avatar === 'string' && avatar.trim()) viewer.avatar = avatar.trim();

    await viewer.save();

    await Post.updateMany(
      { authorHandle: viewer.handle },
      { $set: { authorName: viewer.name, authorAvatar: viewer.avatar } }
    );

    res.json({ user: viewer.toPublicJSON() });
  } catch (err) {
    next(err);
  }
});

router.post('/:handle/follow', resolveViewer, async (req, res, next) => {
  try {
    const viewer = req.viewer;
    if (!viewer) return res.status(401).json({ error: 'Authentication required' });

    let targetHandle = decodeURIComponent(req.params.handle).toLowerCase();
    if (!targetHandle.startsWith('@')) targetHandle = '@' + targetHandle;

    if (targetHandle === viewer.handle) {
      return res.status(400).json({ error: 'Cannot follow yourself.' });
    }

    const target = await User.findOne({ handle: targetHandle });
    const idx = viewer.following.indexOf(targetHandle);
    let isFollowing = false;

    if (idx >= 0) {
      viewer.following.splice(idx, 1);
      viewer.followingCount = Math.max(0, viewer.followingCount - 1);
      if (target) target.followersCount = Math.max(0, target.followersCount - 1);
    } else {
      viewer.following.push(targetHandle);
      viewer.followingCount += 1;
      if (target) target.followersCount += 1;
      isFollowing = true;
    }

    await viewer.save();
    if (target) await target.save();

    res.json({
      handle: targetHandle,
      following: isFollowing,
      followingCount: viewer.followingCount
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
