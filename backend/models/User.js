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

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, required: true },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  lastActiveAt: { type: Date, default: Date.now },
  preferences: {
    eqPreset:          { type: String, default: 'Normal' },
    playbackSpeed:     { type: Number, default: 1, min: 0.5, max: 2 },
    crossfadeDuration: { type: Number, default: 3, min: 0, max: 12 },
  },
  likedTracks:  { type: [trackSnapshotSchema], default: [] },
  createdAt:    { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
