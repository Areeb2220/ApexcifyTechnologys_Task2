const express = require('express');
const Follow = require('../models/Follow');
const auth = require('../middleware/auth');

const router = express.Router();

// Follow user
router.post('/:id', auth, async (req, res) => {
  const follow = new Follow({ follower: req.user.id, following: req.params.id });
  await follow.save();
  res.status(201).json(follow);
});

// Unfollow user
router.delete('/:id', auth, async (req, res) => {
  await Follow.findOneAndDelete({ follower: req.user.id, following: req.params.id });
  res.json({ message: 'Unfollowed' });
});

// Get followers/following
router.get('/:id/followers', auth, async (req, res) => {
  const followers = await Follow.find({ following: req.params.id }).populate('follower');
  res.json(followers);
});

module.exports = router;