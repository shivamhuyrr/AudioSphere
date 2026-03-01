import { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import axios from 'axios';

interface Track {
    id: number;
    title: string;
    artist: string;
    audioUrl: string;
}

const Home = () => {
    const [tracks, setTracks] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTracks = async () => {
            try {
                // Fetch tracks from the mock search endpoint
                const res = await axios.get('http://localhost:5000/api/tracks/search?query=all');
                setTracks(res.data);
            } catch (error) {
                console.error('Error fetching tracks:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTracks();
    }, []);

    return (
        <div className="text-white">
            <h2 className="text-3xl font-bold mb-6">Good evening</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                {/* Quick access cards */}
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-[#2a2a2a] hover:bg-[#3a3a3a] transition-colors rounded-md flex items-center overflow-hidden cursor-pointer group">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 shrink-0"></div>
                        <span className="font-bold px-4 truncate">Daily Mix {i}</span>
                    </div>
                ))}
            </div>

            <h3 className="text-2xl font-bold mb-4">Made for you</h3>
            {loading ? (
                <div className="text-[#b3b3b3] mb-4">Loading tracks...</div>
            ) : (
                <div className="flex gap-6 overflow-x-auto pb-4">
                    {/* Horizontal list of tracks */}
                    {tracks.map((track) => (
                        <div key={track.id} className="bg-[#181818] p-4 rounded-md hover:bg-[#282828] transition-colors cursor-pointer w-[180px] shrink-0 group">
                            <div className="w-full aspect-square bg-gradient-to-br from-indigo-500 to-purple-500 rounded-md mb-4 shadow-lg relative flex items-center justify-center">
                                {/* Play button appears on hover */}
                                <button className="absolute bottom-2 right-2 bg-[#1db954] rounded-full p-3 opacity-0 group-hover:opacity-100 hover:scale-105 transition-all shadow-xl translate-y-2 group-hover:translate-y-0">
                                    <Play size={20} fill="black" color="black" className="ml-1" />
                                </button>
                                <span className="text-4xl">🎵</span>
                            </div>
                            <h4 className="font-bold mb-1 truncate">{track.title}</h4>
                            <p className="text-sm text-[#b3b3b3] line-clamp-2">{track.artist}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
