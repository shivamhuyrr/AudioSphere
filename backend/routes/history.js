const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const History = require('../models/History');
const Track = require('../models/Track');
const User = require('../models/User');

// @desc    Get listening history
// @route   GET /api/history
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const history = await History.find({ user: req.user._id })
            .sort({ playedAt: -1 })
            .limit(50)
            .populate('track');
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Add track to history (authenticated)
// @route   POST /api/history
// @access  Private — falls through to public handler below if no token
router.post('/', async (req, res) => {
    const { trackId, title, artist } = req.body;

    // Try authenticated save if auth header present
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ') && mongoose.Types.ObjectId.isValid(trackId)) {
        try {
            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'audiosphere_secret');
            const history = new History({
                user: decoded.id,
                track: trackId,
            });
            await history.save();
            User.updateOne({ _id: decoded.id }, { $set: { lastActiveAt: new Date() } }).catch(() => {});
            return res.status(201).json(history);
        } catch (_) {
            // Token invalid — fall through to anonymous logging
        }
    }

    // Anonymous play log — just acknowledge (no DB write without user context)
    console.log(`[history] anonymous play: "${title}" by ${artist} (trackId: ${trackId})`);
    res.status(200).json({ ok: true, message: 'Play noted (anonymous)' });
});

// @desc    Get recommendations
// @route   GET /api/recommendations
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
    try {
        // Simple recommendation logic: get random tracks excluding history (mock implementation)
        // In a real app, this would be more sophisticated based on history/genres
        const totalTracks = await Track.countDocuments();
        const randomTracks = await Track.aggregate([{ $sample: { size: 10 } }]);

        // Populate if needed, though aggregate returns raw objects
        // If strict model instances needed: await Track.hydrate(randomTracks)

        res.json(randomTracks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
