import React from 'react';

interface SkeletonProps {
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

// Base shimmer skeleton block
const Skeleton: React.FC<SkeletonProps> = ({ className = '', rounded = 'md' }) => {
  const r = { sm: 'rounded-sm', md: 'rounded', lg: 'rounded-lg', full: 'rounded-full' }[rounded];
  return <div className={`animate-pulse bg-dark-hover ${r} ${className}`} />;
};

// Track row skeleton
export const TrackRowSkeleton: React.FC = () => (
  <div className="grid grid-cols-[16px_4fr_3fr_40px_1fr] gap-4 px-4 py-3 border-b border-dark-border/40">
    <Skeleton className="w-3 h-3 mt-1" rounded="sm" />
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 shrink-0" rounded="md" />
      <div className="space-y-1.5 flex-1">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-2.5 w-20" rounded="sm" />
      </div>
    </div>
    <Skeleton className="h-3 w-24 my-auto" rounded="sm" />
    <div />
    <Skeleton className="h-3 w-10 ml-auto my-auto" rounded="sm" />
  </div>
);

// Card skeleton (for Recently Played, Made For You)
export const CardSkeleton: React.FC = () => (
  <div className="flex flex-col gap-2 p-3 rounded-xl bg-dark-card border border-dark-border">
    <Skeleton className="w-full aspect-square" rounded="lg" />
    <Skeleton className="h-3 w-3/4" />
    <Skeleton className="h-2.5 w-1/2" rounded="sm" />
  </div>
);

// Artist circle skeleton
export const ArtistSkeleton: React.FC = () => (
  <div className="flex flex-col items-center gap-2 p-4">
    <Skeleton className="w-20 h-20" rounded="full" />
    <Skeleton className="h-2.5 w-16" rounded="sm" />
    <Skeleton className="h-2 w-10" rounded="sm" />
  </div>
);

export default Skeleton;
