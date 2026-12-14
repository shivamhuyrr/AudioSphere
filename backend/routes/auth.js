const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, isUserAdmin, JWT_SECRET } = require('../middleware/authMiddleware');

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });

const ALLOWED_EQ_PRESETS = ['Normal', 'Bass Boost', 'Treble', 'Vocal', 'Classical', 'Rock', 'Electronic'];
const ALLOWED_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const formatUser = (user) => {
  const admin = isUserAdmin(user);
  const prefs = user.preferences || {};
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: admin ? 'admin' : 'user',
    isAdmin: admin,
    createdAt: user.createdAt,
    preferences: {
      eqPreset: prefs.eqPreset || 'Normal',
      playbackSpeed: typeof prefs.playbackSpeed === 'number' ? prefs.playbackSpeed : 1,
      crossfadeDuration: typeof prefs.crossfadeDuration === 'number' ? prefs.crossfadeDuration : 3,
    },
  };
};

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields required' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashed,
      lastActiveAt: new Date(),
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password)
      return res.status(400).json({ message: 'All fields required' });

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid email or password' });

    user.lastActiveAt = new Date();
    await user.save();

    const token = signToken(user._id);
    res.json({ token, user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/auth/me
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    User.updateOne({ _id: user._id }, { $set: { lastActiveAt: new Date() } }).catch(() => {});
    res.json(formatUser(user));
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// @route PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = name;
    user.lastActiveAt = new Date();
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/auth/password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Current and new passwords are required' });
    if (newPassword.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(401).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    user.lastActiveAt = new Date();
    await user.save();
    res.json({ ok: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/auth/preferences
router.put('/preferences', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { eqPreset, playbackSpeed, crossfadeDuration } = req.body;
    if (!user.preferences) user.preferences = {};

    if (typeof eqPreset === 'string' && ALLOWED_EQ_PRESETS.includes(eqPreset)) {
      user.preferences.eqPreset = eqPreset;
    }
    if (typeof playbackSpeed === 'number' && ALLOWED_SPEEDS.includes(playbackSpeed)) {
      user.preferences.playbackSpeed = playbackSpeed;
    }
    if (typeof crossfadeDuration === 'number' && Number.isFinite(crossfadeDuration)) {
      user.preferences.crossfadeDuration = Math.min(12, Math.max(0, Math.round(crossfadeDuration)));
    }

    user.lastActiveAt = new Date();
    await user.save();
    const formatted = formatUser(user);
    res.json({ preferences: formatted.preferences, user: formatted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
