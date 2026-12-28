import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  GitBranch,
  Heart,
  Image as ImageIcon,
  Lock,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import { CommentsSection } from '../components/CommentsSection.tsx';
import type { AppRoute, ChapterSummary } from '../types/domain.ts';

interface SummaryReaderPageProps {
  chapterId: string;
  navigate: (next: AppRoute) => void;
}

function getChapterMediaFrame(chapter: ChapterSummary): {
  aspectClass: string;
  maxWidthClass: string;
  fitClass: string;
} {
  const w = chapter.coverImageWidth;
  const h = chapter.coverImageHeight;
  const fitClass =
    chapter.coverImageFit === 'contain'
      ? 'object-contain bg-[#07070c]'
      : 'object-cover object-center';

  if (w === 2063 && h === 3131) {
    return {
      aspectClass: 'aspect-[2063/3131]',
      maxWidthClass: 'max-w-md mx-auto lg:mx-0',
      fitClass: 'object-contain bg-[#07070c]',
    };
  }
  if (w === 960 && h === 950) {
    return {
      aspectClass: 'aspect-[960/950]',
      maxWidthClass: 'max-w-xl',
      fitClass: 'object-contain bg-[#07070c]',
    };
  }
  if (w === 600 && h === 338) {
    return {
      aspectClass: 'aspect-[600/338]',
      maxWidthClass: 'max-w-[600px]',
      fitClass: 'object-cover object-center',
    };
  }
  if (w === 1520 && h === 855) {
    return {
      aspectClass: 'aspect-[1520/855]',
      maxWidthClass: 'max-w-3xl',
      fitClass: 'object-cover object-center',
    };
  }
  if (w === 960 && h === 537) {
    return {
      aspectClass: 'aspect-[960/537]',
      maxWidthClass: 'max-w-3xl',
      fitClass: 'object-contain bg-[#07070c]',
    };
  }
  if (w === 1614 && h === 936) {
    return {
      aspectClass: 'aspect-[1614/936]',
      maxWidthClass: 'max-w-3xl',
      fitClass: 'object-contain bg-[#07070c]',
    };
  }
  if (w === 1560 && h === 876) {
    return {
      aspectClass: 'aspect-[1560/876]',
      maxWidthClass: 'max-w-3xl',
      fitClass,
    };
  }
  return {
    aspectClass: 'aspect-[16/9]',
    maxWidthClass: 'max-w-3xl',
    fitClass,
  };
}

