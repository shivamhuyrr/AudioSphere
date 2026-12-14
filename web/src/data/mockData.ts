export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSecs: number;
  coverGradient: string;
  artworkUrl?: string | null;
  genre: string;
  audioUrl: string;
  source?: 'local' | 'upload' | 'audius';
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverGradient: string;
  trackCount: number;
  owner: string;
}

/** User-created playlist stored in context + localStorage / cloud */
export interface UserPlaylist {
  id: string;
  name: string;
  description: string;
  isPublic?: boolean;
  trackIds: string[];
  tracks?: Track[];
  createdAt: number;
}

export interface SearchCategory {
  id: string;
  name: string;
  color: string;
  iconKey: string;
}

export interface QuickItem {
  id: string;
  name: string;
  coverGradient: string;
  type: string;
}

// Royalty-free SoundHelix MP3s used as placeholder audio
const SH = 'https://www.soundhelix.com/examples/mp3';

export const mockTracks: Track[] = [
  { id: '1',  title: 'Midnight Drive',       artist: 'Neon Pulse',           album: 'Night Cities',  duration: '3:42', durationSecs: 222, coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)', genre: 'Electronic', audioUrl: `${SH}/SoundHelix-Song-1.mp3`  },
  { id: '2',  title: 'Golden Hour',           artist: 'Solaris',              album: 'Daybreak',      duration: '4:15', durationSecs: 255, coverGradient: 'linear-gradient(135deg, #3a6073, #3a7bd5)', genre: 'Pop',        audioUrl: `${SH}/SoundHelix-Song-2.mp3`  },
  { id: '3',  title: 'Ocean Eyes',            artist: 'The Drift',            album: 'Blue Tide',     duration: '3:28', durationSecs: 208, coverGradient: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', genre: 'Indie',      audioUrl: `${SH}/SoundHelix-Song-3.mp3`  },
  { id: '4',  title: 'Ember',                 artist: 'Ashvane',              album: 'Wildfire',      duration: '2:58', durationSecs: 178, coverGradient: 'linear-gradient(135deg, #2c3e50, #000000)', genre: 'R&B',        audioUrl: `${SH}/SoundHelix-Song-4.mp3`  },
  { id: '5',  title: 'Gravity Well',          artist: 'Cosmica',              album: 'Event Horizon', duration: '5:02', durationSecs: 302, coverGradient: 'linear-gradient(135deg, #141e30, #243b55)', genre: 'Ambient',    audioUrl: `${SH}/SoundHelix-Song-5.mp3`  },
  { id: '6',  title: 'Neon Jungle',           artist: 'Vaporwave Collective', album: 'Retrograde',    duration: '3:55', durationSecs: 235, coverGradient: 'linear-gradient(135deg, #000428, #004e92)', genre: 'Electronic', audioUrl: `${SH}/SoundHelix-Song-6.mp3`  },
  { id: '7',  title: 'Lost in Translation',   artist: 'Kairo',                album: 'Wanderlust',    duration: '4:33', durationSecs: 273, coverGradient: 'linear-gradient(135deg, #40e0d0, #ff8c00, #ff0080)', genre: 'Pop',        audioUrl: `${SH}/SoundHelix-Song-7.mp3`  },
  { id: '8',  title: 'Crystalline',           artist: 'Arctic Bloom',         album: 'Frost',         duration: '3:18', durationSecs: 198, coverGradient: 'linear-gradient(135deg, #1d976c, #93f9b9)', genre: 'Indie',      audioUrl: `${SH}/SoundHelix-Song-8.mp3`  },
  { id: '9',  title: 'Dark Matter',           artist: 'Parallax',             album: 'Singularity',   duration: '4:48', durationSecs: 288, coverGradient: 'linear-gradient(135deg, #000000, #434343)', genre: 'Electronic', audioUrl: `${SH}/SoundHelix-Song-9.mp3`  },
  { id: '10', title: 'Afterglow',             artist: 'Luminara',             album: 'Dusk',          duration: '3:37', durationSecs: 217, coverGradient: 'linear-gradient(135deg, #232526, #414345)', genre: 'Ambient',    audioUrl: `${SH}/SoundHelix-Song-10.mp3` },
  { id: '11', title: 'Static Dreams',         artist: 'Ghost Signal',         album: 'Frequencies',   duration: '4:02', durationSecs: 242, coverGradient: 'linear-gradient(135deg, #200122, #6f0000)', genre: 'Electronic', audioUrl: `${SH}/SoundHelix-Song-11.mp3` },
  { id: '12', title: 'Solstice',              artist: 'Meridian',             album: 'Equinox',       duration: '3:51', durationSecs: 231, coverGradient: 'linear-gradient(135deg, #0575e6, #021b79)', genre: 'Ambient',    audioUrl: `${SH}/SoundHelix-Song-12.mp3` },
];

export const mockPlaylists: Playlist[] = [
  { id: 'p1', name: 'Chill Vibes',       description: 'Smooth tracks for your evening', coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)', trackCount: 24, owner: 'You'        },
  { id: 'p2', name: 'Focus Flow',        description: 'Deep work, deep focus',           coverGradient: 'linear-gradient(135deg, #11998e, #38ef7d)', trackCount: 18, owner: 'You'        },
  { id: 'p3', name: 'Rock Classics',     description: 'Timeless guitar anthems',         coverGradient: 'linear-gradient(135deg, #ffd89b, #191919)', trackCount: 32, owner: 'You'        },
  { id: 'p4', name: 'Night Drive',       description: 'Lo-fi beats for late nights',     coverGradient: 'linear-gradient(135deg, #0f2027, #203a43)', trackCount: 15, owner: 'AudioSphere' },
  { id: 'p5', name: 'Morning Energy',    description: 'Start your day right',            coverGradient: 'linear-gradient(135deg, #f12711, #f5af19)', trackCount: 20, owner: 'AudioSphere' },
  { id: 'p6', name: 'Indie Essentials',  description: 'Best of independent artists',     coverGradient: 'linear-gradient(135deg, #3a6073, #3a7bd5)', trackCount: 28, owner: 'AudioSphere' },
];

export const recentlyPlayed: Track[] = [mockTracks[2], mockTracks[5], mockTracks[0], mockTracks[8], mockTracks[3]];
export const madeForYou:    Track[] = [mockTracks[4], mockTracks[1], mockTracks[9], mockTracks[6], mockTracks[11]];
export const trending:      Track[] = [mockTracks[7], mockTracks[10], mockTracks[3], mockTracks[5], mockTracks[1]];

export const quickAccess: QuickItem[] = [
  { id: 'qa1', name: 'Liked Songs',     coverGradient: 'linear-gradient(135deg, #3a1c71, #d76d77, #ffaf7b)', type: 'liked'    },
  { id: 'qa2', name: 'Chill Vibes',    coverGradient: 'linear-gradient(135deg, #1f1c2c, #928dab)', type: 'playlist' },
  { id: 'qa3', name: 'Focus Flow',     coverGradient: 'linear-gradient(135deg, #11998e, #38ef7d)', type: 'playlist' },
  { id: 'qa4', name: 'Night Drive',    coverGradient: 'linear-gradient(135deg, #0f2027, #203a43)', type: 'playlist' },
  { id: 'qa5', name: 'Morning Energy', coverGradient: 'linear-gradient(135deg, #f12711, #f5af19)', type: 'playlist' },
  { id: 'qa6', name: 'Trending Now',   coverGradient: 'linear-gradient(135deg, #0575e6, #021b79)', type: 'playlist' },
];

export const searchCategories: SearchCategory[] = [
  { id: 'sc1',  name: 'Music',        color: 'bg-red-950/60 border-red-500/20 text-red-400',         iconKey: 'music'      },
  { id: 'sc2',  name: 'Podcasts',     color: 'bg-purple-950/60 border-purple-500/20 text-purple-400', iconKey: 'podcast'    },
  { id: 'sc3',  name: 'Live Events',  color: 'bg-blue-950/60 border-blue-500/20 text-blue-400',       iconKey: 'mic'        },
  { id: 'sc4',  name: 'Made For You', color: 'bg-pink-950/60 border-pink-500/20 text-pink-400',       iconKey: 'sparkles'   },
  { id: 'sc5',  name: 'New Releases', color: 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400', iconKey: 'disc'    },
  { id: 'sc6',  name: 'Hip-Hop',      color: 'bg-amber-950/60 border-amber-500/20 text-amber-400',   iconKey: 'headphones' },
  { id: 'sc7',  name: 'Electronic',   color: 'bg-cyan-950/60 border-cyan-500/20 text-cyan-400',       iconKey: 'zap'        },
  { id: 'sc8',  name: 'Ambient',      color: 'bg-indigo-950/60 border-indigo-500/20 text-indigo-400', iconKey: 'moon'       },
  { id: 'sc9',  name: 'Rock',         color: 'bg-rose-950/60 border-rose-500/20 text-rose-400',       iconKey: 'guitar'     },
  { id: 'sc10', name: 'R&B',          color: 'bg-fuchsia-950/60 border-fuchsia-500/20 text-fuchsia-400', iconKey: 'heart'  },
  { id: 'sc11', name: 'Pop',          color: 'bg-orange-950/60 border-orange-500/20 text-orange-400', iconKey: 'star'       },
  { id: 'sc12', name: 'Indie',        color: 'bg-teal-950/60 border-teal-500/20 text-teal-400',       iconKey: 'compass'    },
];
