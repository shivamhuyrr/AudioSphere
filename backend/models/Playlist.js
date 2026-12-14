const mongoose = require('mongoose');

const trackSnapshotSchema = new mongoose.Schema({
  id:            { type: String, required: true },
  title:         { type: String, required: true },
  artist:        { type: String, required: true },
  album:         { type: String, default: 'Unknown Album' },
  duration:      { type: String, default: '3:00' },
  durationSecs:  { type: Number, default: 180 },
  coverGradient: { type: String, default: 'linear-gradient(135deg, #1f1c2c, #928dab)' },
  artworkUrl:    { type: String, default: null },
  genre:         { type: String, default: 'General' },
  audioUrl:      { type: String, required: true },
  source:        { type: String, default: 'local' },
}, { _id: false });

const playlistSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  isPublic:    { type: Boolean, default: false },
  tracks:      { type: [trackSnapshotSchema], default: [] },
  createdAt:   { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Playlist', playlistSchema);
