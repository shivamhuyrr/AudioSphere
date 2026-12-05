import { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search as SearchIcon, Music, Radio, Mic, Sparkles,
  Disc, Headphones, Zap, Moon, Heart, Star, Compass, X
} from 'lucide-react';
import { mockTracks, searchCategories } from '../data/mockData';
import TrackCard from '../components/TrackCard';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../lib/api';

const iconMap: Record<string, React.ComponentType<any>> = {
  music:      Music,
  podcast:    Radio,
  mic:        Mic,
  sparkles:   Sparkles,
  disc:       Disc,
  headphones: Headphones,
  zap:        Zap,
  moon:       Moon,
  guitar:     Music,
  heart:      Heart,
  star:       Star,
  compass:    Compass,
};

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [audiusResults, setAudiusResults] = useState<typeof mockTracks>([]);
  const [searchingAudius, setSearchingAudius] = useState(false);

  // Sync external URL query changes (e.g. from TopBar inline search)
  useEffect(() => {
    const urlQ = searchParams.get('q') ?? '';
    if (urlQ !== query) setQuery(urlQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateQuery = (next: string) => {
    setQuery(next);
    setSearchParams(next ? { q: next } : {}, { replace: true });
  };
  const searchRef = useRef<HTMLDivElement>(null);
  const { playTrack, currentTrack, togglePlay, allTracks } = usePlayer();

  // Use API-fetched tracks, fall back to mockTracks if not yet loaded
  const catalog = allTracks.length > 0 ? allTracks : mockTracks;

  const suggestions = useMemo(() => {
    if (!query.trim() || query.length < 1) return [];
    const q = query.toLowerCase();
    const titles  = catalog.filter(t => t.title.toLowerCase().includes(q)).map(t => t.title);
    const artists = catalog.filter(t => t.artist.toLowerCase().includes(q)).map(t => t.artist);
    return [...new Set([...titles, ...artists])].slice(0, 6);
  }, [query, catalog]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const localResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return catalog.filter(
      t =>
        t.title.toLowerCase().includes(q)  ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)  ||
        t.genre.toLowerCase().includes(q)
    );
  }, [query, catalog]);

  // Debounced live Audius search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setAudiusResults([]);
      setSearchingAudius(false);
      return;
    }

    const controller = new AbortController();
    setSearchingAudius(true);
    const abortTimer = setTimeout(() => controller.abort(), 3000);
    const timer = setTimeout(() => {
      fetch(apiUrl(`/api/audius/search?query=${encodeURIComponent(trimmed)}&limit=12`), {
        signal: controller.signal,
      })
        .then(r => (r.ok ? r.json() : []))
        .then(data => {
          if (Array.isArray(data)) setAudiusResults(data);
        })
        .catch(() => {})
        .finally(() => {
          clearTimeout(abortTimer);
          setSearchingAudius(false);
        });
    }, 250);

    return () => {
      clearTimeout(timer);
      clearTimeout(abortTimer);
      controller.abort();
    };
  }, [query]);

  const results = useMemo(() => {
    const seen = new Set(localResults.map(t => t.id));
    return [...localResults, ...audiusResults.filter(t => !seen.has(t.id))];
  }, [localResults, audiusResults]);

  const hasResults = results.length > 0;
  const topResult  = results[0];

  const isTopActive = topResult && currentTrack?.id === topResult.id;

  return (
    <div className="space-y-8 select-none text-white animate-fade-in">

      {/* Search bar */}
      <div>
        <h1 className="text-2xl font-black tracking-tight mb-4">Search</h1>
        <div ref={searchRef} className="relative max-w-xl">
          <SearchIcon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-muted pointer-events-none"
          />
          <input
            id="search-input"
            type="search"
            placeholder="Artists, songs, or genres..."
            value={query}
            onChange={e => { updateQuery(e.target.value); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={e => e.key === 'Escape' && setShowSuggestions(false)}
            className="w-full pl-11 pr-10 py-3.5 text-sm text-white rounded-lg bg-dark-card border border-dark-border focus:border-brand-green/40 focus:ring-2 focus:ring-brand-green/10 outline-none transition-all placeholder:text-dark-muted font-medium"
            aria-label="Find catalog media"
            autoFocus
          />
          {query && (
            <button
              onClick={() => updateQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-muted hover:text-white transition-colors"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#1c1c1f] border border-dark-border rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  className="w-full px-4 py-2.5 text-sm flex items-center gap-2.5 hover:bg-dark-hover cursor-pointer transition-colors text-left text-dark-muted hover:text-white"
                  onClick={() => { updateQuery(s); setShowSuggestions(false); }}
                >
                  <Music size={13} className="shrink-0 text-brand-green" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {query.trim() ? (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-dark-muted uppercase tracking-widest">
              {hasResults ? `Results for "${query}"` : searchingAudius ? `Searching Audius for "${query}"...` : `No results found for "${query}"`}
            </h2>
            {audiusResults.length > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-green/10 text-brand-green border border-brand-green/20">
                Includes Audius Live Stream
              </span>
            )}
          </div>

          {hasResults ? (
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">

              {/* Top Result card */}
              <div>
                <p className="text-xs font-bold text-dark-muted uppercase tracking-widest mb-3">Top result</p>
                <button
                  onClick={() => isTopActive ? togglePlay() : playTrack(topResult, results)}
                  className="w-full text-left p-5 rounded-xl bg-dark-card border border-dark-border hover:bg-dark-hover transition-all duration-200 group"
                >
                  <div
                    className="w-20 h-20 rounded-lg mb-4 shadow-card-glow border border-white/[0.06] group-hover:scale-105 transition-transform duration-300 overflow-hidden relative"
                    style={{ background: topResult.coverGradient }}
                  >
                    {topResult.artworkUrl && (
                      <img
                        src={topResult.artworkUrl}
                        alt={topResult.title}
                        className="w-full h-full object-cover"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    )}
                  </div>
                  <h3 className={`text-2xl font-black truncate mb-1 ${isTopActive ? 'text-brand-green' : 'text-white'}`}>
                    {topResult.title}
                  </h3>
                  <p className="text-dark-muted text-xs font-semibold">{topResult.artist} · {topResult.genre}</p>
                </button>
              </div>

              {/* Tracks grid */}
              <div>
                <p className="text-xs font-bold text-dark-muted uppercase tracking-widest mb-3">Tracks</p>
                <div className="flex flex-wrap gap-3">
                  {results.map(track => (
                    <TrackCard key={track.id} track={track} queue={results} />
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-20 bg-dark-card border border-dark-border rounded-xl max-w-md">
              <SearchIcon size={40} className="mx-auto text-dark-subtle mb-4 opacity-40" />
              <p className="text-white font-bold text-sm mb-1">No results found</p>
              <p className="text-dark-muted text-xs">
                Try a different spelling or search for an artist, song, or genre.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Categories */
        <div>
          <h2 className="text-sm font-bold text-dark-muted uppercase tracking-widest mb-4">
            Browse all genres
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {searchCategories.map(cat => {
              const IconComp = iconMap[cat.iconKey] || Music;
              return (
                <button
                  key={cat.id}
                  onClick={() => updateQuery(cat.name)}
                  className={`relative aspect-[16/10] rounded-xl border p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg overflow-hidden group ${cat.color}`}
                  aria-label={`Browse ${cat.name}`}
                >
                  <span className="font-bold text-xs tracking-wide block">
                    {cat.name}
                  </span>
                  <div className="absolute bottom-2 right-2 opacity-25 group-hover:opacity-50 transition-all duration-200 group-hover:scale-110">
                    <IconComp size={34} strokeWidth={1.5} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
