const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { protect, getOptionalUserId } = require('../middleware/authMiddleware');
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
    const userId = getOptionalUserId(req);
    if (userId && mongoose.Types.ObjectId.isValid(trackId)) {
        try {
            const history = new History({
                user: userId,
                track: trackId,
            });
            await history.save();
            User.updateOne({ _id: userId }, { $set: { lastActiveAt: new Date() } }).catch(() => {});
            return res.status(201).json(history);
        } catch (_) {
            // Save failed — fall through to anonymous logging
        }
    }

    // Anonymous play log — just acknowledge (no DB write without user context)
    console.log(`[history] anonymous play: "${title}" by ${artist} (trackId: ${trackId})`);
    res.status(200).json({ ok: true, message: 'Play noted (anonymous)' });
});

// @desc    Get recommendations weighted by listening history & liked tracks
// @route   GET /api/history/recommendations
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
    try {
        const [recentHistory, user] = await Promise.all([
            History.find({ user: req.user._id }).sort({ playedAt: -1 }).limit(30).populate('track'),
            User.findById(req.user._id).select('likedTracks').lean(),
        ]);

        const genres = new Set();
        const artists = new Set();
        const recentTrackIds = [];

        for (const h of recentHistory) {
            if (h.track) {
                recentTrackIds.push(h.track._id);
                if (h.track.genre) genres.add(h.track.genre);
                if (h.track.artist) artists.add(h.track.artist);
            }
        }
        for (const t of user?.likedTracks || []) {
            if (t.genre) genres.add(t.genre);
            if (t.artist) artists.add(t.artist);
        }

        const visibility = { $or: [{ isCustom: { $ne: true } }, { uploadedBy: req.user._id }] };
        let recs = [];

        if (genres.size > 0 || artists.size > 0) {
            recs = await Track.find({
                $and: [
                    visibility,
                    { _id: { $nin: recentTrackIds.slice(0, 5) } },
                    { $or: [{ genre: { $in: [...genres] } }, { artist: { $in: [...artists] } }] },
                ],
            }).limit(10);
        }

        if (recs.length < 10) {
            const seenIds = recs.map(t => t._id);
            const fallback = await Track.aggregate([
                { $match: { ...visibility, _id: { $nin: seenIds } } },
                { $sample: { size: 10 - recs.length } },
            ]);
            recs = [...recs, ...fallback];
        }

        res.json(recs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
