const express = require('express');
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const router = express.Router();

// Get all posts
router.get('/', auth, async (req, res) => {
  const posts = await Post.find()
    .populate('user', 'username')
    .populate({
      path: 'comments',
      populate: { path: 'user', select: 'username' }
    })
    .sort({ createdAt: -1 });
  res.json(posts);
});

// Create post
router.post('/', auth, async (req, res) => {
  const post = new Post({ user: req.user.id, content: req.body.content });
  await post.save();
  res.json(post);
});

// Like/Unlike post
router.post('/:id/like', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post.likes.includes(req.user.id)) {
    post.likes.push(req.user.id);
  } else {
    post.likes.pull(req.user.id);
  }
  await post.save();
  res.json(post);
});

// Add comment
router.post('/:id/comment', auth, async (req, res) => {
  const comment = new Comment({ post: req.params.id, user: req.user.id, content: req.body.content });
  await comment.save();
  const post = await Post.findById(req.params.id);
  post.comments.push(comment._id);
  await post.save();
  res.json(comment);
});

module.exports = router;
