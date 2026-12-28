import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Heart,
  History,
  LogOut,
  Settings,
  Shield,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import type { AppRoute, ListKind } from '../types/domain.ts';

interface UserDashboardPageProps {
  initialTab?: string;
  navigate: (next: AppRoute) => void;
}

type DashTab = 'bookmark' | 'reading_list' | 'favourite' | 'completed' | 'history' | 'likes' | 'settings';

export function UserDashboardPage({ initialTab, navigate }: UserDashboardPageProps) {
  const { user, profile, privateInfo, role, isStaff, openAuthModal, signOut, updateProfileSettings } =
    useAuth();
  const { bookmarks, likes, chapters, toggleBookmark, notify } = useData();

  const [tab, setTab] = useState<DashTab>((initialTab as DashTab) || 'bookmark');
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [favoriteUniverse, setFavoriteUniverse] = useState(
    profile?.favoriteUniverse || 'Marvel Comics'
  );
  const [spoilerFilter, setSpoilerFilter] = useState(Boolean(privateInfo?.spoilerFilter));
  const [digestEnabled, setDigestEnabled] = useState(privateInfo?.digestEnabled ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setBio(profile?.bio || '');
    setFavoriteUniverse(profile?.favoriteUniverse || 'Marvel Comics');
    setSpoilerFilter(Boolean(privateInfo?.spoilerFilter));
    setDigestEnabled(privateInfo?.digestEnabled ?? true);
  }, [profile, privateInfo, user?.displayName]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-4xl font-bold text-white mb-3">
          Your Personal Archive
        </h1>
        <p className="text-sm text-zinc-400 mb-8">
          Sign in to access saved bookmarks, favourite characters, reading history, completed chapters, and account preferences.
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-6 py-3 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-sm font-semibold cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const byKind = (k: ListKind) => bookmarks.filter((b) => b.listKind === k);
  const likedChapters = likes
    .map((l) => chapters.find((ch) => ch.id === l.chapterId))
    .filter((ch): ch is NonNullable<typeof ch> => Boolean(ch));

  const tabs: { id: DashTab; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: 'bookmark', label: 'Bookmarks', count: byKind('bookmark').length, icon: <Bookmark className="w-4 h-4" /> },
    { id: 'reading_list', label: 'Reading List', count: byKind('reading_list').length, icon: <Bookmark className="w-4 h-4" /> },
    { id: 'favourite', label: 'Favourites', count: byKind('favourite').length, icon: <Heart className="w-4 h-4" /> },
    { id: 'completed', label: 'Completed', count: byKind('completed').length, icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'history', label: 'History', count: byKind('history').length, icon: <History className="w-4 h-4" /> },
    { id: 'likes', label: 'Liked Summaries', count: likedChapters.length, icon: <Heart className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileSettings({
        displayName,
        bio,
        favoriteUniverse,
        spoilerFilter,
        digestEnabled,
      });
      notify('Account settings updated.');
    } finally {
      setSaving(false);
    }
  };

  const openSavedItem = (b: (typeof bookmarks)[number]) => {
    if (b.targetType === 'content') navigate({ page: 'content', id: b.targetId });
    else if (b.targetType === 'chapter') navigate({ page: 'reader', chapterId: b.targetId });
    else if (b.targetType === 'character') navigate({ page: 'character', id: b.targetId });
    else navigate({ page: 'storyArc', id: b.targetId });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#1d1e30]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-[#2d2e48] bg-[#141525] shrink-0">
            <SafeImage
              src={profile?.photoURL || user.photoURL || undefined}
              alt={profile?.displayName || 'Profile avatar'}
              fallbackTitle={(profile?.displayName || user.displayName || 'R').slice(0, 1)}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs text-[#a78bfa] capitalize mb-0.5">{role} account</p>
            <h1 className="font-display text-4xl font-bold text-white tracking-tight">
              {profile?.displayName || user.displayName || 'Reader'}
            </h1>
            <p className="text-xs text-zinc-400">
              {privateInfo?.email || user.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isStaff && (
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              Open Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141524] hover:bg-[#1e1f33] border border-[#2a2b42] text-zinc-200 text-xs font-medium cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Bookmarks', value: byKind('bookmark').length },
          { label: 'Reading List', value: byKind('reading_list').length },
          { label: 'Favourite Characters', value: byKind('favourite').length },
          { label: 'Completed Summaries', value: byKind('completed').length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-5 rounded-xl bg-[#0e0f18] border border-[#1f2033]"
          >
            <p className="text-xs text-zinc-400 mb-1">{stat.label}</p>
            <p className="font-display text-4xl font-bold text-white tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#101018] border border-[#1f2033] rounded-lg mb-8 w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id ? 'bg-[#e11d48] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {t.icon}
            {t.label}
            {typeof t.count === 'number' && (
              <span className="opacity-75 tabular-nums">({t.count})</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'settings' ? (
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="max-w-xl space-y-5 bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6"
        >
          <h2 className="font-display text-2xl font-bold text-white">Account Settings</h2>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              required
              className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7c3aed]"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={400}
              rows={3}
              className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7c3aed]"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Favourite Universe</label>
            <input
              type="text"
              value={favoriteUniverse}
              onChange={(e) => setFavoriteUniverse(e.target.value)}
              maxLength={60}
              className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7c3aed]"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={spoilerFilter}
              onChange={(e) => setSpoilerFilter(e.target.checked)}
              className="accent-[#e11d48]"
            />
            Prefer Quick Summaries before revealing detailed endings
          </label>
          <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={digestEnabled}
              onChange={(e) => setDigestEnabled(e.target.checked)}
              className="accent-[#e11d48]"
            />
            Enable weekly story digest preference
          </label>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      ) : tab === 'likes' ? (
        likedChapters.length === 0 ? (
          <p className="text-sm text-zinc-500 py-10">No liked summaries yet.</p>
        ) : (
          <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
            {likedChapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => navigate({ page: 'reader', chapterId: ch.id })}
                className="w-full text-left py-4 hover:bg-[#101018] px-2 cursor-pointer"
              >
                <p className="text-sm font-semibold text-white">{ch.title}</p>
                <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{ch.quickSummary}</p>
              </button>
            ))}
          </div>
        )
      ) : byKind(tab).length === 0 ? (
        <div className="py-16 text-center bg-[#0e0f18] border border-[#1d1e30] rounded-xl">
          <p className="text-sm text-zinc-400 mb-4">Nothing saved in this list yet.</p>
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="px-4 py-2 rounded-lg bg-[#1c1d2e] text-white text-xs font-medium cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
          {byKind(tab).map((b) => (
            <div
              key={b.id}
              className="py-4 flex items-center justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => openSavedItem(b)}
                className="text-left flex items-center gap-3 min-w-0 flex-1 group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#131424] shrink-0">
                  <SafeImage
                    src={b.targetImage}
                    alt={b.targetTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white group-hover:text-[#f43f5e] truncate">
                    {b.targetTitle}
                  </p>
                  <p className="text-xs text-zinc-500 capitalize">
                    {b.targetType}
                    {typeof b.progressPercent === 'number' ? ` · ${b.progressPercent}%` : ''}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  void toggleBookmark(b.targetType, b.targetId, b.targetTitle, b.listKind)
                }
                className="p-2 text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                aria-label="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
