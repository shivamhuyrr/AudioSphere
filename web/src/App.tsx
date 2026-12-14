import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { PlayerProvider } from './context/PlayerContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import PlaylistView from './pages/PlaylistView';
import AlbumView from './pages/AlbumView';
import AdminDashboard from './pages/AdminDashboard';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import ShortcutCheatsheet from './components/ShortcutCheatsheet';

// Keyboard shortcuts must be inside PlayerProvider
const ShortcutsBridge: React.FC<{ onShowCheatsheet: () => void }> = ({ onShowCheatsheet }) => {
  useKeyboardShortcuts(onShowCheatsheet);
  return null;
};

function App() {
  const [showCheatsheet, setShowCheatsheet] = useState(false);

  return (
    <AuthProvider>
      <ToastProvider>
        <PlayerProvider>
          <Router>
            <ShortcutsBridge onShowCheatsheet={() => setShowCheatsheet(true)} />
            <Layout>
              <Routes>
                <Route path="/"                        element={<Home />}         />
                <Route path="/search"                  element={<Search />}       />
                <Route path="/library"                 element={<Library />}      />
                <Route path="/playlist/:id"            element={<PlaylistView />} />
                <Route path="/album/:name"             element={<AlbumView />}    />
                <Route path="/admin"                   element={<AdminDashboard />} />
              </Routes>
            </Layout>
            {showCheatsheet && (
              <ShortcutCheatsheet onClose={() => setShowCheatsheet(false)} />
            )}
          </Router>
        </PlayerProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
