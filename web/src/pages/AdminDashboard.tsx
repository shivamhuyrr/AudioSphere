import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Activity, UserPlus, ListMusic, Upload, Play,
  ShieldCheck, RefreshCw, ArrowLeft, AlertCircle, Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../lib/api';

interface AdminStats {
  summary: {
    usersTotal: number;
    newUsersThisMonth: number;
    activeUsers24h: number;
    activeUsers7d: number;
    activeUsers30d: number;
    playlistsTotal: number;
    tracksTotal: number;
    customUploadsTotal: number;
    playsTotal: number;
  };
  monthlySignups: { month: string; label: string; count: number }[];
  topTracks: { id: string; title: string; artist: string; plays: number; lastPlayed: string }[];
  recentUsers: {
    id: string;
    name: string;
    email: string;
    isAdmin: boolean;
    likedCount: number;
    playlistCount: number;
    createdAt: string;
    lastActiveAt: string;
  }[];
}

const AdminDashboard: React.FC = () => {
  const { user, token, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/admin/stats'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to load admin analytics');
        setStats(null);
      } else {
        setStats(data);
      }
    } catch {
      setError('Could not reach backend analytics endpoint');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleToggleRole = async (targetId: string, currentlyAdmin: boolean) => {
    if (!token) return;
    const nextRole = currentlyAdmin ? 'user' : 'admin';
    setUpdatingUserId(targetId);
    setError('');
    try {
      const res = await fetch(apiUrl(`/api/admin/users/${targetId}/role`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update user role');
      } else if (data.user) {
        setStats(prev =>
          prev
            ? {
                ...prev,
                recentUsers: prev.recentUsers.map(u =>
                  u.id === targetId ? { ...u, isAdmin: data.user.isAdmin } : u
                ),
              }
            : prev
        );
      }
    } catch {
      setError('Could not update user role');
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (!isLoggedIn || !user?.isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4 text-white animate-fade-in">
        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
          <ShieldCheck size={24} />
        </div>
        <h1 className="text-xl font-black">Admin Access Required</h1>
        <p className="text-xs text-dark-muted">
          Sign in with an administrator account to view user analytics and platform metrics.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2 bg-white text-black text-xs font-bold rounded-full hover:bg-neutral-200"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const maxMonthly = Math.max(1, ...(stats?.monthlySignups.map(m => m.count) ?? [1]));

  return (
    <div className="space-y-8 text-white select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="w-8 h-8 rounded-full bg-dark-card border border-dark-border flex items-center justify-center text-dark-muted hover:text-white"
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-brand-green" />
              <h1 className="text-2xl font-black tracking-tight">Admin Dashboard</h1>
            </div>
            <p className="text-xs text-dark-muted mt-0.5">
              Live MongoDB Atlas analytics · Users, Monthly Growth & Active Sessions
            </p>
          </div>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-border rounded-full text-xs font-bold hover:bg-dark-hover transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 text-xs bg-red-950/20 border border-red-500/20 p-3 rounded-lg">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {loading && !stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-dark-card border border-dark-border animate-pulse" />
          ))}
        </div>
      ) : stats && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: stats.summary.usersTotal, sub: `${stats.summary.newUsersThisMonth} joined last 30d`, icon: Users },
              { label: 'Monthly Active (MAU)', value: stats.summary.activeUsers30d, sub: `${stats.summary.activeUsers7d} active last 7d`, icon: Activity },
              { label: 'Daily Active (DAU)', value: stats.summary.activeUsers24h, sub: 'Active in last 24h', icon: UserPlus },
              { label: 'Total Plays Logged', value: stats.summary.playsTotal, sub: `${stats.summary.playlistsTotal} playlists · ${stats.summary.customUploadsTotal} uploads`, icon: Play },
            ].map(({ label, value, sub, icon: Icon }) => (
              <div key={label} className="bg-dark-card border border-dark-border rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-dark-muted uppercase tracking-wider">{label}</span>
                  <Icon size={15} className="text-brand-green" />
                </div>
                <p className="text-3xl font-black text-white">{value}</p>
                <p className="text-[11px] text-dark-muted">{sub}</p>
              </div>
            ))}
          </div>

          {/* Secondary Metric Strip */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-dark-card border border-dark-border rounded-xl p-4 flex items-center gap-3">
              <ListMusic size={18} className="text-brand-green shrink-0" />
              <div>
                <p className="text-lg font-black">{stats.summary.playlistsTotal}</p>
                <p className="text-[11px] text-dark-muted">Cloud Playlists</p>
              </div>
            </div>
            <div className="bg-dark-card border border-dark-border rounded-xl p-4 flex items-center gap-3">
              <Upload size={18} className="text-brand-green shrink-0" />
              <div>
                <p className="text-lg font-black">{stats.summary.customUploadsTotal}</p>
                <p className="text-[11px] text-dark-muted">Personal MP3 Uploads</p>
              </div>
            </div>
            <div className="bg-dark-card border border-dark-border rounded-xl p-4 flex items-center gap-3">
              <Play size={18} className="text-brand-green shrink-0" />
              <div>
                <p className="text-lg font-black">{stats.summary.tracksTotal}</p>
                <p className="text-[11px] text-dark-muted">Total Catalog Tracks</p>
              </div>
            </div>
          </div>

          {/* Charts + Top Tracks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Signups Bar Chart */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <h2 className="text-sm font-bold text-white mb-4">Monthly User Signups (Last 6 Months)</h2>
              <div className="flex items-end justify-between gap-3 h-40 pt-4">
                {stats.monthlySignups.map(m => {
                  const pct = Math.max(8, Math.round((m.count / maxMonthly) * 100));
                  return (
                    <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-xs font-bold text-white">{m.count}</span>
                      <div className="w-full bg-dark-hover rounded-t-md h-28 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-brand-green rounded-t-md transition-all duration-500"
                          style={{ height: `${m.count === 0 ? 4 : pct}%`, opacity: m.count === 0 ? 0.25 : 1 }}
                        />
                      </div>
                      <span className="text-[10px] text-dark-muted font-medium">{m.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Played Tracks */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <h2 className="text-sm font-bold text-white mb-4">Top Played Catalog Tracks</h2>
              {stats.topTracks.length === 0 ? (
                <p className="text-xs text-dark-muted py-10 text-center">
                  No logged plays yet — play tracks while logged in to populate top charts.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {stats.topTracks.map((t, idx) => (
                    <div key={t.id} className="flex items-center justify-between p-2.5 rounded-lg bg-dark-surface border border-dark-border">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-black text-brand-green w-4">{idx + 1}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{t.title}</p>
                          <p className="text-[10px] text-dark-muted truncate">{t.artist}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white shrink-0">{t.plays} plays</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Registered Users Table */}
          <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-dark-border flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-white">Registered Users ({stats.recentUsers.length})</h2>
              <div className="relative w-64">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
                <input
                  type="search"
                  value={userQuery}
                  onChange={e => setUserQuery(e.target.value)}
                  placeholder="Search users by name or email..."
                  className="w-full pl-8 pr-3 py-1.5 bg-dark-surface border border-dark-border rounded-full text-xs text-white placeholder:text-dark-subtle focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-wider text-dark-muted border-b border-dark-border bg-dark-surface/50">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Liked</th>
                    <th className="px-5 py-3">Playlists</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3">Last Active</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border/50">
                  {stats.recentUsers
                    .filter(u => {
                      const q = userQuery.trim().toLowerCase();
                      return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
                    })
                    .map(u => {
                      const isSelf = u.id === user?.id;
                      return (
                        <tr key={u.id} className="hover:bg-dark-hover/40">
                          <td className="px-5 py-3">
                            <p className="font-bold text-white">{u.name}</p>
                            <p className="text-[10px] text-dark-muted">{u.email}</p>
                          </td>
                          <td className="px-5 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.isAdmin ? 'bg-brand-green/15 text-brand-green' : 'bg-dark-hover text-dark-muted'
                            }`}>
                              {u.isAdmin ? 'Admin' : 'Member'}
                            </span>
                          </td>
                          <td className="px-5 py-3 tabular-nums">{u.likedCount}</td>
                          <td className="px-5 py-3 tabular-nums">{u.playlistCount}</td>
                          <td className="px-5 py-3 text-dark-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="px-5 py-3 text-dark-muted">{new Date(u.lastActiveAt).toLocaleString()}</td>
                          <td className="px-5 py-3 text-right">
                            <button
                              onClick={() => handleToggleRole(u.id, u.isAdmin)}
                              disabled={isSelf || updatingUserId === u.id}
                              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-dark-surface border border-dark-border hover:border-brand-green/40 hover:text-white text-dark-muted disabled:opacity-40 transition-colors"
                            >
                              {updatingUserId === u.id
                                ? 'Updating...'
                                : u.isAdmin
                                  ? 'Demote'
                                  : 'Make Admin'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
