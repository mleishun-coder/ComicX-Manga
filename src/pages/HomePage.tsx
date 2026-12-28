import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock, GitBranch, Search } from 'lucide-react';
import { ASSETS } from '../config/branding.ts';
import { useData } from '../context/DataContext.tsx';
import { ContentCard, SafeImage } from '../components/MediaCard.tsx';
import { CONTENT_TYPE_SINGULAR, type AppRoute, type ContentType } from '../types/domain.ts';

interface HomePageProps {
  navigate: (next: AppRoute) => void;
}

export function HomePage({ navigate }: HomePageProps) {
  const { content, chapters, characters, storyArcs, settings } = useData();

  const heroContent =
    content.find((c) => c.id === settings.heroContentId) || content[0];
  const heroChar =
    characters.find((c) => c.id === settings.heroCharacterId) || characters[0];

  const trending = [...content]
    .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99))
    .slice(0, 4);

  const popularComics = content.filter((c) => c.contentType === 'comic');
  const popularManga = content.filter((c) => c.contentType === 'manga');
  const trendingManhwa = content.filter((c) => c.contentType === 'manhwa');
  const popularAnime = content.filter((c) => c.contentType === 'anime');
  const movieSpotlights = content.filter((c) => c.contentType === 'movie');

  const latestChapters = chapters.slice(0, 4);
  const featuredCharacters = characters.slice(0, 4);
  const featuredArcs = storyArcs.slice(0, 3);
  const recentlyAdded = [...content].slice(-4).reverse();

  const formatFilters: { label: string; value: ContentType; desc: string }[] = [
    { label: 'Comics', value: 'comic', desc: 'Marvel, DC & indie sagas' },
    { label: 'Manga', value: 'manga', desc: 'Volumes, arcs & endings' },
    { label: 'Manhwa', value: 'manhwa', desc: 'Korean webtoons & lore' },
    { label: 'Anime', value: 'anime', desc: 'Seasons & episode guides' },
    { label: 'Movies', value: 'movie', desc: 'Timelines & pre-watch primers' },
  ];

  return (
    <div className="min-h-screen">
      {/* Cinematic Hero Banner */}
      <section className="relative w-full min-h-[540px] lg:min-h-[610px] flex items-end overflow-hidden border-b border-[#1c1d2e]">
        <div className="absolute inset-0">
          <SafeImage
            src={heroContent?.bannerImage || ASSETS.heroDoomBanner}
            alt={heroContent?.title || 'Featured story'}
            className="w-full h-full object-cover object-[72%_25%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070c] via-[#07070c]/82 to-[#07070c]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-[#07070c]/30" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-[1440px] mx-auto w-full px-5 md:px-10 py-14 lg:py-20"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#e11d48] mb-3">
              Featured Briefing · {heroContent?.universe || 'Marvel Universe'}
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[0.95] tracking-tight text-white mb-5">
              {heroContent?.title || 'Doomsday: The Sovereign Primer'}
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl mb-8">
              {heroContent?.shortDescription ||
                'Understand comics, manga, manhwa, anime, and movie characters in minutes—without reading every back issue.'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {heroContent && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'content', id: heroContent.id })}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Story
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {heroChar && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'character', id: heroChar.id })}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#161626]/90 hover:bg-[#222238] border border-[#2f304c] text-zinc-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  View {heroChar.name}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate({ page: 'search' })}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                Search Archive
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Format Explorer Strip */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 pt-10 pb-6 border-b border-[#181928]">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {formatFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => navigate({ page: 'catalog', category: item.value })}
              className="group text-left p-4 rounded-xl bg-[#0e0f18] hover:bg-[#141524] border border-[#1f2033] hover:border-[#343554] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-display text-xl font-bold text-white group-hover:text-[#f43f5e] transition-colors">
                  {item.label}
                </span>
                <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-200 transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="text-xs text-zinc-400">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-20 py-14">
        {/* 1. Trending Now */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Most explored this week</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Trending Now
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'all' })}
              className="text-sm text-zinc-400 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Browse all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((item) => (
              <ContentCard
                key={item.id}
                title={item.title}
                subtitle={item.shortDescription}
                meta={[CONTENT_TYPE_SINGULAR[item.contentType], item.universe]}
                image={item.coverImage}
                isSample={item.isSample}
                onClick={() => navigate({ page: 'content', id: item.id })}
              />
            ))}
          </div>
        </section>

        {/* 2. Latest Chapter Summaries */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs text-[#e11d48] mb-1">Quick & detailed breakdowns</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Latest Chapter Summaries
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Skip hours of catch-up reading. Every issue, chapter, and episode includes a tight quick summary alongside structured scene-by-scene developments, twists, and universe links.
            </p>
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#232334]">
              <SafeImage
                src={ASSETS.comicCollageRef}
                alt="Classic comic panels editorial showcase"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/90 via-[#07070c]/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-xs text-zinc-300">Visual Archive Reference</p>
                <p className="font-display text-xl font-bold text-white">
                  Decades of comic lore distilled cleanly
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
            {latestChapters.map((ch) => {
              const parent = content.find((c) => c.id === ch.contentId);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => navigate({ page: 'reader', chapterId: ch.id })}
                  className="w-full text-left py-5 px-2 hover:bg-[#101018]/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1.5">
                      <span className="text-[#a78bfa] font-medium">
                        {parent?.title || 'Series'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {ch.volume ? `${ch.volume} ` : ''}#{ch.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {ch.readingTimeMinutes || 3} min read
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white group-hover:text-[#f43f5e] transition-colors mb-1">
                      {ch.title}
                    </h3>
                    <p className="text-sm text-zinc-400 line-clamp-2 max-w-2xl">
                      {ch.quickSummary}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 group-hover:text-white shrink-0 whitespace-nowrap">
                    <BookOpen className="w-4 h-4 text-[#e11d48]" />
                    Read summary
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Popular Comics */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Marvel, DC & crossover archives</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Popular Comics
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'comic' })}
              className="text-sm text-zinc-400 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              All comics
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularComics.map((item) => (
              <ContentCard
                key={item.id}
                title={item.title}
                subtitle={item.shortDescription}
                meta={[item.universe, String(item.releaseYear || '')].filter(Boolean)}
                image={item.coverImage}
                aspect="landscape"
                isSample={item.isSample}
                onClick={() => navigate({ page: 'content', id: item.id })}
              />
            ))}
          </div>
        </section>

        {/* 4. Manga, Manhwa, Anime & Movie Spotlights */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Global storytelling across formats</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Manga, Manhwa, Anime & Cinema
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...popularManga, ...trendingManhwa, ...popularAnime, ...movieSpotlights]
              .slice(0, 4)
              .map((item) => (
                <ContentCard
                  key={item.id}
                  title={item.title}
                  subtitle={item.shortDescription}
                  meta={[CONTENT_TYPE_SINGULAR[item.contentType], item.universe]}
                  image={item.coverImage}
                  isSample={item.isSample}
                  onClick={() => navigate({ page: 'content', id: item.id })}
                />
              ))}
          </div>
        </section>

        {/* 5. Explore Popular Characters */}
        <section className="pt-4">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Origins, powers & rivalries</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Explore Popular Characters
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'characters' })}
              className="text-sm text-zinc-400 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Full encyclopedia
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCharacters.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => navigate({ page: 'character', id: char.id })}
                className="group text-left bg-[#0e0f18] hover:bg-[#141524] border border-[#202136] rounded-xl overflow-hidden transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#12121f]">
                  <SafeImage
                    src={char.portraitImage}
                    alt={char.name}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="text-xs text-zinc-400 mb-1 truncate">
                    {char.universe}
                    {char.roleLabel ? ` · ${char.roleLabel}` : ''}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#f43f5e] transition-colors">
                    {char.name}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 mt-1.5 leading-relaxed">
                    {char.originStory}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6. Important Story Arcs & Timelines */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Chronological & recommended paths</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Important Story Arcs
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'storyArcs' })}
              className="text-sm text-zinc-400 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              View timelines
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredArcs.map((arc) => (
              <button
                key={arc.id}
                type="button"
                onClick={() => navigate({ page: 'storyArc', id: arc.id })}
                className="group text-left bg-[#0e0f18] border border-[#202136] hover:border-[#7c3aed]/60 rounded-xl overflow-hidden transition-colors cursor-pointer"
              >
                <div className="aspect-[16/9] overflow-hidden relative">
                  <SafeImage
                    src={arc.coverImage}
                    alt={arc.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f18] via-[#0e0f18]/30 to-transparent" />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#a78bfa] mb-1.5">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>{arc.universe}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {arc.timelineItems?.length || 1} steps
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white group-hover:text-white mb-2">
                    {arc.title}
                  </h3>
                  <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                    {arc.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 7. Recently Added & Recommended */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Curated recommendations</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Recently Added & Recommended
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyAdded.map((item) => (
              <ContentCard
                key={item.id}
                title={item.title}
                meta={[CONTENT_TYPE_SINGULAR[item.contentType], String(item.releaseYear || '')].filter(Boolean)}
                image={item.coverImage}
                isSample={item.isSample}
                onClick={() => navigate({ page: 'content', id: item.id })}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
