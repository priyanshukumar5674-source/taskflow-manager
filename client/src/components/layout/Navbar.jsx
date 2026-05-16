import { useState, useEffect } from 'react';
import { Bell, Search, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { userAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await userAPI.getNotifications();
        setNotifications(data.data);
        setUnread(data.unreadCount);
      } catch { /* ignore */ }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async () => {
    await userAPI.markNotificationsRead();
    setUnread(0);
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tasks?search=${searchQuery}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="h-16 glass-panel border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm shadow-black/20">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-2 bg-dark/50 border border-dark-border rounded-lg px-3 py-2 w-64 focus-within:w-80 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all duration-300">
        <Search size={16} className="text-dark-muted" />
        <input
          type="text"
          placeholder="Search tasks, projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent text-sm text-dark-text placeholder-dark-muted outline-none w-full"
        />
      </form>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button onClick={toggle} className="p-2 text-dark-muted hover:text-white rounded-lg hover:bg-white/5 transition-colors">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifs(!showNotifs); if (unread > 0) handleMarkRead(); }}
            className="p-2 text-dark-muted hover:text-white rounded-lg hover:bg-white/5 transition-colors relative"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {unread}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 glass-card p-2 max-h-80 overflow-y-auto shadow-2xl border border-white/10">
              <p className="text-xs font-semibold text-dark-muted uppercase px-3 py-2">Notifications</p>
              {notifications.length === 0 ? (
                <p className="text-xs text-dark-muted text-center py-4">No notifications</p>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div key={n._id} className={`px-3 py-2 text-xs rounded-lg mb-1 ${n.read ? 'text-dark-muted' : 'text-dark-text bg-white/5'}`}>
                    {n.message}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="flex items-center gap-3 ml-2 pl-3 border-l border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-dark-text">{user?.name}</p>
            <p className="text-xs text-dark-muted capitalize">{user?.role}</p>
          </div>
          <button onClick={logout} className="p-2 text-dark-muted hover:text-danger rounded-lg hover:bg-white/5 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