export function SummaryReaderPage({ chapterId, navigate }: SummaryReaderPageProps) {
  const { user, isStaff } = useAuth();
  const {
    content,
    chapters,
    characters,
    storyArcs,
    toggleBookmark,
    hasBookmark,
    recordReadingProgress,
    toggleLike,
    isChapterLiked,
  } = useData();

  const [mode, setMode] = useState<'quick' | 'detailed'>('detailed');
  const [progress, setProgress] = useState(0);

  const chapter = chapters.find((ch) => ch.id === chapterId);
  const parent = content.find((c) => c.id === chapter?.contentId);
  const primaryChar = characters.find((c) => c.id === chapter?.characterId);

  const siblings = useMemo(
    () =>
      chapter
        ? chapters
            .filter((ch) => ch.contentId === chapter.contentId)
            .sort((a, b) => a.number - b.number)
        : [],
    [chapters, chapter]
  );

  const currentIdx = siblings.findIndex((s) => s.id === chapterId);
  const prevChapter = currentIdx > 0 ? siblings[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < siblings.length - 1
      ? siblings[currentIdx + 1]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setProgress(0);
  }, [chapterId]);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(100);
        return;
      }
      const next = Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100)));
      setProgress(next);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Save reading history once per chapter open for signed-in users
  useEffect(() => {
    if (!user || !chapter) return;
    void recordReadingProgress(chapter.id, chapter.title, 20, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, chapter?.id]);

  const sections = useMemo(() => {
    const raw = (chapter?.detailedBody || '').trim();
    if (!raw) return [];
    const blocks = raw.split(/\n\n+/);
    const parsed: { id: string; heading: string; text: string }[] = [];
    for (let i = 0; i < blocks.length; i++) {
      const lines = blocks[i].split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length >= 2 && lines[0].length < 80) {
        parsed.push({
          id: `sec-${i}`,
          heading: lines[0],
          text: lines.slice(1).join('\n'),
        });
      } else {
        parsed.push({
          id: `sec-${i}`,
          heading: i === 0 ? 'Story Overview' : `Section ${i + 1}`,
          text: lines.join('\n'),
        });
      }
    }
    return parsed;
  }, [chapter?.detailedBody]);

  if (!chapter) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white mb-3">
          Summary not found
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'catalog', category: 'all' })}
          className="px-5 py-2.5 bg-[#e11d48] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const relatedChars = characters.filter((c) =>
    (chapter.relatedCharacterIds || []).includes(c.id)
  );
  const relatedArcs = storyArcs.filter((a) =>
    (chapter.relatedArcIds || []).includes(a.id)
  );

  const bookmarked = hasBookmark('chapter', chapter.id, 'bookmark');
  const completed = hasBookmark('chapter', chapter.id, 'completed');
  const liked = isChapterLiked(chapter.id);
  const mediaFrame = getChapterMediaFrame(chapter);
  const isPartChapter = Boolean(chapter.partNumber && chapter.partTitle);

  const tocItems: { id: string; label: string }[] = [];
  if (mode === 'detailed') {
    sections.forEach((sec) => tocItems.push({ id: sec.id, label: sec.heading }));
  }
  if (chapter.importantEvents && chapter.importantEvents.length > 0) {
    tocItems.push({ id: 'important-events', label: 'Important Events' });
  }
  if (chapter.revelations && chapter.revelations.length > 0) {
    tocItems.push({ id: 'revelations', label: 'Important Revelations' });
  }
  if (chapter.endingSummary) {
    tocItems.push({ id: 'ending-cliffhanger', label: 'Ending & Cliffhanger' });
  }
  if (chapter.nextChapterConnection || chapter.nextPartTitle) {
    tocItems.push({ id: 'next-connection', label: 'What Happens Next' });
  }

  return (
    <div className="relative">
      {/* Subtle sticky scroll progress bar */}
      <div className="fixed top-16 left-0 right-0 h-[2px] z-40 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#e11d48] to-[#7c3aed] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            {primaryChar ? (
              <button
                type="button"
                onClick={() => navigate({ page: 'character', id: primaryChar.id })}
                className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to {primaryChar.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  parent
                    ? navigate({ page: 'content', id: parent.id })
                    : navigate({ page: 'catalog', category: 'all' })
                }
                className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {parent ? `Back to ${parent.title}` : 'Back to Catalog'}
              </button>
            )}
            {isPartChapter && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#a78bfa]">
                  Part {String(chapter.partNumber).padStart(2, '0')}: {chapter.partTitle}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{chapter.readingTimeMinutes || 3} min read</span>
            <span aria-hidden="true">·</span>
            <span>{progress}% read</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Reader Article */}
          <article className="lg:col-span-8 min-w-0">
            <header className="mb-8 pb-6 border-b border-[#1d1e30]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-3">
                <span className="text-[#e11d48] font-medium">
                  {isPartChapter
                    ? `Part ${String(chapter.partNumber).padStart(2, '0')} · Chapter ${String(chapter.number).padStart(2, '0')}`
                    : `${chapter.volume ? `${chapter.volume} ` : ''}#${chapter.number}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#a78bfa] font-medium">
                  {chapter.partTitle || parent?.title || 'Archive Entry'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{chapter.chapterType}</span>
                {chapter.publicationYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{chapter.publicationYear}</span>
                  </>
                )}
                {chapter.publicationStatus !== 'published' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 capitalize">{chapter.publicationStatus}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight leading-[1.02] mb-4">
                {chapter.title}
              </h1>

              {chapter.shortIntro && (
                <p className="text-[15px] sm:text-base text-zinc-300 leading-relaxed max-w-[66ch] mb-6">
                  {chapter.shortIntro}
                </p>
              )}

              {/* Continuity & Comic References Strip */}
              {(chapter.universe || chapter.continuity || (chapter.comicReferences && chapter.comicReferences.length > 0)) && (
                <div className="mb-6 p-4 rounded-xl bg-[#0e0f18] border border-[#1f2033] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {(chapter.universe || chapter.continuity) && (
                    <div>
                      <p className="text-zinc-500 mb-0.5">Universe & Continuity</p>
                      <p className="text-zinc-200 font-medium">
                        {chapter.continuity || chapter.universe}
                      </p>
                    </div>
                  )}
                  {chapter.comicReferences && chapter.comicReferences.length > 0 && (
                    <div>
                      <p className="text-zinc-500 mb-0.5">Original Comic References</p>
                      <p className="text-[#a78bfa] leading-relaxed">
                        {chapter.comicReferences.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Format Switcher & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-1 p-1 bg-[#101018] border border-[#222336] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setMode('quick')}
                    className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      mode === 'quick'
                        ? 'bg-[#e11d48] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Quick Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('detailed')}
                    className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      mode === 'detailed'
                        ? 'bg-[#e11d48] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Detailed Summary
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleLike(chapter.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      liked
                        ? 'bg-[#e11d48]/20 border-[#e11d48] text-white'
                        : 'bg-[#101018] hover:bg-[#191a2a] border-[#25263d] text-zinc-300'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      {(chapter.likesCount || 0) + (liked ? 1 : 0)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void toggleBookmark(
                        'chapter',
                        chapter.id,
                        chapter.title,
                        'bookmark',
                        chapter.coverImage || parent?.coverImage
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      bookmarked
                        ? 'bg-[#7c3aed]/25 border-[#7c3aed] text-white'
                        : 'bg-[#101018] hover:bg-[#191a2a] border-[#25263d] text-zinc-300'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {bookmarked ? 'Saved' : 'Save'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void toggleBookmark(
                        'chapter',
                        chapter.id,
                        chapter.title,
                        'completed',
                        chapter.coverImage || parent?.coverImage,
                        100
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      completed
                        ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200'
                        : 'bg-[#101018] hover:bg-[#191a2a] border-[#25263d] text-zinc-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {completed ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </div>
            </header>

            {/* Featured Artwork or Admin-Managed Placeholder */}
            {chapter.coverImage ? (
              <figure className={`mb-8 w-full ${mediaFrame.maxWidthClass}`}>
                <div
                  className={`${mediaFrame.aspectClass} w-full overflow-hidden rounded-xl border border-[#222336] bg-[#0a0b12]`}
                >
                  <SafeImage
                    src={chapter.coverImage}
                    alt={chapter.coverImageAlt || chapter.title}
                    loading="eager"
                    width={chapter.coverImageWidth}
                    height={chapter.coverImageHeight}
                    className={`w-full h-full ${mediaFrame.fitClass}`}
                  />
                </div>
                {chapter.coverImageAlt && (
                  <figcaption className="mt-2 text-xs text-zinc-400 leading-relaxed">
                    {chapter.coverImageAlt}
                  </figcaption>
                )}
              </figure>
            ) : chapter.imagePlaceholderLabel ? (
              <div className="mb-8 p-6 rounded-xl border border-dashed border-[#343658] bg-[#0d0e17] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ImageIcon className="w-5 h-5 text-[#a78bfa] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      Image Placeholder — {chapter.imagePlaceholderLabel}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {chapter.coverImageAlt || 'Admin-managed visual slot awaiting authorized artwork.'}
                    </p>
                  </div>
                </div>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin', section: 'summaries' })}
                    className="px-3 py-1.5 rounded-lg bg-[#1b1c2e] text-xs text-zinc-200 hover:text-white shrink-0 cursor-pointer"
                  >
                    Manage in Admin
                  </button>
                )}
              </div>
            ) : null}

            {/* Quick Summary Callout */}
            <div className="mb-8 p-6 rounded-xl bg-[#10101a] border border-[#25263d]">
              <p className="text-xs font-medium text-[#e11d48] mb-2">Quick Summary</p>
              <p className="text-[15px] text-zinc-200 leading-relaxed max-w-[68ch]">
                {chapter.quickSummary}
              </p>
            </div>

            {/* Key Takeaways / Highlights */}
            {chapter.highlights && chapter.highlights.length > 0 && (
              <div className="mb-10 pb-8 border-b border-[#1d1e30]">
                <h2 className="font-display text-2xl font-bold text-white mb-4">
                  Key Developments & Takeaways
                </h2>
                <ul className="space-y-2.5 text-sm text-zinc-300 leading-relaxed">
                  {chapter.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-[#a78bfa] mt-0.5 tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Detailed Summary Body */}
            {mode === 'detailed' && (
              <div className="space-y-8 mb-12">
                {sections.map((sec) => (
                  <section key={sec.id} id={sec.id} className="scroll-mt-24">
                    <h2 className="font-display text-2xl font-bold text-white mb-3">
                      {sec.heading}
                    </h2>
                    <p className="text-[15px] text-zinc-300 leading-[1.75] whitespace-pre-line max-w-[68ch]">
                      {sec.text}
                    </p>
                  </section>
                ))}
              </div>
            )}

            {/* Important Events */}
            {chapter.importantEvents && chapter.importantEvents.length > 0 && (
              <section
                id="important-events"
                className="mb-10 p-6 rounded-xl bg-[#0e0f18] border border-[#1f2033] scroll-mt-24"
              >
                <h2 className="font-display text-2xl font-bold text-white mb-4">
                  Important Events
                </h2>
                <ol className="space-y-2.5 text-sm text-zinc-300 leading-relaxed">
                  {chapter.importantEvents.map((ev, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-[#e11d48] mt-0.5 tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Characters Appearing List */}
            {chapter.charactersAppearing && chapter.charactersAppearing.length > 0 && (
              <section className="mb-10 pb-8 border-b border-[#1d1e30]">
                <h2 className="font-display text-2xl font-bold text-white mb-4">
                  Characters Appearing in This Story
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {chapter.charactersAppearing.map((name, i) => (
                    <div
                      key={`${name}-${i}`}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#0e0f18] border border-[#1f2033] text-sm text-zinc-200"
                    >
                      <User className="w-3.5 h-3.5 text-[#a78bfa] shrink-0" />
                      <span>{name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Important Revelations */}
            {chapter.revelations && chapter.revelations.length > 0 && (
              <section
                id="revelations"
                className="mb-10 p-6 rounded-xl bg-[#10101e] border border-[#2d2952] scroll-mt-24"
              >
                <h2 className="font-display text-2xl font-bold text-white mb-3">
                  Important Revelations
                </h2>
                <ul className="space-y-2.5 text-sm text-zinc-200 leading-relaxed">
                  {chapter.revelations.map((rev, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#a78bfa] mt-1">•</span>
                      <span>{rev}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Ending & Cliffhanger */}
            {chapter.endingSummary && (
              <section
                id="ending-cliffhanger"
                className="mb-8 p-6 rounded-xl bg-[#0e0f18] border border-[#262742] scroll-mt-24"
              >
                <h2 className="font-display text-2xl font-bold text-white mb-2">
                  Ending & Cliffhanger
                </h2>
                <p className="text-[15px] text-zinc-300 leading-relaxed max-w-[68ch]">
                  {chapter.endingSummary}
                </p>
              </section>
            )}

            {/* Connection to Next Chapter / Next Part */}
            {(chapter.nextChapterConnection || chapter.nextPartTitle) && (
              <section
                id="next-connection"
                className="mb-10 p-6 rounded-xl bg-gradient-to-br from-[#121222] to-[#1a101b] border border-[#34233d] space-y-3 scroll-mt-24"
              >
                <p className="text-xs font-semibold text-[#e11d48]">
                  {chapter.nextPartTitle ? 'Part 01 Finale · Next Story Part' : 'Connection to Next Chapter'}
                </p>
                {chapter.nextChapterConnection && (
                  <p className="text-sm text-zinc-200 leading-relaxed">
                    {chapter.nextChapterConnection}
                  </p>
                )}
                {chapter.nextPartTitle && (
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d0e17] border border-[#2a2b44] text-xs font-medium text-zinc-300">
                      <Lock className="w-3.5 h-3.5 text-[#a78bfa]" />
                      {chapter.nextPartTitle} — Coming Soon
                    </span>
                    {primaryChar && (
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'character', id: primaryChar.id })}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:text-[#f43f5e] cursor-pointer"
                      >
                        Return to {primaryChar.name} Profile
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Previous / Next Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-8 border-t border-b border-[#1d1e30] mb-10">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'reader', chapterId: prevChapter.id })}
                  className="text-left p-4 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-500 mb-1">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous Chapter
                  </span>
                  <p className="text-sm font-semibold text-white line-clamp-1">
                    {prevChapter.partNumber
                      ? `Ch. ${String(prevChapter.number).padStart(2, '0')}: `
                      : ''}
                    {prevChapter.title}
                  </p>
                </button>
              ) : (
                <div />
              )}

              {nextChapter ? (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'reader', chapterId: nextChapter.id })}
                  className="text-right p-4 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-500 mb-1">
                    Next Chapter
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <p className="text-sm font-semibold text-white line-clamp-1">
                    {nextChapter.partNumber
                      ? `Ch. ${String(nextChapter.number).padStart(2, '0')}: `
                      : ''}
                    {nextChapter.title}
                  </p>
                </button>
              ) : (
                <div />
              )}
            </div>

            <CommentsSection targetType="chapter" targetId={chapter.id} />
          </article>

          {/* Sidebar: Table of Contents + Part Chapter Index + Related Entities */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="lg:sticky lg:top-24 space-y-6">
              {tocItems.length > 0 && (
                <div className="p-5 rounded-xl bg-[#0e0f18] border border-[#1f2033]">
                  <h3 className="text-xs font-semibold text-zinc-400 mb-3">
                    On this page
                  </h3>
                  <nav className="space-y-2">
                    {tocItems.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className="block text-sm text-zinc-300 hover:text-white transition-colors"
                      >
                        {sec.label}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {siblings.length > 1 && (
                <div className="p-5 rounded-xl bg-[#0e0f18] border border-[#1f2033]">
                  <h3 className="text-xs font-semibold text-zinc-400 mb-3">
                    {isPartChapter
                      ? `Part ${String(chapter.partNumber).padStart(2, '0')} Chapters`
                      : 'Chapters in this Series'}
                  </h3>
                  <nav className="space-y-1">
                    {siblings.map((sib) => {
                      const active = sib.id === chapter.id;
                      return (
                        <button
                          key={sib.id}
                          type="button"
                          onClick={() => navigate({ page: 'reader', chapterId: sib.id })}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                            active
                              ? 'bg-[#e11d48]/18 text-white font-semibold'
                              : 'text-zinc-400 hover:text-white hover:bg-[#151626]'
                          }`}
                        >
                          <span className="font-mono tabular-nums text-[#e11d48] shrink-0">
                            {String(sib.number).padStart(2, '0')}
                          </span>
                          <span className="line-clamp-2">{sib.title}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              )}

              {relatedChars.length > 0 && (
                <section>
                  <h3 className="font-display text-xl font-bold text-white mb-3">
                    Related Profiles
                  </h3>
                  <div className="space-y-2.5">
                    {relatedChars.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => navigate({ page: 'character', id: ch.id })}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                          <SafeImage
                            src={ch.portraitImage}
                            alt={ch.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{ch.name}</p>
                          <p className="text-xs text-zinc-400 truncate">{ch.universe}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {relatedArcs.length > 0 && (
                <section>
                  <h3 className="font-display text-xl font-bold text-white mb-3">
                    Story Arcs
                  </h3>
                  <div className="space-y-2.5">
                    {relatedArcs.map((arc) => (
                      <button
                        key={arc.id}
                        type="button"
                        onClick={() => navigate({ page: 'storyArc', id: arc.id })}
                        className="w-full text-left p-3.5 rounded-xl bg-[#0e0f18] hover:bg-[#151626] border border-[#1f2033] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 text-xs text-[#a78bfa] mb-1">
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>{arc.universe}</span>
                        </div>
                        <p className="text-sm font-semibold text-white">{arc.title}</p>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
