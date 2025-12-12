const express = require('express');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

// Add comment
router.post('/', auth, async (req, res) => {
  const comment = new Comment({ ...req.body, user: req.user.id });
  await comment.save();
  res.status(201).json(comment);
});

// Get comments for a post
router.get('/:postId', auth, async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId }).populate('user');
  res.json(comments);
});

module.exports = router;