const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Playlist = require('../models/Playlist');

const toTrackSnapshot = (track) => ({
  id: track.id,
  title: track.title || 'Untitled',
  artist: track.artist || 'Unknown Artist',
  album: track.album || 'Unknown Album',
  duration: track.duration || '3:00',
  durationSecs: track.durationSecs || 180,
  coverGradient: track.coverGradient || 'linear-gradient(135deg, #1f1c2c, #928dab)',
  artworkUrl: track.artworkUrl || null,
  genre: track.genre || 'General',
  audioUrl: track.audioUrl,
  source: track.source || 'local',
});

const formatPlaylist = (pl) => ({
  id: pl._id.toString(),
  name: pl.name,
  description: pl.description || '',
  isPublic: Boolean(pl.isPublic),
  tracks: pl.tracks || [],
  trackIds: (pl.tracks || []).map(t => t.id),
  createdAt: pl.createdAt ? new Date(pl.createdAt).getTime() : Date.now(),
});

// @desc    Get user's cloud-synced library (liked tracks + playlists)
// @route   GET /api/library
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('likedTracks');
    const playlists = await Playlist.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({
      likedTracks: user?.likedTracks || [],
      playlists: playlists.map(formatPlaylist),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Toggle a liked track in user's cloud library
// @route   POST /api/library/likes/toggle
// @access  Private
router.post('/likes/toggle', protect, async (req, res) => {
  try {
    const { track } = req.body;
    if (!track || !track.id || !track.audioUrl) {
      return res.status(400).json({ message: 'Valid track object is required' });
    }

    const user = await User.findById(req.user._id);
    const existingIdx = (user.likedTracks || []).findIndex(t => t.id === track.id);
    let liked;

    if (existingIdx >= 0) {
      user.likedTracks.splice(existingIdx, 1);
      liked = false;
    } else {
      user.likedTracks.unshift(toTrackSnapshot(track));
      liked = true;
    }

    await user.save();
    res.json({ liked, likedTracks: user.likedTracks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Create a cloud-synced playlist
// @route   POST /api/library/playlists
// @access  Private
router.post('/playlists', protect, async (req, res) => {
  try {
    const name = (req.body.name || '').trim() || 'My Playlist';
    const description = (req.body.description || '').trim();
    const playlist = await Playlist.create({
      user: req.user._id,
      name,
      description,
      tracks: [],
    });
    res.status(201).json(formatPlaylist(playlist));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Update a cloud-synced playlist (rename, add track, or remove track)
// @route   PUT /api/library/playlists/:id
// @access  Private
router.put('/playlists/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid playlist ID' });
    }
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    const { name, description, isPublic, addTrack, removeTrackId } = req.body;
    if (typeof name === 'string' && name.trim()) {
      playlist.name = name.trim();
    }
    if (typeof description === 'string') {
      playlist.description = description.trim();
    }
    if (typeof isPublic === 'boolean') {
      playlist.isPublic = isPublic;
    }
    if (addTrack && addTrack.id && addTrack.audioUrl) {
      const exists = playlist.tracks.some(t => t.id === addTrack.id);
      if (!exists) {
        playlist.tracks.push(toTrackSnapshot(addTrack));
      }
    }
    if (removeTrackId) {
      playlist.tracks = playlist.tracks.filter(t => t.id !== removeTrackId);
    }

    await playlist.save();
    res.json(formatPlaylist(playlist));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Delete a cloud-synced playlist
// @route   DELETE /api/library/playlists/:id
// @access  Private
router.delete('/playlists/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid playlist ID' });
    }
    const deleted = await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Playlist not found' });
    }
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Get a public shared playlist by ID
// @route   GET /api/library/playlists/:id/public
// @access  Public
router.get('/playlists/:id/public', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Playlist not found' });
    }
    const playlist = await Playlist.findOne({ _id: req.params.id, isPublic: true });
    if (!playlist) {
      return res.status(404).json({ message: 'Shared playlist not found' });
    }
    res.json(formatPlaylist(playlist));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
