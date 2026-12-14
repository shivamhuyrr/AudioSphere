const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const router = express.Router();
const mongoose = require('mongoose');
const Track = require('../models/Track');
const { protect, getOptionalUserId } = require('../middleware/authMiddleware');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const buildTrackVisibilityFilter = (userId) =>
  userId ? { $or: [{ isCustom: { $ne: true } }, { uploadedBy: userId }] } : { isCustom: { $ne: true } };

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp3';
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
  fileFilter: (_req, file, cb) => {
    const allowedExt = /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i;
    if (file.mimetype.startsWith('audio/') || allowedExt.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files (MP3, WAV, OGG, M4A, FLAC, AAC) are allowed'));
    }
  },
});

const UPLOAD_GRADIENTS = [
  'linear-gradient(135deg, #1db954, #191414)',
  'linear-gradient(135deg, #8e2de2, #4a00e0)',
  'linear-gradient(135deg, #f12711, #f5af19)',
  'linear-gradient(135deg, #00b4db, #0083b0)',
];

// High-fidelity fallback mock data when database is offline
const FALLBACK_TRACKS = [
  { id: '1',  title: 'Midnight Drive',       artist: 'Neon Pulse',           album: 'Night Cities',  duration: '3:42', durationSecs: 222, coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)', genre: 'Electronic', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: '2',  title: 'Golden Hour',           artist: 'Solaris',              album: 'Daybreak',      duration: '4:15', durationSecs: 255, coverGradient: 'linear-gradient(135deg, #3a6073, #3a7bd5)', genre: 'Pop',        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: '3',  title: 'Ocean Eyes',            artist: 'The Drift',            album: 'Blue Tide',     duration: '3:28', durationSecs: 208, coverGradient: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', genre: 'Indie',      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: '4',  title: 'Ember',                 artist: 'Ashvane',              album: 'Wildfire',      duration: '2:58', durationSecs: 178, coverGradient: 'linear-gradient(135deg, #2c3e50, #000000)', genre: 'R&B',        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: '5',  title: 'Gravity Well',          artist: 'Cosmica',              album: 'Event Horizon', duration: '5:02', durationSecs: 302, coverGradient: 'linear-gradient(135deg, #141e30, #243b55)', genre: 'Ambient',    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
  { id: '6',  title: 'Neon Jungle',           artist: 'Vaporwave Collective', album: 'Retrograde',    duration: '3:55', durationSecs: 235, coverGradient: 'linear-gradient(135deg, #000428, #004e92)', genre: 'Electronic', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  { id: '7',  title: 'Lost in Translation',   artist: 'Kairo',                album: 'Wanderlust',    duration: '4:33', durationSecs: 273, coverGradient: 'linear-gradient(135deg, #40e0d0, #ff8c00, #ff0080)', genre: 'Pop',        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' },
  { id: '8',  title: 'Crystalline',           artist: 'Arctic Bloom',         album: 'Frost',         duration: '3:18', durationSecs: 198, coverGradient: 'linear-gradient(135deg, #1d976c, #93f9b9)', genre: 'Indie',      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: '9',  title: 'Dark Matter',           artist: 'Parallax',             album: 'Singularity',   duration: '4:48', durationSecs: 288, coverGradient: 'linear-gradient(135deg, #000000, #434343)', genre: 'Electronic', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3' },
  { id: '10', title: 'Afterglow',             artist: 'Luminara',             album: 'Dusk',          duration: '3:37', durationSecs: 217, coverGradient: 'linear-gradient(135deg, #232526, #414345)', genre: 'Ambient',    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3' },
  { id: '11', title: 'Static Dreams',         artist: 'Ghost Signal',         album: 'Frequencies',   duration: '4:02', durationSecs: 242, coverGradient: 'linear-gradient(135deg, #200122, #6f0000)', genre: 'Electronic', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3' },
  { id: '12', title: 'Solstice',              artist: 'Meridian',             album: 'Equinox',       duration: '3:51', durationSecs: 231, coverGradient: 'linear-gradient(135deg, #0575e6, #021b79)', genre: 'Ambient',    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3' }
];

// Helper to format track from MongoDB schema to Frontend interface
const formatTrack = (dbTrack) => {
  const durationSecs = dbTrack.duration || 180;
  const mins = Math.floor(durationSecs / 60);
  const secs = durationSecs % 60;
  const durationStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  return {
    id: dbTrack._id.toString(),
    title: dbTrack.title,
    artist: dbTrack.artist,
    album: dbTrack.album || 'Unknown Album',
    duration: durationStr,
    durationSecs: durationSecs,
    coverGradient: dbTrack.coverGradient || 'linear-gradient(135deg, #1f1c2c, #928dab)',
    artworkUrl: dbTrack.imageUrl || null,
    genre: dbTrack.genre || 'General',
    audioUrl: dbTrack.audioUrl,
    source: dbTrack.isCustom ? 'upload' : 'local',
  };
};

// @desc    Get all tracks (seeded catalog + requesting user's personal uploads)
// @route   GET /api/tracks
// @access  Public (optional Bearer token for personal uploads)
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const filter = buildTrackVisibilityFilter(getOptionalUserId(req));
      const tracks = await Track.find(filter).sort({ isCustom: -1, createdAt: 1 });
      if (tracks.length > 0) {
        return res.json(tracks.map(formatTrack));
      }
    }
    // Fallback if DB is empty or disconnected
    res.json(FALLBACK_TRACKS);
  } catch (error) {
    res.json(FALLBACK_TRACKS);
  }
});

// @desc    Upload a personal MP3/audio file
// @route   POST /api/tracks/upload
// @access  Private
router.post('/upload', protect, (req, res) => {
  upload.single('audio')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an audio file to upload' });
    }

    try {
      const rawName = path.basename(req.file.originalname, path.extname(req.file.originalname));
      const title = (req.body.title || '').trim() || rawName;
      const artist = (req.body.artist || '').trim() || req.user.name || 'My Upload';
      const album = (req.body.album || '').trim() || 'Personal Library';
      const genre = (req.body.genre || '').trim() || 'Upload';
      const durationSecs = Math.max(1, parseInt(req.body.durationSecs, 10) || 180);
      const gradient = UPLOAD_GRADIENTS[Math.floor(Math.random() * UPLOAD_GRADIENTS.length)];

      const track = await Track.create({
        title,
        artist,
        album,
        genre,
        duration: durationSecs,
        audioUrl: `/uploads/${req.file.filename}`,
        coverGradient: gradient,
        isCustom: true,
        uploadedBy: req.user._id,
      });

      res.status(201).json(formatTrack(track));
    } catch (dbErr) {
      res.status(500).json({ message: dbErr.message });
    }
  });
});

