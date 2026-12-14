import React from 'react';
import { Play, Pause, Clock, MoreHorizontal } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { quickAccess, madeForYou, trending, mockTracks, recentlyPlayed as mockRecentlyPlayed } from '../data/mockData';
import type { Track } from '../data/mockData';
import TrackCard from '../components/TrackCard';
import SectionRow from '../components/SectionRow';
import TrackContextMenu from '../components/TrackContextMenu';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return 'Good morning';
  if (h >= 12 && h < 18) return 'Good afternoon';
  if (h >= 18 && h < 22) return 'Good evening';
  return 'Good night';
};

const Home: React.FC = () => {
  const { playTrack, allTracks, audiusTracks, recentlyPlayed, currentTrack, isPlaying } = usePlayer();
  const tracksList = allTracks.length > 0 ? allTracks : mockTracks;
  const uploadedTracks = tracksList.filter(t => t.source === 'upload');
  const recentList = recentlyPlayed.length > 0 ? recentlyPlayed : mockRecentlyPlayed;
  const featuredTrack = currentTrack ?? tracksList[0];

  const handleQuickAccessPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Default play first track from general catalog
    playTrack(tracksList[0], tracksList);
  };

  return (
    <div className="space-y-8 select-none text-white animate-fade-in">
      
      {/* Greeting and Quick Access items grid */}
      <div>
        <div className="mb-4">
          <h1 className="text-2xl font-black tracking-tight text-white">
            {getGreeting()}
          </h1>
          <p className="text-dark-muted text-xs font-medium mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Hero banner */}
        <div className="w-full h-[196px] rounded-2xl overflow-hidden mb-6 relative group select-none shadow-2xl border border-white/[0.08]">
          <div
            className="absolute inset-0 opacity-85 transition-all duration-700 group-hover:scale-105"
            style={{
              background: featuredTrack?.coverGradient || 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.28),transparent_55%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

          <div className="absolute inset-0 p-6 flex flex-col justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass text-[10px] font-bold uppercase tracking-widest text-brand-green">
                <span className={`w-1.5 h-1.5 rounded-full bg-brand-green ${isPlaying ? 'animate-ping' : ''}`} />
                {currentTrack ? 'Now Vibing' : 'Featured Mix'}
              </span>
            </div>

            <div>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-1 drop-shadow-md">
                {currentTrack ? currentTrack.title : 'Your music, your rules.'}
              </h2>
              <p className="text-sm font-medium text-white/80 drop-shadow">
                {currentTrack
                  ? `${currentTrack.artist} · ${currentTrack.album}`
                  : 'Discover, play, and vibe.'}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => playTrack(featuredTrack, tracksList)}
            className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-brand-green text-black flex items-center justify-center shadow-brand-glow hover:scale-105 active:scale-95 transition-all z-10 opacity-90 group-hover:opacity-100 duration-300"
            aria-label="Play featured mix"
          >
            <Play size={20} fill="currentColor" color="currentColor" className="ml-1" />
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickAccess.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:border-white/[0.12] overflow-hidden text-left group cursor-pointer transition-all duration-200 hover:shadow-xl"
              onClick={handleQuickAccessPlay}
            >
              {/* Cover coverGradient */}
              <div
                className="w-16 h-16 shrink-0 shadow"
                style={{ background: item.coverGradient }}
              />
              <span className="font-bold text-xs pr-2 truncate">{item.name}</span>
              
              {/* Play floating trigger button on hover */}
              <button
                onClick={handleQuickAccessPlay}
                className="ml-auto mr-4 w-8 h-8 rounded-full bg-brand-green text-black flex items-center justify-center shadow opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:scale-105 active:scale-95 shadow-brand-glow/20"
                aria-label={`Play ${item.name}`}
              >
                <Play size={14} fill="currentColor" color="currentColor" className="ml-0.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Personal Uploaded MP3s */}
      {uploadedTracks.length > 0 && (
        <SectionRow title="Your Uploads" onSeeAll={() => {}}>
          {uploadedTracks.map(track => (
            <TrackCard key={track.id} track={track} queue={uploadedTracks} />
          ))}
        </SectionRow>
      )}

      {/* Live Audius Catalog */}
      {audiusTracks.length > 0 && (
        <SectionRow title="Trending on Audius" onSeeAll={() => {}}>
          {audiusTracks.map(track => (
            <TrackCard key={track.id} track={track} queue={audiusTracks} />
          ))}
        </SectionRow>
      )}

      {/* Made for You Horizontal scroller tray */}
      <SectionRow title="Made for You" onSeeAll={() => {}}>
        {madeForYou.map(track => (
          <TrackCard key={track.id} track={track} queue={madeForYou} />
        ))}
      </SectionRow>

      {/* Recently Played scroller tray */}
      <SectionRow title="Recently Played" onSeeAll={() => {}}>
        {recentList.map(track => (
          <TrackCard key={track.id} track={track} queue={recentList} />
        ))}
      </SectionRow>

      {/* Trending scroller tray */}
      <SectionRow title="Trending Now" onSeeAll={() => {}}>
        {trending.map(track => (
          <TrackCard key={track.id} track={track} queue={trending} />
        ))}
      </SectionRow>

      {/* Tracks catalog lists */}
      <section className="space-y-4">
        <h3 className="text-lg font-black tracking-tight text-white">
          All Tracks
        </h3>
        
        <div className="bg-dark-card border border-dark-border rounded-md overflow-hidden p-1 shadow-sm">
          {/* Header row */}
          <div className="grid grid-cols-[16px_4fr_3fr_40px_1fr] gap-4 px-4 py-2 text-[10px] font-bold text-dark-muted uppercase tracking-widest border-b border-dark-border select-none">
            <span>#</span>
            <span>Title</span>
            <span>Album</span>
            <span></span>
            <span className="flex justify-end pr-1">
              <Clock size={12} />
            </span>
          </div>

          {/* List items */}
          <div className="divide-y divide-dark-border/40">
            {tracksList.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx + 1}
                queue={tracksList}
              />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

/* Track Row component definition */
interface TrackRowProps {
  track: Track;
  index: number;
  queue: Track[];
}

const TrackRow: React.FC<TrackRowProps> = ({ track, index, queue }) => {
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();
  const isActive = currentTrack?.id === track.id;
  const [menuPos, setMenuPos] = React.useState<{ x: number; y: number } | null>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleRowClick = () => {
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, queue);
    }
  };

  return (
    <>
    <div
      onClick={handleRowClick}
      onContextMenu={handleContextMenu}
      className="grid grid-cols-[16px_4fr_3fr_40px_1fr] gap-4 px-4 py-2.5 items-center cursor-pointer group hover:bg-dark-hover transition-colors rounded relative"
      role="button"
      tabIndex={0}
      aria-label={`Play ${track.title}`}
    >
      {/* Index number or equalizer bars */}
      <div className="text-center">
        {isActive && isPlaying ? (
          <div className="eq-bars justify-center">
            <span />
            <span />
            <span />
          </div>
        ) : (
          <span className={`text-xs font-semibold tabular-nums ${isActive ? 'text-brand-green' : 'text-dark-muted'} group-hover:hidden`}>
            {index}
          </span>
        )}
        
        {/* Play/Pause hover icon */}
        <button className="hidden group-hover:flex items-center justify-center mx-auto text-white">
          {isActive && isPlaying ? (
            <Pause size={12} fill="currentColor" color="currentColor" />
          ) : (
            <Play size={12} fill="currentColor" color="currentColor" className="ml-0.5" />
          )}
        </button>
      </div>

      {/* Cover image, Title, Artist info */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded shrink-0 border border-white/5 overflow-hidden relative"
          style={{ background: track.coverGradient }}
        >
          {track.artworkUrl && (
            <img
              src={track.artworkUrl}
              alt={track.title}
              loading="lazy"
              className="w-full h-full object-cover"
              onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className={`text-xs font-bold truncate leading-tight ${isActive ? 'text-brand-green' : 'text-white'}`}>
            {track.title}
          </p>
          <p className="text-[10px] text-dark-muted font-medium truncate mt-1">
            {track.artist}
          </p>
        </div>
      </div>

      {/* Album name */}
      <p className="text-xs text-dark-muted font-medium truncate">
        {track.album}
      </p>

      {/* Context Menu Button */}
      <button 
        className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-white transition-opacity flex justify-center"
        onClick={(e) => {
          e.stopPropagation();
          setMenuPos({ x: e.clientX, y: e.clientY });
        }}
      >
        <MoreHorizontal size={16} />
      </button>

      {/* Track duration */}
      <p className="text-xs text-dark-muted font-semibold text-right tabular-nums pr-1">
        {track.duration}
      </p>

    </div>
    {menuPos && (
      <TrackContextMenu
        track={track}
        x={menuPos.x}
        y={menuPos.y}
        onClose={() => setMenuPos(null)}
      />
    )}
    </>
  );
};

export default Home;
