import React from 'react';
import { BRANDING } from '../config/branding.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import type { AppRoute } from '../types/domain.ts';

interface FooterProps {
  navigate: (next: AppRoute) => void;
}

export function Footer({ navigate }: FooterProps) {
  const { settings } = useData();
  const { user, isStaff, openAuthModal } = useAuth();

  return (
    <footer className="mt-24 border-t border-[#1c1d2e] bg-[#0a0b16]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <img
              src={settings.logoUrl || BRANDING.logoUrl}
              alt={BRANDING.logoAlt}
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain mb-4"
            />
            <p className="text-sm text-zinc-300 font-medium mb-2">
              {settings.tagline || BRANDING.tagline}
            </p>
            <p className="text-xs text-zinc-500 max-w-md leading-relaxed">
              An entertainment knowledge platform built to help readers understand comics, manga, manhwa, anime, movies, and complex character histories through original-wording summaries.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-200 mb-3">Formats</h3>
            {(['comic', 'manga', 'manhwa', 'anime', 'movie'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => navigate({ page: 'catalog', category: cat })}
                className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                {cat === 'comic'
                  ? 'Comics'
                  : cat === 'manga'
                    ? 'Manga'
                    : cat === 'manhwa'
                      ? 'Manhwa'
                      : cat === 'anime'
                        ? 'Anime'
                        : 'Movies'}
              </button>
            ))}
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-200 mb-3">Explore</h3>
            <button
              type="button"
              onClick={() => navigate({ page: 'characters' })}
              className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'storyArcs' })}
              className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Story Arcs
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'search' })}
              className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Search Archive
            </button>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-200 mb-3">Account</h3>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'dashboard' })}
                  className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Personal Dashboard
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="block text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#181928] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <span>© 2026 {settings.siteName || BRANDING.siteName}. All summaries written in original wording.</span>
          <span>Demonstration archive clearly marked as Sample Archive.</span>
        </div>
      </div>
    </footer>
  );
}