// @desc    Delete a personal uploaded track
// @route   DELETE /api/tracks/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid track ID' });
    }
    const track = await Track.findOne({ _id: req.params.id, uploadedBy: req.user._id, isCustom: true });
    if (!track) {
      return res.status(404).json({ message: 'Uploaded track not found' });
    }
    if (track.audioUrl && track.audioUrl.startsWith('/uploads/')) {
      const filePath = path.join(uploadsDir, path.basename(track.audioUrl));
      fs.promises.unlink(filePath).catch(() => {});
    }
    await track.deleteOne();
    res.json({ ok: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Search tracks
// @route   GET /api/tracks/search
// @access  Public
router.get('/search', async (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({ message: 'Query parameter is required' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const safeRegex = escapeRegex(String(query).trim());
      const visibility = buildTrackVisibilityFilter(getOptionalUserId(req));
      const tracks = await Track.find({
        $and: [
          visibility,
          {
            $or: [
              { title: { $regex: safeRegex, $options: 'i' } },
              { artist: { $regex: safeRegex, $options: 'i' } },
              { album: { $regex: safeRegex, $options: 'i' } },
              { genre: { $regex: safeRegex, $options: 'i' } }
            ]
          }
        ]
      }).limit(20);
      
      if (tracks.length > 0) {
        return res.json(tracks.map(formatTrack));
      }
    }

    // Fallback search
    const q = query.toLowerCase();
    const filtered = FALLBACK_TRACKS.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
    );
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get track by ID
// @route   GET /api/tracks/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(req.params.id)) {
      const track = await Track.findById(req.params.id);
      if (track) {
        return res.json(formatTrack(track));
      }
    }

    // Fallback track lookup
    const track = FALLBACK_TRACKS.find(t => t.id === req.params.id);
    if (track) {
      res.json(track);
    } else {
      res.status(404).json({ message: 'Track not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
