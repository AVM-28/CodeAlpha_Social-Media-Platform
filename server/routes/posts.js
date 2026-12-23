const express = require('express');
const Post = require('../models/Post');
const { resolveViewer } = require('../middleware/auth');

const router = express.Router();

router.get('/', resolveViewer, async (req, res, next) => {
  try {
    const viewer = req.viewer;
    const viewerHandle = viewer ? viewer.handle : '@claravance';
    const { filter, q, author, likedBy, media, includeAll } = req.query;

    const query = {};
    if (!includeAll && !q && !author && !likedBy && !media) {
      query.searchOnly = { $ne: true };
      query.profileSeed = { $ne: true };
    }

    if (filter === 'following' && viewer) {
      const allowed = [...(viewer.following || []), viewer.handle];
      query.authorHandle = { $in: allowed };
    }

    if (author) {
      query.authorHandle = String(author).toLowerCase();
    }

    if (likedBy) {
      query.likedBy = String(likedBy).toLowerCase();
    }

    if (media === 'true') {
      query.image = { $ne: '' };
    }

    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ body: regex }, { authorName: regex }, { authorHandle: regex }];
    }

    const posts = await Post.find(query).sort({ createdAt: -1 }).limit(100);
    res.json({ posts: posts.map((p) => p.toClientJSON(viewerHandle)) });
  } catch (err) {
    next(err);
  }
});

router.post('/', resolveViewer, async (req, res, next) => {
  try {
    const viewer = req.viewer;
    if (!viewer) return res.status(401).json({ error: 'Authentication required' });

    const { body, image } = req.body || {};
    const cleanBody = String(body || '').trim();
    const cleanImage = String(image || '').trim();

    if (!cleanBody && !cleanImage) {
      return res.status(400).json({ error: 'Post text or image is required.' });
    }

    const post = await Post.create({
      authorHandle: viewer.handle,
      authorName: viewer.name,
      authorAvatar: viewer.avatar,
      body: cleanBody,
      image: cleanImage,
      imageAlt: cleanImage ? 'Attached photo' : '',
      imageClass: 'h-64',
      timeLabel: 'Just now'
    });

    res.status(201).json({ post: post.toClientJSON(viewer.handle) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/like', resolveViewer, async (req, res, next) => {
  try {
    const viewerHandle = req.viewer ? req.viewer.handle : '@claravance';
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const idx = post.likedBy.indexOf(viewerHandle);
    if (idx >= 0) {
      post.likedBy.splice(idx, 1);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      post.likedBy.push(viewerHandle);
      post.likesCount += 1;
    }

    await post.save();
    res.json({ post: post.toClientJSON(viewerHandle) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/repost', resolveViewer, async (req, res, next) => {
  try {
    const viewerHandle = req.viewer ? req.viewer.handle : '@claravance';
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const idx = post.repostedBy.indexOf(viewerHandle);
    if (idx >= 0) {
      post.repostedBy.splice(idx, 1);
      post.repostsCount = Math.max(0, post.repostsCount - 1);
    } else {
      post.repostedBy.push(viewerHandle);
      post.repostsCount += 1;
    }

    await post.save();
    res.json({ post: post.toClientJSON(viewerHandle) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/bookmark', resolveViewer, async (req, res, next) => {
  try {
    const viewerHandle = req.viewer ? req.viewer.handle : '@claravance';
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const idx = post.bookmarkedBy.indexOf(viewerHandle);
    if (idx >= 0) {
      post.bookmarkedBy.splice(idx, 1);
    } else {
      post.bookmarkedBy.push(viewerHandle);
    }

    await post.save();
    res.json({ post: post.toClientJSON(viewerHandle) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/comments', resolveViewer, async (req, res, next) => {
  try {
    const viewer = req.viewer;
    if (!viewer) return res.status(401).json({ error: 'Authentication required' });

    const text = String((req.body && req.body.text) || '').trim();
    if (!text) return res.status(400).json({ error: 'Reply text is required.' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.comments.push({
      authorHandle: viewer.handle,
      authorName: viewer.name,
      authorAvatar: viewer.avatar,
      text,
      timeLabel: 'Just now'
    });

    await post.save();
    res.status(201).json({ post: post.toClientJSON(viewer.handle) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
