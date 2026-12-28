import React from 'react';
import { X } from 'lucide-react';
import { BRANDING } from '../config/branding.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signInWithGoogle, authError } = useAuth();
  const { settings } = useData();

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md bg-[#0f101b] border border-[#25263d] rounded-2xl p-8">
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-[#1c1d2e] transition-colors cursor-pointer"
          aria-label="Close sign in dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <img
          src={settings.logoUrl || BRANDING.logoUrl}
          alt={BRANDING.logoAlt}
          referrerPolicy="no-referrer"
          className="h-9 w-auto object-contain mb-6"
        />

        <h2
          id="auth-modal-title"
          className="font-display text-3xl font-bold tracking-tight text-white mb-2"
        >
          Sign in to your archive
        </h2>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          Public summaries, characters, and story arcs remain open to browse without an account. Sign in to save bookmarks, track completed chapters, like summaries, and join discussions.
        </p>

        {authError && (
          <div className="mb-4 p-3 rounded-lg bg-[#e11d48]/15 border border-[#e11d48]/40 text-xs text-rose-200">
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="w-full py-3 px-5 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Continue with Google
        </button>

        <p className="mt-5 text-xs text-zinc-500 text-center">
          Owner and assigned Editors automatically unlock the ComicX-Manga Admin Dashboard after signing in.
        </p>
      </div>
    </div>
  );
}
