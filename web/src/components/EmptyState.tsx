import React from 'react';
import { Music, Heart, ListMusic, Search } from 'lucide-react';

type EmptyStateVariant = 'liked' | 'playlist' | 'search' | 'queue' | 'generic';

interface EmptyStateProps {
  variant?: EmptyStateVariant;
  message?: string;
  subMessage?: string;
}

const CONFIG = {
  liked:    { icon: Heart,      title: 'No liked songs yet',      sub: 'Hit the heart on any track to save it here.' },
  playlist: { icon: ListMusic,  title: 'This playlist is empty',   sub: 'Add tracks from the Home or Search page.' },
  search:   { icon: Search,     title: 'No results found',         sub: 'Try a different spelling or search for an artist, song, or genre.' },
  queue:    { icon: Music,      title: 'Queue is empty',           sub: 'Play a track to start the queue.' },
  generic:  { icon: Music,      title: 'Nothing here yet',         sub: 'Check back later.' },
};

const EmptyState: React.FC<EmptyStateProps> = ({ variant = 'generic', message, subMessage }) => {
  const { icon: Icon, title, sub } = CONFIG[variant];
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center select-none">
      <div className="w-14 h-14 rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-4">
        <Icon size={22} className="text-dark-muted" />
      </div>
      <p className="text-sm font-bold text-white mb-1">{message ?? title}</p>
      <p className="text-xs text-dark-muted max-w-[240px] leading-relaxed">{subMessage ?? sub}</p>
    </div>
  );
};

export default EmptyState;
