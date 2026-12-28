import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import type { AppRoute } from '../types/domain.ts';

interface CharactersPageProps {
  navigate: (next: AppRoute) => void;
}

export function CharactersPage({ navigate }: CharactersPageProps) {
  const { characters } = useData();
  const [query, setQuery] = useState('');
  const [universe, setUniverse] = useState('all');

  const universes = useMemo(() => {
    const set = new Set<string>();
    characters.forEach((c) => set.add(c.universe));
    return ['all', ...Array.from(set).sort()];
  }, [characters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((ch) => {
      if (universe !== 'all' && ch.universe !== universe) return false;
      if (!q) return true;
      return (
        ch.name.toLowerCase().includes(q) ||
        ch.universe.toLowerCase().includes(q) ||
        (ch.aliases || []).some((a) => a.toLowerCase().includes(q)) ||
        ch.originStory.toLowerCase().includes(q)
      );
    });
  }, [characters, query, universe]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12">
      <header className="mb-10">
        <p className="text-xs text-[#e11d48] mb-1">Universal Character Encyclopedia</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-3">
          Characters & Origins
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          Discover who a hero or villain is, how they gained power, their weaknesses, defining rivalries, and every connected series or movie timeline.
        </p>
      </header>

      <div className="flex flex-col sm:flex-row gap-3 pb-6 mb-8 border-b border-[#1d1e30]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter characters by name, alias, or universe..."
            className="w-full bg-[#101018] border border-[#24253a] focus:border-[#7c3aed] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
        </div>

        <select
          value={universe}
          onChange={(e) => setUniverse(e.target.value)}
          aria-label="Filter by universe"
          className="bg-[#101018] border border-[#24253a] rounded-lg px-3.5 py-2.5 text-sm text-zinc-200 outline-none focus:border-[#7c3aed]"
        >
          {universes.map((u) => (
            <option key={u} value={u}>
              {u === 'all' ? 'All Universes' : u}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-[#0e0f18] border border-[#1d1e30] rounded-xl">
          <p className="text-sm text-zinc-400">No characters matched your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => navigate({ page: 'character', id: ch.id })}
              className="group text-left bg-[#0e0f18] hover:bg-[#141524] border border-[#202136] rounded-xl overflow-hidden transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#131424]">
                <SafeImage
                  src={ch.portraitImage}
                  alt={ch.name}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="text-xs text-zinc-400 mb-1 truncate">
                  {ch.universe}
                  {ch.roleLabel ? ` · ${ch.roleLabel}` : ''}
                </div>
                <h2 className="font-display text-2xl font-bold text-white group-hover:text-[#f43f5e] transition-colors mb-1.5">
                  {ch.name}
                </h2>
                {ch.aliases && ch.aliases.length > 0 && (
                  <p className="text-xs text-[#a78bfa] truncate mb-2">
                    {ch.aliases.slice(0, 2).join(', ')}
                  </p>
                )}
                <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                  {ch.originStory}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
