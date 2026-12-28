import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Clock,
  GitBranch,
  ListPlus,
} from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import { CommentsSection } from '../components/CommentsSection.tsx';
import { CONTENT_TYPE_SINGULAR, type AppRoute } from '../types/domain.ts';

interface ContentDetailPageProps {
  id: string;
  navigate: (next: AppRoute) => void;
}

export function ContentDetailPage({ id, navigate }: ContentDetailPageProps) {
  const {
    content,
    chapters,
    characters,
    storyArcs,
    toggleBookmark,
    hasBookmark,
  } = useData();

  const item = content.find((c) => c.id === id);

  if (!item) {
    return (
      <div className="max-w-[1100px] mx-auto px-5 md:px-10 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white mb-3">
          Story not found
        </h1>
        <p className="text-sm text-zinc-400 mb-6">
          This title may have been removed or is not yet published.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'catalog', category: 'all' })}
          className="px-5 py-2.5 bg-[#e11d48] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const itemChapters = chapters
    .filter((ch) => ch.contentId === item.id)
    .sort((a, b) => a.number - b.number);
  const relatedChars = characters.filter((c) =>
    (item.relatedCharacterIds || []).includes(c.id)
  );
  const relatedArcs = storyArcs.filter((a) =>
    (item.relatedStoryIds || []).includes(a.id)
  );

  const isBookmarked = hasBookmark('content', item.id, 'bookmark');
  const isInReadingList = hasBookmark('content', item.id, 'reading_list');

  return (
    <div>
      {/* Banner Header */}
      <section className="relative w-full min-h-[380px] flex items-end border-b border-[#1d1e30] overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={item.bannerImage || item.coverImage}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-[#07070c]/80 to-[#07070c]/40" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-5 md:px-10 py-10">
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: item.contentType })}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {CONTENT_TYPE_SINGULAR[item.contentType]} Catalog
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="hidden md:block md:col-span-3">
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#2a2b42] bg-[#12121d]">
                <SafeImage
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-9 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                <span className="text-[#e11d48] font-medium">
                  {CONTENT_TYPE_SINGULAR[item.contentType]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.universe}</span>
                {item.releaseYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.releaseYear}</span>
                  </>
                )}
                {item.seriesStatus && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{item.seriesStatus}</span>
                  </>
                )}
                {item.isSample && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-400">Sample Archive</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[0.98] tracking-tight">
                {item.title}
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                {item.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {itemChapters[0] && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'reader', chapterId: itemChapters[0].id })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-4 h-4" />
                    Read First Summary
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    void toggleBookmark('content', item.id, item.title, 'bookmark', item.coverImage)
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isBookmarked
                      ? 'bg-[#7c3aed]/25 border-[#7c3aed] text-white'
                      : 'bg-[#121320] hover:bg-[#1c1d30] border-[#2a2b42] text-zinc-200'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void toggleBookmark(
                      'content',
                      item.id,
                      item.title,
                      'reading_list',
                      item.coverImage
                    )
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isInReadingList
                      ? 'bg-[#e11d48]/20 border-[#e11d48] text-white'
                      : 'bg-[#121320] hover:bg-[#1c1d30] border-[#2a2b42] text-zinc-200'
                  }`}
                >
                  <ListPlus className="w-4 h-4" />
                  {isInReadingList ? 'In Reading List' : 'Reading List'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-12">
          <section>
            <h2 className="font-display text-2xl font-bold text-white mb-3">
              Overview
            </h2>
            <p className="text-[15px] text-zinc-300 leading-relaxed whitespace-pre-line">
              {item.detailedDescription || item.shortDescription}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-[#1e1f30] text-xs">
              <div>
                <p className="text-zinc-500 mb-1">Creator / Source</p>
                <p className="text-zinc-200 font-medium">{item.creator || 'Editorial Archive'}</p>
              </div>
              <div>
                <p className="text-zinc-500 mb-1">Genre</p>
                <p className="text-zinc-200 font-medium">{item.genre || 'Action'}</p>
              </div>
              <div>
                <p className="text-zinc-500 mb-1">Release Info</p>
                <p className="text-zinc-200 font-medium">{item.releaseInfo || item.releaseYear || 'Archive'}</p>
              </div>
            </div>
          </section>

          {/* Chapters / Issues List */}
          <section>
            <h2 className="font-display text-2xl font-bold text-white mb-4">
              Chapters & Issue Summaries
              <span className="ml-2 text-sm font-sans font-normal text-zinc-500 tabular-nums">
                ({itemChapters.length})
              </span>
            </h2>
            {itemChapters.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 border-t border-b border-[#1e1f30]">
                No summaries published for this entry yet. Staff can add or draft one from the Admin Dashboard.
              </p>
            ) : (
              <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {itemChapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigate({ page: 'reader', chapterId: ch.id })}
                    className="w-full text-left py-5 px-2 hover:bg-[#101018] transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span className="tabular-nums text-[#a78bfa] font-medium">
                          {ch.volume ? `${ch.volume} · ` : ''}#{ch.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {ch.readingTimeMinutes || 3} min read
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400 group-hover:text-[#f43f5e]">
                        Open reader
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white group-hover:text-[#f43f5e] transition-colors mb-1">
                      {ch.title}
                    </h3>
                    <p className="text-sm text-zinc-400 line-clamp-2">{ch.quickSummary}</p>
                  </button>
                ))}
              </div>
            )}
          </section>

          <CommentsSection targetType="content" targetId={item.id} />
        </div>

        {/* Sidebar: Characters & Arcs */}
        <aside className="lg:col-span-4 space-y-10">
          <section>
            <h3 className="font-display text-xl font-bold text-white mb-4">
              Main Characters
            </h3>
            {relatedChars.length === 0 ? (
              <p className="text-xs text-zinc-500">No linked characters yet.</p>
            ) : (
              <div className="space-y-3">
                {relatedChars.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigate({ page: 'character', id: ch.id })}
                    className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#181828]">
                      <SafeImage
                        src={ch.portraitImage}
                        alt={ch.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{ch.name}</p>
                      <p className="text-xs text-zinc-400 truncate">
                        {ch.roleLabel || ch.universe}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="font-display text-xl font-bold text-white mb-4">
              Connected Story Arcs
            </h3>
            {relatedArcs.length === 0 ? (
              <p className="text-xs text-zinc-500">No linked story arcs yet.</p>
            ) : (
              <div className="space-y-3">
                {relatedArcs.map((arc) => (
                  <button
                    key={arc.id}
                    type="button"
                    onClick={() => navigate({ page: 'storyArc', id: arc.id })}
                    className="w-full text-left p-4 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-[#a78bfa] mb-1">
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>{arc.universe}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">{arc.title}</p>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{arc.description}</p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {item.tags && item.tags.length > 0 && (
            <section>
              <h3 className="font-display text-xl font-bold text-white mb-2">Topics</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {item.tags.join(' · ')}
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
