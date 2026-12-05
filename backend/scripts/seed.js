const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Track = require('../models/Track');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const mockTracks = [
  {
    title: 'Midnight Drive',
    artist: 'Neon Pulse',
    album: 'Night Cities',
    duration: 222, // in seconds
    genre: 'Electronic',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)'
  },
  {
    title: 'Golden Hour',
    artist: 'Solaris',
    album: 'Daybreak',
    duration: 255,
    genre: 'Pop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverGradient: 'linear-gradient(135deg, #3a6073, #3a7bd5)'
  },
  {
    title: 'Ocean Eyes',
    artist: 'The Drift',
    album: 'Blue Tide',
    duration: 208,
    genre: 'Indie',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverGradient: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)'
  },
  {
    title: 'Ember',
    artist: 'Ashvane',
    album: 'Wildfire',
    duration: 178,
    genre: 'R&B',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverGradient: 'linear-gradient(135deg, #2c3e50, #000000)'
  },
  {
    title: 'Gravity Well',
    artist: 'Cosmica',
    album: 'Event Horizon',
    duration: 302,
    genre: 'Ambient',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    coverGradient: 'linear-gradient(135deg, #141e30, #243b55)'
  },
  {
    title: 'Neon Jungle',
    artist: 'Vaporwave Collective',
    album: 'Retrograde',
    duration: 235,
    genre: 'Electronic',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    coverGradient: 'linear-gradient(135deg, #000428, #004e92)'
  },
  {
    title: 'Lost in Translation',
    artist: 'Kairo',
    album: 'Wanderlust',
    duration: 273,
    genre: 'Pop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    coverGradient: 'linear-gradient(135deg, #40e0d0, #ff8c00, #ff0080)'
  },
  {
    title: 'Crystalline',
    artist: 'Arctic Bloom',
    album: 'Frost',
    duration: 198,
    genre: 'Indie',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    coverGradient: 'linear-gradient(135deg, #1d976c, #93f9b9)'
  },
  {
    title: 'Dark Matter',
    artist: 'Parallax',
    album: 'Singularity',
    duration: 288,
    genre: 'Electronic',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    coverGradient: 'linear-gradient(135deg, #000000, #434343)'
  },
  {
    title: 'Afterglow',
    artist: 'Luminara',
    album: 'Dusk',
    duration: 217,
    genre: 'Ambient',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
    coverGradient: 'linear-gradient(135deg, #232526, #414345)'
  },
  {
    title: 'Static Dreams',
    artist: 'Ghost Signal',
    album: 'Frequencies',
    duration: 242,
    genre: 'Electronic',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
    coverGradient: 'linear-gradient(135deg, #200122, #6f0000)'
  },
  {
    title: 'Solstice',
    artist: 'Meridian',
    album: 'Equinox',
    duration: 231,
    genre: 'Ambient',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    coverGradient: 'linear-gradient(135deg, #0575e6, #021b79)'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/audiosphere', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB...');

    // Clear existing tracks
    await Track.deleteMany();
    console.log('Cleared existing tracks.');

    // Insert new tracks
    await Track.insertMany(mockTracks);
    console.log('Successfully seeded database with mock tracks!');

    // Ensure demo/test users exist
    const seedUsers = [
      { name: 'Test User', email: 'test@audiosphere.com', password: 'password123' },
      { name: 'Demo User', email: 'demo@demo.com', password: 'demo1234' }
    ];
    for (const u of seedUsers) {
      const existing = await User.findOne({ email: u.email });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(u.password, 10);
        await User.create({ name: u.name, email: u.email, password: hashedPassword });
      }
    }
    console.log('Successfully ensured demo users exist!');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding DB:', error);
    process.exit(1);
  }
};

seedDB();
