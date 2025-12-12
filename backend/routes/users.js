const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get profile
router.get('/:id', auth, async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password')
    .populate('followers', 'username')
    .populate('following', 'username');
  res.json(user);
});

// Follow/Unfollow
router.post('/:id/follow', auth, async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  const currentUser = await User.findById(req.user.id);

  if (!targetUser.followers.includes(currentUser._id)) {
    targetUser.followers.push(currentUser._id);
    currentUser.following.push(targetUser._id);
  } else {
    targetUser.followers.pull(currentUser._id);
    currentUser.following.pull(targetUser._id);
  }

  await targetUser.save();
  await currentUser.save();
  res.json({ followers: targetUser.followers.length, following: currentUser.following.length });
});

module.exports = router;
