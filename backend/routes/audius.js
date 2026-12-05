const express = require('express');
const router = express.Router();

const AUDIUS_API_BASE = 'https://api.audius.co/v1';
const APP_NAME = 'AudioSphere';

const GRADIENTS = [
  'linear-gradient(135deg, #1f1c2c, #928dab)',
  'linear-gradient(135deg, #3a6073, #3a7bd5)',
  'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
  'linear-gradient(135deg, #11998e, #38ef7d)',
  'linear-gradient(135deg, #40e0d0, #ff8c00, #ff0080)',
  'linear-gradient(135deg, #000428, #004e92)',
  'linear-gradient(135deg, #200122, #6f0000)',
  'linear-gradient(135deg, #0575e6, #021b79)',
];

const pickGradient = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return GRADIENTS[hash % GRADIENTS.length];
};

const formatDuration = (secs = 180) => {
  const safe = Math.max(0, Math.round(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const mapAudiusTrack = (t) => ({
  id: `audius_${t.id}`,
  title: t.title || 'Untitled',
  artist: t.user?.name || 'Audius Artist',
  album: t.mood || t.genre || 'Audius',
  duration: formatDuration(t.duration),
  durationSecs: t.duration || 180,
  coverGradient: pickGradient(String(t.id)),
  artworkUrl: t.artwork?.['480x480'] || t.artwork?.['150x150'] || null,
  genre: t.genre || 'Electronic',
  audioUrl: `${AUDIUS_API_BASE}/tracks/${t.id}/stream?app_name=${APP_NAME}`,
  source: 'audius',
});

// @desc    Get trending tracks from Audius
// @route   GET /api/audius/trending
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const limit = Math.min(25, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const params = new URLSearchParams({ app_name: APP_NAME, limit: String(limit) });
    if (req.query.genre) params.set('genre', String(req.query.genre));

    const resp = await fetch(`${AUDIUS_API_BASE}/tracks/trending?${params.toString()}`);
    if (!resp.ok) {
      return res.json([]);
    }
    const json = await resp.json();
    const list = (json.data || [])
      .filter(t => t && t.id && t.is_streamable !== false)
      .map(mapAudiusTrack);

    res.json(list);
  } catch (err) {
    console.warn('Audius trending fetch failed:', err.message);
    res.json([]);
  }
});

// @desc    Search tracks on Audius
// @route   GET /api/audius/search
// @access  Public
router.get('/search', async (req, res) => {
  const query = String(req.query.query || '').trim();
  if (!query) {
    return res.status(400).json({ message: 'Query parameter is required' });
  }

  try {
    const limit = Math.min(25, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const params = new URLSearchParams({
      query,
      app_name: APP_NAME,
      limit: String(limit),
    });

    const resp = await fetch(`${AUDIUS_API_BASE}/tracks/search?${params.toString()}`);
    if (!resp.ok) {
      return res.json([]);
    }
    const json = await resp.json();
    const list = (json.data || [])
      .filter(t => t && t.id && t.is_streamable !== false)
      .map(mapAudiusTrack);

    res.json(list);
  } catch (err) {
    console.warn('Audius search fetch failed:', err.message);
    res.json([]);
  }
});

module.exports = router;
