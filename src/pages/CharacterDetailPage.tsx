import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Heart, Lock } from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import { CommentsSection } from '../components/CommentsSection.tsx';
import { DOCTOR_DOOM_PART_01_META } from '../data/doctorDoomPart01.ts';
import { CONTENT_TYPE_SINGULAR, type AppRoute } from '../types/domain.ts';

interface CharacterDetailPageProps {
  id: string;
  navigate: (next: AppRoute) => void;
}

export function CharacterDetailPage({ id, navigate }: CharacterDetailPageProps) {
  const { characters, content, chapters, toggleBookmark, hasBookmark } = useData();
  const char = characters.find((c) => c.id === id);

  if (!char) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white mb-3">
          Character not found
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'characters' })}
          className="px-5 py-2.5 bg-[#e11d48] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Back to Characters
        </button>
      </div>
    );
  }

  const relatedWorks = content.filter((item) =>
    (char.relatedContentIds || []).includes(item.id)
  );
  const part01Chapters = chapters
    .filter((ch) => ch.characterId === char.id && ch.partNumber === 1)
    .sort((a, b) => a.number - b.number);
  const isFav = hasBookmark('character', char.id, 'favourite');

  return (
    <div>
      {/* Hero Banner */}
      {char.id === 'doctor-doom' ? (
        <section className="relative w-full border-b border-[#1d1e30] overflow-hidden bg-[#07070c]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgba(16,185,129,0.14),transparent_58%),radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.12),transparent_55%)]" />
          <div className="relative z-10 max-w-[1280px] mx-auto w-full px-5 md:px-10 py-10 md:py-12">
            <button
              type="button"
              onClick={() => navigate({ page: 'characters' })}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Characters
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
              <div className="md:col-span-7 space-y-5">
                <div>
                  <p className="text-xs text-[#e11d48] font-medium mb-2">
                    {char.universe}
                    {char.roleLabel ? ` · ${char.roleLabel}` : ''}
                    {char.isSample ? ' · Sample Archive' : ''}
                  </p>
                  <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[0.95] tracking-tight mb-3">
                    {char.name}
                  </h1>
                  {char.aliases && char.aliases.length > 0 && (
                    <p className="text-sm text-zinc-300">
                      Also known as {char.aliases.join(' · ')}
                    </p>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] text-zinc-300/90 leading-relaxed max-w-[54ch]">
                  Monarch of Latveria, master scientist, and formidable sorcerer standing at the center of Marvel’s greatest multiversal conflicts.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    void toggleBookmark(
                      'character',
                      char.id,
                      char.name,
                      'favourite',
                      char.portraitImage
                    )
                  }
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit ${
                    isFav
                      ? 'bg-[#e11d48] border-[#e11d48] text-white'
                      : 'bg-[#121320] hover:bg-[#1c1d30] border-[#2a2b42] text-zinc-100'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  {isFav ? 'Favourited' : 'Favourite Character'}
                </button>
              </div>

              <div className="md:col-span-5 flex justify-center md:justify-end">
                <figure className="w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[320px] aspect-[896/1536] rounded-2xl overflow-hidden border border-[#24263b] bg-[#0a0b12] shadow-2xl shadow-black/60">
                  <SafeImage
                    src={char.bannerImage || char.portraitImage}
                    alt="Doctor Doom full-body artwork wearing emerald hooded cloak, riveted iron mask, and glowing gauntlets"
                    loading="eager"
                    width={896}
                    height={1536}
                    className="w-full h-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative w-full min-h-[380px] flex items-end border-b border-[#1d1e30] overflow-hidden">
          <div className="absolute inset-0">
            <SafeImage
              src={char.bannerImage || char.portraitImage}
              alt={char.name}
              loading="eager"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-[#07070c]/82 to-[#07070c]/40" />
          </div>

          <div className="relative z-10 max-w-[1280px] mx-auto w-full px-5 md:px-10 py-10">
            <button
              type="button"
              onClick={() => navigate({ page: 'characters' })}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Characters
            </button>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="text-xs text-[#e11d48] font-medium mb-2">
                  {char.universe}
                  {char.roleLabel ? ` · ${char.roleLabel}` : ''}
                  {char.isSample ? ' · Sample Archive' : ''}
                </p>
                <h1 className="font-display text-5xl sm:text-6xl font-bold text-white leading-[0.95] tracking-tight mb-3">
                  {char.name}
                </h1>
                {char.aliases && char.aliases.length > 0 && (
                  <p className="text-sm text-zinc-300">
                    Also known as {char.aliases.join(' · ')}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  void toggleBookmark(
                    'character',
                    char.id,
                    char.name,
                    'favourite',
                    char.portraitImage
                  )
                }
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit ${
                  isFav
                    ? 'bg-[#e11d48] border-[#e11d48] text-white'
                    : 'bg-[#121320] hover:bg-[#1c1d30] border-[#2a2b42] text-zinc-100'
                }`}
              >
                <Heart className="w-4 h-4" />
                {isFav ? 'Favourited' : 'Favourite Character'}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          <section>
            <h2 className="font-display text-2xl font-bold text-white mb-3">
              Origin Story
            </h2>
            <p className="text-[15px] text-zinc-300 leading-[1.75] max-w-[68ch] whitespace-pre-line">
              {char.originStory}
            </p>
          </section>

          {char.biography && (
            <section className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-white mb-3">
                  Biography & Story Role
                </h2>
                <p className="text-[15px] text-zinc-300 leading-[1.75] max-w-[68ch] whitespace-pre-line">
                  {char.biography}
                </p>
              </div>

              {char.biographySections && char.biographySections.length > 0 && (
                <div className="space-y-10 pt-4">
                  {char.biographySections.map((sec) => {
                    const isPortraitComic = sec.objectFit === 'contain';
                    return (
                      <article
                        key={sec.id}
                        id={sec.id}
                        className="p-5 sm:p-6 rounded-xl bg-[#0e0f18] border border-[#1f2033] scroll-mt-24"
                      >
                        {isPortraitComic ? (
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                            <div className="md:col-span-7 space-y-3">
                              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                                {sec.heading}
                              </h3>
                              <p className="text-[15px] text-zinc-300 leading-[1.75] whitespace-pre-line">
                                {sec.body}
                              </p>
                            </div>
                            {sec.image && (
                              <figure className={`md:col-span-5 w-full ${sec.maxWidthClass || 'max-w-sm'} mx-auto md:mx-0 md:ml-auto`}>
                                <div className={`w-full overflow-hidden rounded-lg border border-[#26283f] bg-[#07070c] ${sec.aspectClass || 'aspect-[2/3]'}`}>
                                  <SafeImage
                                    src={sec.image}
                                    alt={sec.imageAlt || sec.heading}
                                    loading="lazy"
                                    width={sec.width}
                                    height={sec.height}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                {sec.caption && (
                                  <figcaption className="mt-2 text-xs text-zinc-400 leading-relaxed">
                                    {sec.caption}
                                  </figcaption>
                                )}
                              </figure>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                              {sec.heading}
                            </h3>
                            <p className="text-[15px] text-zinc-300 leading-[1.75] max-w-[68ch] whitespace-pre-line">
                              {sec.body}
                            </p>
                            {sec.image && (
                              <figure className={`w-full ${sec.maxWidthClass || 'max-w-[600px]'}`}>
                                <div className={`w-full overflow-hidden rounded-lg border border-[#26283f] bg-[#07070c] ${sec.aspectClass || 'aspect-[16/9]'}`}>
                                  <SafeImage
                                    src={sec.image}
                                    alt={sec.imageAlt || sec.heading}
                                    loading="lazy"
                                    width={sec.width}
                                    height={sec.height}
                                    className="w-full h-full object-cover object-center"
                                  />
                                </div>
                                {sec.caption && (
                                  <figcaption className="mt-2 text-xs text-zinc-400 leading-relaxed">
                                    {sec.caption}
                                  </figcaption>
                                )}
                              </figure>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Part 01 Story Archive (Doctor Doom Chapters 01–08) */}
          {part01Chapters.length > 0 && (
            <section
              id="part-01-origin"
              className="pt-8 border-t border-[#1e1f30] space-y-6 scroll-mt-24"
            >
              <div className="p-6 rounded-xl bg-[#0e0f18] border border-[#24263b] space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#e11d48] font-semibold">Part 01</span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-[#a78bfa]">{DOCTOR_DOOM_PART_01_META.storyCategory}</span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-zinc-400">{DOCTOR_DOOM_PART_01_META.universe}</span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-zinc-400">{DOCTOR_DOOM_PART_01_META.publisher}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                      {DOCTOR_DOOM_PART_01_META.partTitle}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Real Name: {DOCTOR_DOOM_PART_01_META.realName} · {part01Chapters.length} Editorial Archive Chapters
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ page: 'reader', chapterId: part01Chapters[0].id })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 w-fit"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Start Chapter 01
                  </button>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed max-w-[68ch]">
                  {DOCTOR_DOOM_PART_01_META.description}
                </p>

                {/* Part Navigation */}
                <div className="pt-3 border-t border-[#1e1f30] flex flex-wrap items-center gap-3 text-xs">
                  <span className="px-3 py-1.5 rounded-md bg-[#e11d48]/15 border border-[#e11d48]/40 text-white font-medium">
                    Part 01 · The Origin of Victor von Doom
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#121320] border border-[#24263b] text-zinc-400">
                    <Lock className="w-3 h-3" />
                    {DOCTOR_DOOM_PART_01_META.nextPartTitle} (Coming Soon)
                  </span>
                </div>
              </div>

              <div className="divide-y divide-[#1d1e30] border-t border-b border-[#1d1e30]">
                {part01Chapters.map((ch) => {
                  const isContain = ch.coverImageFit === 'contain';
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => navigate({ page: 'reader', chapterId: ch.id })}
                      className="w-full text-left py-5 px-2 hover:bg-[#101018]/80 transition-colors flex flex-col sm:flex-row sm:items-start gap-4 group cursor-pointer"
                    >
                      <div className="w-full sm:w-36 shrink-0 aspect-[16/10] overflow-hidden rounded-lg border border-[#24263b] bg-[#0a0b12]">
                        {ch.coverImage ? (
                          <SafeImage
                            src={ch.coverImage}
                            alt={ch.coverImageAlt || ch.title}
                            loading="lazy"
                            width={ch.coverImageWidth}
                            height={ch.coverImageHeight}
                            className={`w-full h-full ${
                              isContain ? 'object-contain bg-[#07070c]' : 'object-cover object-center'
                            }`}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-[#121322] text-zinc-400">
                            <BookOpen className="w-4 h-4 text-[#e11d48]/70 mb-1" />
                            <span className="text-[10px] line-clamp-2">
                              {ch.imagePlaceholderLabel || 'Pending image'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-mono text-[#e11d48] font-medium tabular-nums">
                            CH {String(ch.number).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {ch.readingTimeMinutes || 4} min read
                          </span>
                          {ch.publicationYear && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{ch.publicationYear}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-xl font-bold text-white group-hover:text-[#f43f5e] transition-colors">
                          {ch.title}
                        </h3>
                        <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                          {ch.shortIntro || ch.quickSummary}
                        </p>
                        {ch.comicReferences && ch.comicReferences.length > 0 && (
                          <p className="text-xs text-[#a78bfa]/90 truncate">
                            Refs: {ch.comicReferences.join(' · ')}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 group-hover:text-white shrink-0 whitespace-nowrap sm:self-center">
                        Read
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Powers & Weaknesses */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#1e1f30]">
            <div>
              <h3 className="font-display text-2xl font-bold text-white mb-3">
                Powers & Abilities
              </h3>
              <ul className="space-y-2 text-sm text-zinc-300 leading-relaxed">
                {(char.powers || []).map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs text-[#e11d48] mt-1 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-white mb-3">
                Weaknesses
              </h3>
              <ul className="space-y-2 text-sm text-zinc-300 leading-relaxed">
                {(char.weaknesses || []).map((w, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs text-[#a78bfa] mt-1 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Character Relationships */}
          {char.relationships && char.relationships.length > 0 && (
            <section className="pt-6 border-t border-[#1e1f30]">
              <h2 className="font-display text-2xl font-bold text-white mb-4">
                Key Relationships
              </h2>
              <div className="divide-y divide-[#1d1e30] border-t border-b border-[#1d1e30]">
                {char.relationships.map((rel, i) => {
                  const targetExists = characters.some((c) => c.id === rel.targetId);
                  return (
                    <div
                      key={`${rel.targetId}-${i}`}
                      className="py-5 flex flex-col gap-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                        {rel.image && (
                          <div className="w-full sm:w-52 md:w-60 shrink-0 aspect-[1560/876] overflow-hidden rounded-lg border border-[#26283f] bg-[#0a0b12]">
                            <SafeImage
                              src={rel.image}
                              alt={rel.imageAlt || `${char.name} and ${rel.targetName}`}
                              loading="lazy"
                              width={1560}
                              height={876}
                              className="w-full h-full object-cover object-center"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div className="max-w-xl">
                            <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                              <span className="font-semibold text-white">
                                {char.name} ↔ {rel.targetName}
                              </span>
                              <span aria-hidden="true" className="text-zinc-600">
                                ·
                              </span>
                              <span className="text-[#a78bfa]">{rel.relationType}</span>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed">{rel.summary}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-4">
                            {rel.relatedChapterId && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate({ page: 'reader', chapterId: rel.relatedChapterId! })
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f43f5e] hover:text-white shrink-0 whitespace-nowrap cursor-pointer"
                              >
                                Read Chapter 05
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {targetExists && (
                              <button
                                type="button"
                                onClick={() => navigate({ page: 'character', id: rel.targetId })}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white shrink-0 whitespace-nowrap cursor-pointer"
                              >
                                View profile
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Important Events */}
          {char.importantEvents && char.importantEvents.length > 0 && (
            <section className="pt-6 border-t border-[#1e1f30]">
              <h2 className="font-display text-2xl font-bold text-white mb-4">
                Defining Moments
              </h2>
              <ol className="space-y-3 text-sm text-zinc-300">
                {char.importantEvents.map((ev, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-zinc-500 mt-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{ev}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <CommentsSection targetType="character" targetId={char.id} />
        </div>

        {/* Sidebar Profile Facts */}
        <aside className="lg:col-span-4 space-y-8">
          {char.identityImage && (
            <figure className="rounded-xl overflow-hidden bg-[#0e0f18] border border-[#1f2033]">
              <div className="aspect-[16/9] w-full overflow-hidden bg-black">
                <SafeImage
                  src={char.identityImage}
                  alt={char.identityImageAlt || `${char.name} character identity portrait`}
                  loading="lazy"
                  width={3840}
                  height={2160}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="px-4 py-2.5 text-xs text-zinc-400 border-t border-[#1f2033]">
                Character Identity · {char.name}
              </figcaption>
            </figure>
          )}

          <div className="p-6 rounded-xl bg-[#0e0f18] border border-[#1f2033] space-y-4 text-sm">
            <h3 className="font-display text-xl font-bold text-white">Dossier</h3>
            <div>
              <p className="text-xs text-zinc-500">Species</p>
              <p className="text-zinc-200">{char.species || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">First Appearance</p>
              <p className="text-zinc-200">{char.firstAppearance || 'Archive record'}</p>
            </div>
            {char.personality && (
              <div>
                <p className="text-xs text-zinc-500">Personality</p>
                <p className="text-zinc-300 text-xs leading-relaxed mt-0.5">
                  {char.personality}
                </p>
              </div>
            )}
            {char.teams && char.teams.length > 0 && (
              <div>
                <p className="text-xs text-zinc-500">Teams & Affiliations</p>
                <p className="text-zinc-200 text-xs mt-0.5">{char.teams.join(' · ')}</p>
              </div>
            )}
            {char.allies && char.allies.length > 0 && (
              <div>
                <p className="text-xs text-zinc-500">Allies</p>
                <p className="text-zinc-200 text-xs mt-0.5">{char.allies.join(' · ')}</p>
              </div>
            )}
            {char.enemies && char.enemies.length > 0 && (
              <div>
                <p className="text-xs text-zinc-500">Enemies</p>
                <p className="text-zinc-200 text-xs mt-0.5">{char.enemies.join(' · ')}</p>
              </div>
            )}
          </div>

          {relatedWorks.length > 0 && (
            <section>
              <h3 className="font-display text-xl font-bold text-white mb-3">
                Related Comics, Manga & Movies
              </h3>
              <div className="space-y-3">
                {relatedWorks.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => navigate({ page: 'content', id: w.id })}
                    className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                  >
                    <div className="w-14 h-16 rounded-lg overflow-hidden shrink-0">
                      <SafeImage
                        src={w.coverImage}
                        alt={w.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#e11d48]">
                        {CONTENT_TYPE_SINGULAR[w.contentType]}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">{w.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
