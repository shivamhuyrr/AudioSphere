const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { protect, adminOnly, isUserAdmin } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const Track = require('../models/Track');
const History = require('../models/History');

// @desc    Get admin analytics & user overview
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, adminOnly, async (_req, res) => {
  try {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      usersTotal,
      newUsersThisMonth,
      activeUsers24h,
      activeUsers7d,
      activeUsers30d,
      playlistsTotal,
      tracksTotal,
      customUploadsTotal,
      playsTotal,
      monthlySignupsRaw,
      recentUsersRaw,
      playlistCountsRaw,
      topTracksRaw,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ lastActiveAt: { $gte: oneDayAgo } }),
      User.countDocuments({ lastActiveAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ lastActiveAt: { $gte: thirtyDaysAgo } }),
      Playlist.countDocuments(),
      Track.countDocuments(),
      Track.countDocuments({ isCustom: true }),
      History.countDocuments(),
      User.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.find({})
        .select('name email role createdAt lastActiveAt updatedAt likedTracks')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Playlist.aggregate([
        { $group: { _id: '$user', count: { $sum: 1 } } },
      ]),
      History.aggregate([
        { $group: { _id: '$track', plays: { $sum: 1 }, lastPlayed: { $max: '$playedAt' } } },
        { $sort: { plays: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'tracks',
            localField: '_id',
            foreignField: '_id',
            as: 'trackInfo',
          },
        },
        { $unwind: { path: '$trackInfo', preserveNullAndEmptyArrays: true } },
      ]),
    ]);

    // Build contiguous 6-month series
    const signupMap = new Map(monthlySignupsRaw.map(r => [r._id, r.count]));
    const monthlySignups = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthlySignups.push({ month: key, label, count: signupMap.get(key) || 0 });
    }

    const plCountMap = new Map(playlistCountsRaw.map(r => [String(r._id), r.count]));
    const recentUsers = recentUsersRaw.map(u => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      isAdmin: isUserAdmin(u),
      likedCount: Array.isArray(u.likedTracks) ? u.likedTracks.length : 0,
      playlistCount: plCountMap.get(String(u._id)) || 0,
      createdAt: u.createdAt,
      lastActiveAt: u.lastActiveAt || u.updatedAt || u.createdAt,
    }));

    const topTracks = topTracksRaw
      .filter(t => t.trackInfo)
      .map(t => ({
        id: String(t._id),
        title: t.trackInfo.title,
        artist: t.trackInfo.artist,
        plays: t.plays,
        lastPlayed: t.lastPlayed,
      }));

    res.json({
      summary: {
        usersTotal,
        newUsersThisMonth,
        activeUsers24h,
        activeUsers7d,
        activeUsers30d,
        playlistsTotal,
        tracksTotal,
        customUploadsTotal,
        playsTotal,
      },
      monthlySignups,
      topTracks,
      recentUsers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Update a user's role (promote/demote admin)
// @route   PATCH /api/admin/users/:id/role
// @access  Private/Admin
router.patch('/users/:id/role', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be "user" or "admin"' });
    }
    if (String(req.user._id) === req.params.id && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot demote your own admin account' });
    }

    const target = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role } },
      { new: true }
    ).select('name email role');

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: String(target._id),
        name: target.name,
        email: target.email,
        isAdmin: isUserAdmin(target),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
