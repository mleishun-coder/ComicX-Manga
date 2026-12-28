import React, { useState } from 'react';
import { Menu, Shield, User, X } from 'lucide-react';
import { BRANDING } from '../config/branding.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import type { AppRoute, ContentType } from '../types/domain.ts';

interface NavbarProps {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
}

export function Navbar({ route, navigate }: NavbarProps) {
  const { user, isStaff, openAuthModal } = useAuth();
  const { settings } = useData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const logoSrc = settings.logoUrl || BRANDING.logoUrl;

  const primaryLinks: { label: string; active: boolean; onClick: () => void }[] = [
    {
      label: 'Home',
      active: route.page === 'home',
      onClick: () => navigate({ page: 'home' }),
    },
    {
      label: 'Catalog',
      active: route.page === 'catalog' || route.page === 'content' || route.page === 'reader',
      onClick: () => navigate({ page: 'catalog', category: 'all' }),
    },
    {
      label: 'Characters',
      active: route.page === 'characters' || route.page === 'character',
      onClick: () => navigate({ page: 'characters' }),
    },
    {
      label: 'Story Arcs',
      active: route.page === 'storyArcs' || route.page === 'storyArc',
      onClick: () => navigate({ page: 'storyArcs' }),
    },
    {
      label: 'Search',
      active: route.page === 'search',
      onClick: () => navigate({ page: 'search' }),
    },
  ];

  const categories: { label: string; value: ContentType }[] = [
    { label: 'Comics', value: 'comic' },
    { label: 'Manga', value: 'manga' },
    { label: 'Manhwa', value: 'manhwa' },
    { label: 'Anime', value: 'anime' },
    { label: 'Movies', value: 'movie' },
  ];

  const handleNav = (next: AppRoute) => {
    setMobileOpen(false);
    navigate(next);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0a0b1e]/92 backdrop-blur-md border-b border-[#1d1f35]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Exact Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#e11d48] rounded"
          aria-label={BRANDING.siteName}
        >
          <img
            src={logoSrc}
            alt={BRANDING.logoAlt}
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain select-none"
          />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300">
          {primaryLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={link.onClick}
              className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-white ${
                link.active ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {link.label}
              {link.active && (
                <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#e11d48]" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() =>
                handleNav(isStaff ? { page: 'admin' } : { page: 'dashboard' })
              }
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1a1a2b] hover:bg-[#24243a] border border-[#2d2d46] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isStaff ? <Shield className="w-3.5 h-3.5 text-[#a78bfa]" /> : <User className="w-3.5 h-3.5 text-[#e11d48]" />}
              {isStaff ? 'Admin & Profile' : 'My Library'}
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#e11d48] hover:bg-[#f43f5e] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-zinc-200 hover:bg-[#1a1a2b] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0b0c18] border-t border-[#1d1f35] px-5 py-5 space-y-5">
          <div className="flex flex-col gap-1">
            {primaryLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  link.onClick();
                }}
                className={`text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  link.active
                    ? 'bg-[#19192a] text-white'
                    : 'text-zinc-300 hover:bg-[#141422] hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="border-t border-[#1d1f35] pt-4">
            <p className="px-3 text-xs text-zinc-500 mb-2">Browse by Format</p>
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleNav({ page: 'catalog', category: cat.value })}
                  className="text-left py-2 px-3 rounded-lg text-sm text-zinc-300 hover:bg-[#141422] hover:text-white cursor-pointer"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#1d1f35] pt-4 flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'dashboard' })}
                  className="w-full py-2.5 px-4 bg-[#19192a] text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  My Library
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => handleNav({ page: 'admin' })}
                    className="w-full py-2.5 px-4 bg-[#7c3aed] text-white text-sm font-medium rounded-lg cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal();
                }}
                className="w-full py-2.5 px-4 bg-[#e11d48] text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
