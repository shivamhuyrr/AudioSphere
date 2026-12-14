import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, User, Settings, LogOut, CreditCard, Bell, ShieldCheck } from 'lucide-react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import AccountModal, { type AccountTab } from './AccountModal';

const TopBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, user, logout } = useAuth();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | null>(null);
  const [accountTab, setAccountTab] = useState<AccountTab | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') ?? '';

  const [notifications, setNotifications] = useState([
    { id: 1, text: 'New release: Neon Horizon by The Static', time: '2h ago', read: false },
    { id: 2, text: 'Weekly mix is ready for you', time: '1d ago', read: false },
    { id: 3, text: 'AudioSphere is now installable as an app', time: '3d ago', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const isSearchPage = location.pathname === '/search';

  useEffect(() => {
    const clickHandler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', clickHandler);
    return () => document.removeEventListener('mousedown', clickHandler);
  }, []);

  const handleAuthTrigger = (mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
  };

  return (
    <>
      <header className="h-16 bg-dark-base/55 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-6 sticky top-0 z-10 w-full select-none">
        
        {/* Left side nav controls + Search context */}
        <div className="flex items-center gap-4">
          <div className="flex gap-1.5">
            <button
              onClick={() => navigate(-1)}
              className="w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-dark-muted hover:text-white transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => navigate(1)}
              className="w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-dark-muted hover:text-white transition-colors"
              aria-label="Go forward"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Search bar inside header when browsing Search view */}
          {isSearchPage && (
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-subtle"
              />
              <input
                type="search"
                placeholder="What do you want to listen to?"
                value={searchQuery}
                onChange={e => {
                  const val = e.target.value;
                  setSearchParams(val ? { q: val } : {}, { replace: true });
                }}
                className="pl-10 pr-4 py-1.5 text-xs text-white rounded-full bg-dark-card border border-dark-border focus:border-brand-green/50 outline-none w-80 focus:ring-2 focus:ring-brand-green/20 transition-all placeholder:text-dark-subtle"
                aria-label="Inline search input"
              />
            </div>
          )}
        </div>

        {/* Right side authentication panel */}
        <div className="flex items-center gap-4">
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/10 transition-colors cursor-pointer mr-2"
              aria-label="Toggle notifications dropdown"
            >
              <Bell size={18} className="text-dark-muted hover:text-white transition-colors" />
              {unreadCount > 0 && (
                <div className="w-2 h-2 bg-red-500 rounded-full absolute top-1 right-1 border border-dark-base"></div>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#18181b] border border-dark-border rounded-lg shadow-card-glow z-50 p-4 animate-scale-in">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-3 pb-2 border-b border-dark-border">
                  Notifications
                </h3>
                <div className="space-y-3">
                  {notifications.map(item => (
                    <div
                      key={item.id}
                      className={`text-left space-y-1 p-2 rounded-md ${
                        !item.read ? 'bg-brand-green/5 border-l-2 border-brand-green' : ''
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] text-dark-subtle">{item.time}</span>
                      </div>
                      <p className="text-xs text-white/80 leading-snug">{item.text}</p>
                    </div>
                  ))}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="w-full mt-4 py-2 text-xs font-bold text-brand-green hover:text-white transition-colors border-t border-dark-border"
                  >
                    Mark all read
                  </button>
                )}
              </div>
            )}
          </div>
          {!isLoggedIn ? (
            <>
              <button
                onClick={() => handleAuthTrigger('signup')}
                className="text-xs font-bold text-dark-muted hover:text-white hover:scale-105 transition-all py-2 px-3"
              >
                Sign up
              </button>
              <button
                onClick={() => handleAuthTrigger('login')}
                className="text-xs font-bold bg-white hover:bg-neutral-200 active:scale-95 text-black px-6 py-2 rounded-full transition-all shadow-sm"
              >
                Log in
              </button>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-black/40 hover:bg-dark-hover transition-colors border border-dark-border"
                aria-haspopup="true"
                aria-expanded={showDropdown}
                aria-label="Account options dropdown"
              >
                {/* Visual Avatar */}
                <div className="w-6 h-6 rounded-full bg-brand-green text-black flex items-center justify-center text-[10px] font-black shadow-sm">
                  {user?.initials ?? 'U'}
                </div>
                <span className="text-white text-xs font-semibold max-w-[100px] truncate">
                  {user?.name}
                </span>
                <ChevronRight
                  size={12}
                  className={`text-dark-muted transition-transform duration-200 ${showDropdown ? 'rotate-90 text-white' : ''}`}
                />
              </button>

              {/* Profile drop-down element */}
              {showDropdown && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#18181b] border border-dark-border rounded-md shadow-card-glow z-50 overflow-hidden animate-scale-in">
                  {[
                    { icon: User,       label: 'Profile',  tab: 'profile'  as AccountTab },
                    { icon: CreditCard, label: 'Account',  tab: 'account'  as AccountTab },
                    { icon: Settings,   label: 'Settings', tab: 'settings' as AccountTab },
                  ].map(({ icon: Icon, label, tab }) => (
                    <button
                      key={label}
                      onClick={() => { setShowDropdown(false); setAccountTab(tab); }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-medium text-dark-muted hover:text-white hover:bg-dark-hover transition-colors"
                    >
                      <Icon size={14} />
                      <span>{label}</span>
                    </button>
                  ))}
                  {user?.isAdmin && (
                    <button
                      onClick={() => { setShowDropdown(false); navigate('/admin'); }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-semibold text-brand-green hover:bg-dark-hover transition-colors"
                    >
                      <ShieldCheck size={14} />
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                  <div className="border-t border-dark-border my-1" />
                  <button
                    onClick={() => { logout(); setShowDropdown(false); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-medium text-dark-muted hover:text-white hover:bg-dark-hover transition-colors"
                  >
                    <LogOut size={14} />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Login modal rendering trigger */}
      {authModalMode && (
        <LoginModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
        />
      )}

      {/* Profile / Account / Settings modal */}
      {accountTab && (
        <AccountModal
          initialTab={accountTab}
          onClose={() => setAccountTab(null)}
          onOpenAdmin={() => navigate('/admin')}
        />
      )}
    </>
  );
};

export default TopBar;
