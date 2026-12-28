import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext.tsx';
import { ContentCard } from '../components/MediaCard.tsx';
import {
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_SINGULAR,
  type AppRoute,
  type ContentType,
} from '../types/domain.ts';

interface CatalogPageProps {
  initialCategory?: ContentType | 'all';
  navigate: (next: AppRoute) => void;
}

export function CatalogPage({ initialCategory = 'all', navigate }: CatalogPageProps) {
  const { content } = useData();
  const [category, setCategory] = useState<ContentType | 'all'>(initialCategory);
  const [universeFilter, setUniverseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'year' | 'title'>('featured');

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const universes = useMemo(() => {
    const set = new Set<string>();
    content.forEach((c) => set.add(c.universe));
    return ['all', ...Array.from(set).sort()];
  }, [content]);

  const filtered = useMemo(() => {
    return content
      .filter((item) => (category === 'all' ? true : item.contentType === category))
      .filter((item) => (universeFilter === 'all' ? true : item.universe === universeFilter))
      .filter((item) => (statusFilter === 'all' ? true : item.seriesStatus === statusFilter))
      .sort((a, b) => {
        if (sortBy === 'year') return (b.releaseYear || 0) - (a.releaseYear || 0);
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return (a.featuredRank ?? 99) - (b.featuredRank ?? 99);
      });
  }, [content, category, universeFilter, statusFilter, sortBy]);

  const tabs: { value: ContentType | 'all'; label: string }[] = [
    { value: 'all', label: 'All Formats' },
    { value: 'comic', label: CONTENT_TYPE_LABELS.comic },
    { value: 'manga', label: CONTENT_TYPE_LABELS.manga },
    { value: 'manhwa', label: CONTENT_TYPE_LABELS.manhwa },
    { value: 'anime', label: CONTENT_TYPE_LABELS.anime },
    { value: 'movie', label: CONTENT_TYPE_LABELS.movie },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12">
      <header className="mb-10">
        <p className="text-xs text-[#e11d48] mb-1">Universal Entertainment Catalog</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-3">
          {category === 'all' ? 'Explore Every Universe' : CONTENT_TYPE_LABELS[category]}
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          Filter across comics, manga, manhwa, anime, and movie guides. Every entry connects directly to its summaries, key characters, and story arcs.
        </p>
      </header>

      {/* Interactive Format Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#1d1e30]">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#101018] border border-[#1f2033] rounded-lg w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setCategory(tab.value)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === tab.value
                  ? 'bg-[#e11d48] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={universeFilter}
            onChange={(e) => setUniverseFilter(e.target.value)}
            aria-label="Filter by universe"
            className="bg-[#101018] border border-[#24253a] rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7c3aed]"
          >
            {universes.map((u) => (
              <option key={u} value={u}>
                {u === 'all' ? 'All Universes' : u}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="bg-[#101018] border border-[#24253a] rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7c3aed]"
          >
            <option value="all">Any Status</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="upcoming">Upcoming</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'year' | 'title')}
            aria-label="Sort catalog"
            className="bg-[#101018] border border-[#24253a] rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7c3aed]"
          >
            <option value="featured">Featured Order</option>
            <option value="year">Newest First</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center bg-[#0e0f18] border border-[#1e1f30] rounded-xl">
          <p className="text-base text-zinc-300 font-medium mb-2">
            No matching stories found
          </p>
          <p className="text-sm text-zinc-500 mb-5">
            Try clearing your universe or status filters to view the full catalog.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setUniverseFilter('all');
              setStatusFilter('all');
            }}
            className="px-4 py-2 bg-[#1c1d2e] hover:bg-[#272940] text-white text-xs font-medium rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((item) => (
            <ContentCard
              key={item.id}
              title={item.title}
              subtitle={item.shortDescription}
              meta={[
                CONTENT_TYPE_SINGULAR[item.contentType],
                item.universe,
                item.releaseYear ? String(item.releaseYear) : '',
              ].filter(Boolean)}
              image={item.coverImage}
              isSample={item.isSample}
              onClick={() => navigate({ page: 'content', id: item.id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
