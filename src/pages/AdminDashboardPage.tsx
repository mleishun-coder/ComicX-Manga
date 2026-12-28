import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Database,
  FileText,
  GitBranch,
  Image,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { ASSETS, BRANDING } from '../config/branding.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import { splitCommaList } from '../lib/validation.ts';
import type {
  AppRoute,
  ChapterType,
  ContentType,
  MediaAsset,
  PublicationStatus,
} from '../types/domain.ts';

interface AdminDashboardPageProps {
  initialSection?: string;
  navigate: (next: AppRoute) => void;
}

type AdminSection =
  | 'overview'
  | 'content'
  | 'summaries'
  | 'characters'
  | 'arcs'
  | 'media'
  | 'approvals'
  | 'comments'
  | 'roles'
  | 'settings';

export function AdminDashboardPage({ initialSection, navigate }: AdminDashboardPageProps) {
  const { user, role, isStaff, isOwner, openAuthModal } = useAuth();
  const {
    content,
    chapters,
    characters,
    storyArcs,
    media,
    comments,
    roles,
    settings,
    usingSampleFallback,
    refreshAllCommentsForAdmin,
    refreshRolesForOwner,
    saveContentItem,
    deleteContentItem,
    saveChapterItem,
    setChapterStatus,
    deleteChapterItem,
    saveCharacterItem,
    deleteCharacterItem,
    saveStoryArcItem,
    deleteStoryArcItem,
    addMediaAsset,
    deleteMediaAsset,
    moderateComment,
    deleteComment,
    assignRole,
    removeRole,
    saveSiteSettings,
    seedStarterCatalog,
    syncDoctorDoomPart01,
    notify,
  } = useData();

  const [section, setSection] = useState<AdminSection>(
    (initialSection as AdminSection) || 'overview'
  );

  // Content form state
  const [cId, setCId] = useState<string | undefined>(undefined);
  const [cTitle, setCTitle] = useState('');
  const [cType, setCType] = useState<ContentType>('comic');
  const [cUniverse, setCUniverse] = useState('Marvel Comics');
  const [cGenre, setCGenre] = useState('Action · Superhero');
  const [cYear, setCYear] = useState(2026);
  const [cCreator, setCCreator] = useState('ComicX-Manga Editorial');
  const [cCover, setCCover] = useState<string>(ASSETS.comicMultiverse);
  const [cShort, setCShort] = useState('');
  const [cDetail, setCDetail] = useState('');
  const [cTags, setCTags] = useState('');

  // Summary + AI Generator state
  const [sId, setSId] = useState<string | undefined>(undefined);
  const [sContentId, setSContentId] = useState(content[0]?.id || '');
  const [sNumber, setSNumber] = useState(1);
  const [sVolume, setSVolume] = useState('Vol. 1');
  const [sTitle, setSTitle] = useState('');
  const [sType, setSType] = useState<ChapterType>('chapter');
  const [sReadTime, setSReadTime] = useState(4);
  const [sQuick, setSQiuck] = useState('');
  const [sDetailed, setSDetailed] = useState('');
  const [sHighlights, setSHighlights] = useState('');
  const [sPartNumber, setSPartNumber] = useState<string>('');
  const [sPartTitle, setSPartTitle] = useState('');
  const [sCharacterId, setSCharacterId] = useState('');
  const [sStoryCategory, setSStoryCategory] = useState('');
  const [sComicRefs, setSComicRefs] = useState('');
  const [sPubYear, setSPubYear] = useState('');
  const [sUniverse, setSUniverse] = useState('');
  const [sContinuity, setSContinuity] = useState('');
  const [sShortIntro, setSShortIntro] = useState('');
  const [sCoverImage, setSCoverImage] = useState('');
  const [sCoverAlt, setSCoverAlt] = useState('');
  const [sCoverFit, setSCoverFit] = useState<'cover' | 'contain'>('cover');
  const [sCoverWidth, setSCoverWidth] = useState<string>('');
  const [sCoverHeight, setSCoverHeight] = useState<string>('');
  const [sPlaceholderLabel, setSPlaceholderLabel] = useState('');
  const [sImportantEvents, setSImportantEvents] = useState('');
  const [sCharactersAppearing, setSCharactersAppearing] = useState('');
  const [sRevelations, setSRevelations] = useState('');
  const [sEndingSummary, setSEndingSummary] = useState('');
  const [sNextConnection, setSNextConnection] = useState('');
  const [sNextPartTitle, setSNextPartTitle] = useState('');
  const [sFilterContentId, setSFilterContentId] = useState<string>('doctor-doom-part-01');
  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCaution, setAiCaution] = useState<string | null>(null);
  const [aiExtractedChars, setAiExtractedChars] = useState<string[]>([]);

  // Character form state
  const [chName, setChName] = useState('');
  const [chUniverse, setChUniverse] = useState('Marvel Comics');
  const [chRole, setChRole] = useState('Hero');
  const [chPortrait, setChPortrait] = useState<string>(ASSETS.heroDoomBanner);
  const [chOrigin, setChOrigin] = useState('');
  const [chPowers, setChPowers] = useState('');
  const [chWeaknesses, setChWeaknesses] = useState('');

  // Arc form state
  const [aTitle, setATitle] = useState('');
  const [aUniverse, setAUniverse] = useState('Marvel Universe');
  const [aCover, setACover] = useState<string>(ASSETS.heroDoomBanner);
  const [aDesc, setADesc] = useState('');
  const [aBegin, setABegin] = useState('');
  const [aEnd, setAEnd] = useState('');

  // Media form state
  const [mTitle, setMTitle] = useState('');
  const [mUrl, setMUrl] = useState('');
  const [mCat, setMCat] = useState<MediaAsset['category']>('cover');
  const [mCredit, setMCredit] = useState('');

  // Role form state
  const [rUid, setRUid] = useState('');
  const [rRole, setRRole] = useState<'editor' | 'owner'>('editor');
  const [rLabel, setRLabel] = useState('');

  // Settings form state
  const [setSiteName, setSetSiteName] = useState(settings.siteName);
  const [setTagline, setSetTagline] = useState(settings.tagline);
  const [setLogoUrl, setSetLogoUrl] = useState(settings.logoUrl || BRANDING.logoUrl);
  const [setHeroContentId, setSetHeroContentId] = useState(settings.heroContentId || '');
  const [setHeroCharId, setSetHeroCharId] = useState(settings.heroCharacterId || '');
  const [setAllowComments, setSetAllowComments] = useState(settings.allowComments);

  useEffect(() => {
    if (!isStaff) return;
    if (section === 'comments' || section === 'overview') {
      void refreshAllCommentsForAdmin();
    }
    if (section === 'roles' && isOwner) {
      void refreshRolesForOwner();
    }
  }, [section, isStaff, isOwner, refreshAllCommentsForAdmin, refreshRolesForOwner]);

  useEffect(() => {
    setSetSiteName(settings.siteName);
    setSetTagline(settings.tagline);
    setSetLogoUrl(settings.logoUrl || BRANDING.logoUrl);
    setSetHeroContentId(settings.heroContentId || '');
    setSetHeroCharId(settings.heroCharacterId || '');
    setSetAllowComments(settings.allowComments);
  }, [settings]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <Shield className="w-10 h-10 text-[#a78bfa] mx-auto mb-4" />
        <h1 className="font-display text-4xl font-bold text-white mb-3">
          Staff Sign-In Required
        </h1>
        <p className="text-sm text-zinc-400 mb-8">
          Sign in with an authorized Owner or Editor account to manage content, summaries, characters, media, and moderation.
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-6 py-3 rounded-lg bg-[#e11d48] text-white text-sm font-semibold cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-4xl font-bold text-white mb-3">
          Access Restricted
        </h1>
        <p className="text-sm text-zinc-400 mb-6">
          This console is reserved for ComicX-Manga Owners and Editors. Your account ({role}) can continue saving bookmarks and posting comments from your personal dashboard.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'dashboard' })}
          className="px-5 py-2.5 rounded-lg bg-[#1e1f33] text-white text-sm font-medium cursor-pointer"
        >
          Go to My Library
        </button>
      </div>
    );
  }

  const pendingItems = [
    ...content.filter((c) => c.publicationStatus === 'pending').map((c) => ({ kind: 'content' as const, id: c.id, title: c.title, raw: c })),
    ...chapters.filter((c) => c.publicationStatus === 'pending').map((c) => ({ kind: 'chapter' as const, id: c.id, title: c.title, raw: c })),
    ...characters.filter((c) => c.publicationStatus === 'pending').map((c) => ({ kind: 'character' as const, id: c.id, title: c.name, raw: c })),
    ...storyArcs.filter((a) => a.publicationStatus === 'pending').map((a) => ({ kind: 'arc' as const, id: a.id, title: a.title, raw: a })),
  ];

  const handleGenerateAi = async () => {
    setAiError(null);
    setAiCaution(null);
    setAiExtractedChars([]);
    const parent = content.find((c) => c.id === sContentId);
    if (!sTitle.trim() || aiNotes.trim().length < 20) {
      setAiError('Enter a chapter title and at least 20 characters of authorized source notes first.');
      return;
    }
    setAiLoading(true);
    try {
      const resp = await fetch('/api/ai/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: sTitle.trim(),
          category: parent?.contentType || 'comic',
          universe: parent?.universe || 'Unknown',
          sourceNotes: aiNotes.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAiError(data.error || 'AI generation failed. Manual editing remains available.');
        return;
      }
      setSQiuck(data.quickSummary || '');
      setSDetailed(data.detailedBody || '');
      setSHighlights(Array.isArray(data.highlights) ? data.highlights.join('\n') : '');
      setSReadTime(Number(data.estimatedReadingTime) || 3);
      setAiCaution(data.cautionNote || 'Review all events before publishing.');
      setAiExtractedChars(Array.isArray(data.extractedCharacters) ? data.extractedCharacters : []);
      notify('AI draft populated. Review and edit before saving.');
    } catch {
      setAiError('Could not reach the summary generator endpoint. You can write manually.');
    } finally {
      setAiLoading(false);
    }
  };

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode; ownerOnly?: boolean }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'content', label: 'Series & Movies', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'summaries', label: 'Summary Editor & AI', icon: <FileText className="w-4 h-4" /> },
    { id: 'characters', label: 'Characters', icon: <Users className="w-4 h-4" /> },
    { id: 'arcs', label: 'Story Arcs', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'media', label: 'Media Library', icon: <Image className="w-4 h-4" /> },
    { id: 'approvals', label: `Approvals (${pendingItems.length})`, icon: <Check className="w-4 h-4" />, ownerOnly: true },
    { id: 'comments', label: 'Moderation', icon: <MessageSquare className="w-4 h-4" />, ownerOnly: true },
    { id: 'roles', label: 'Editors & Roles', icon: <Shield className="w-4 h-4" />, ownerOnly: true },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="w-4 h-4" />, ownerOnly: true },
  ];

  const defaultSaveStatus: PublicationStatus = isOwner ? 'published' : 'pending';

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-[#0c0d16] border border-[#1e1f30] rounded-xl p-4 lg:sticky lg:top-24">
          <div className="pb-4 mb-4 border-b border-[#1c1d2e] flex items-center justify-between gap-2">
            <div>
              <img
                src={settings.logoUrl || BRANDING.logoUrl}
                alt={BRANDING.logoAlt}
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain mb-1.5"
              />
              <p className="text-xs text-[#a78bfa] capitalize">{role} Console</p>
            </div>
          </div>
          <nav className="space-y-1">
            {navItems
              .filter((n) => (n.ownerOnly ? isOwner : true))
              .map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSection(n.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    section === n.id
                      ? 'bg-[#e11d48] text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-[#151626]'
                  }`}
                >
                  {n.icon}
                  <span className="truncate">{n.label}</span>
                </button>
              ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-8 min-w-0">
          {section === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-4xl font-bold text-white">
                    Administration Overview
                  </h1>
                  <p className="text-sm text-zinc-400">
                    Manage catalog entries, AI-assisted editorial drafts, character lore, and community moderation.
                  </p>
                </div>
                {isOwner && usingSampleFallback && (
                  <button
                    type="button"
                    onClick={() => void seedStarterCatalog()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Database className="w-4 h-4" />
                    Sync Starter Catalog
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Catalog Entries', value: content.length },
                  { label: 'Chapter Summaries', value: chapters.length },
                  { label: 'Characters', value: characters.length },
                  { label: 'Pending Approvals', value: pendingItems.length },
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setSection('summaries')}
                  className="text-left p-5 rounded-xl bg-[#10101a] hover:bg-[#161726] border border-[#24253a] cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-[#a78bfa] mb-2" />
                  <h2 className="font-semibold text-white mb-1">
                    AI-Assisted Summary Editor
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Draft Quick and Detailed summaries from authorized notes, then review manually before approval.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('content')}
                  className="text-left p-5 rounded-xl bg-[#10101a] hover:bg-[#161726] border border-[#24253a] cursor-pointer"
                >
                  <Plus className="w-5 h-5 text-[#e11d48] mb-2" />
                  <h2 className="font-semibold text-white mb-1">
                    Add New Series or Movie
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Publish or submit Comics, Manga, Manhwa, Anime, and Movie primer entries.
                  </p>
                </button>
              </div>
            </div>
          )}

          {section === 'content' && (
            <div className="space-y-8">
              <h1 className="font-display text-4xl font-bold text-white">Content Management</h1>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveContentItem(
                    {
                      id: cId,
                      title: cTitle,
                      contentType: cType,
                      universe: cUniverse,
                      genre: cGenre,
                      releaseYear: cYear,
                      creator: cCreator,
                      coverImage: cCover,
                      bannerImage: cCover,
                      shortDescription: cShort,
                      detailedDescription: cDetail || cShort,
                      tags: splitCommaList(cTags, 10),
                    },
                    defaultSaveStatus
                  );
                  setCId(undefined);
                  setCTitle('');
                  setCShort('');
                  setCDetail('');
                  setCTags('');
                }}
                className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-white">
                  {cId ? 'Edit Content Entry' : 'Create Content Entry'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    value={cTitle}
                    onChange={(e) => setCTitle(e.target.value)}
                    placeholder="Title"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as ContentType)}
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="comic">Comic</option>
                    <option value="manga">Manga</option>
                    <option value="manhwa">Manhwa</option>
                    <option value="anime">Anime</option>
                    <option value="movie">Movie</option>
                  </select>
                  <input
                    required
                    value={cUniverse}
                    onChange={(e) => setCUniverse(e.target.value)}
                    placeholder="Universe / Franchise"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    value={cGenre}
                    onChange={(e) => setCGenre(e.target.value)}
                    placeholder="Genre"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    type="number"
                    value={cYear}
                    onChange={(e) => setCYear(Number(e.target.value))}
                    placeholder="Release Year"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    value={cCreator}
                    onChange={(e) => setCCreator(e.target.value)}
                    placeholder="Creator / Author"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <input
                  value={cCover}
                  onChange={(e) => setCCover(e.target.value)}
                  placeholder="Cover image URL (https:// or /src/assets/...)"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <textarea
                  required
                  value={cShort}
                  onChange={(e) => setCShort(e.target.value)}
                  rows={2}
                  maxLength={400}
                  placeholder="Short description (max 400 chars)"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <textarea
                  value={cDetail}
                  onChange={(e) => setCDetail(e.target.value)}
                  rows={3}
                  placeholder="Detailed description"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <input
                  value={cTags}
                  onChange={(e) => setCTags(e.target.value)}
                  placeholder="Tags (comma separated)"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void saveContentItem(
                        {
                          id: cId,
                          title: cTitle,
                          contentType: cType,
                          universe: cUniverse,
                          genre: cGenre,
                          releaseYear: cYear,
                          creator: cCreator,
                          coverImage: cCover,
                          bannerImage: cCover,
                          shortDescription: cShort,
                          detailedDescription: cDetail || cShort,
                          tags: splitCommaList(cTags, 10),
                        },
                        'draft'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-[#1c1d2e] text-white text-xs font-medium cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-semibold cursor-pointer"
                  >
                    {isOwner ? 'Publish Entry' : 'Submit for Approval'}
                  </button>
                </div>
              </form>

              <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {content.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                      <p className="text-xs text-zinc-400 capitalize">
                        {item.contentType} · {item.universe} · {item.publicationStatus}
                        {item.isSample ? ' · Sample' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setCId(item.id);
                          setCTitle(item.title);
                          setCType(item.contentType);
                          setCUniverse(item.universe);
                          setCGenre(item.genre || '');
                          setCYear(item.releaseYear || 2026);
                          setCCreator(item.creator || '');
                          setCCover(item.coverImage || '');
                          setCShort(item.shortDescription);
                          setCDetail(item.detailedDescription || '');
                          setCTags((item.tags || []).join(', '));
                        }}
                        className="text-xs text-zinc-300 hover:text-white px-2.5 py-1 rounded bg-[#181929] cursor-pointer"
                      >
                        Edit
                      </button>
                      {isOwner && !item.isSample && (
                        <button
                          type="button"
                          onClick={() => void deleteContentItem(item.id)}
                          className="p-1.5 text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                          aria-label="Delete content"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'summaries' && (() => {
            const resetChapterForm = () => {
              setSId(undefined);
              setSTitle('');
              setSQiuck('');
              setSDetailed('');
              setSHighlights('');
              setSPartNumber('');
              setSPartTitle('');
              setSCharacterId('');
              setSStoryCategory('');
              setSComicRefs('');
              setSPubYear('');
              setSUniverse('');
              setSContinuity('');
              setSShortIntro('');
              setSCoverImage('');
              setSCoverAlt('');
              setSCoverFit('cover');
              setSCoverWidth('');
              setSCoverHeight('');
              setSPlaceholderLabel('');
              setSImportantEvents('');
              setSCharactersAppearing('');
              setSRevelations('');
              setSEndingSummary('');
              setSNextConnection('');
              setSNextPartTitle('');
            };

            const loadChapterIntoForm = (ch: (typeof chapters)[number]) => {
              setSId(ch.id);
              setSContentId(ch.contentId);
              setSNumber(ch.number);
              setSVolume(ch.volume || '');
              setSTitle(ch.title);
              setSType(ch.chapterType);
              setSReadTime(ch.readingTimeMinutes || 4);
              setSQiuck(ch.quickSummary);
              setSDetailed(ch.detailedBody || '');
              setSHighlights((ch.highlights || []).join('\n'));
              setSPartNumber(ch.partNumber ? String(ch.partNumber) : '');
              setSPartTitle(ch.partTitle || '');
              setSCharacterId(ch.characterId || '');
              setSStoryCategory(ch.storyCategory || '');
              setSComicRefs((ch.comicReferences || []).join('\n'));
              setSPubYear(ch.publicationYear || '');
              setSUniverse(ch.universe || '');
              setSContinuity(ch.continuity || '');
              setSShortIntro(ch.shortIntro || '');
              setSCoverImage(ch.coverImage || '');
              setSCoverAlt(ch.coverImageAlt || '');
              setSCoverFit(ch.coverImageFit || 'cover');
              setSCoverWidth(ch.coverImageWidth ? String(ch.coverImageWidth) : '');
              setSCoverHeight(ch.coverImageHeight ? String(ch.coverImageHeight) : '');
              setSPlaceholderLabel(ch.imagePlaceholderLabel || '');
              setSImportantEvents((ch.importantEvents || []).join('\n'));
              setSCharactersAppearing((ch.charactersAppearing || []).join('\n'));
              setSRevelations((ch.revelations || []).join('\n'));
              setSEndingSummary(ch.endingSummary || '');
              setSNextConnection(ch.nextChapterConnection || '');
              setSNextPartTitle(ch.nextPartTitle || '');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const buildChapterPayload = () => ({
              id: sId,
              contentId: sContentId,
              number: sNumber,
              volume: sVolume,
              title: sTitle,
              chapterType: sType,
              readingTimeMinutes: sReadTime,
              quickSummary: sQuick,
              detailedBody: sDetailed,
              highlights: sHighlights.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12),
              partNumber: sPartNumber ? Number(sPartNumber) : undefined,
              partTitle: sPartTitle || undefined,
              characterId: sCharacterId || undefined,
              storyCategory: sStoryCategory || undefined,
              comicReferences: sComicRefs.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12),
              publicationYear: sPubYear || undefined,
              universe: sUniverse || undefined,
              continuity: sContinuity || undefined,
              shortIntro: sShortIntro || undefined,
              coverImage: sCoverImage || undefined,
              coverImageAlt: sCoverAlt || undefined,
              coverImageFit: sCoverFit,
              coverImageWidth: sCoverWidth ? Number(sCoverWidth) : undefined,
              coverImageHeight: sCoverHeight ? Number(sCoverHeight) : undefined,
              imagePlaceholderLabel: sPlaceholderLabel || undefined,
              importantEvents: sImportantEvents.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 15),
              charactersAppearing: sCharactersAppearing.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20),
              revelations: sRevelations.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12),
              endingSummary: sEndingSummary || undefined,
              nextChapterConnection: sNextConnection || undefined,
              nextPartTitle: sNextPartTitle || undefined,
            });

            const filteredChapters = chapters
              .filter((ch) => (sFilterContentId === 'all' ? true : ch.contentId === sFilterContentId))
              .sort((a, b) => a.number - b.number);

            const moveChapterOrder = async (idx: number, direction: -1 | 1) => {
              const swapIdx = idx + direction;
              if (swapIdx < 0 || swapIdx >= filteredChapters.length) return;
              const currentCh = filteredChapters[idx];
              const targetCh = filteredChapters[swapIdx];
              await saveChapterItem({ ...currentCh, number: targetCh.number }, currentCh.publicationStatus);
              await saveChapterItem({ ...targetCh, number: currentCh.number }, targetCh.publicationStatus);
            };

            return (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-4xl font-bold text-white">
                      Summary & Chapter Manager
                    </h1>
                    <p className="text-sm text-zinc-400">
                      Edit chapters, comic references, publication years, artwork, order, drafts, and publish status. AI drafts always require manual review.
                    </p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => void syncDoctorDoomPart01()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 w-fit"
                    >
                      <Database className="w-3.5 h-3.5" />
                      Sync Doom Part 01 (8 Ch.) to DB
                    </button>
                  )}
                </div>

                {/* AI Assistant Box */}
                <div className="bg-[#10101e] border border-[#302956] rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#a78bfa]">
                    <Sparkles className="w-4 h-4" />
                    AI-Assisted Summary Generator
                  </div>
                  <textarea
                    value={aiNotes}
                    onChange={(e) => setAiNotes(e.target.value)}
                    rows={3}
                    placeholder="Paste authorized story notes, outline, or factual bullet points (AI will not invent canon events outside these notes)..."
                    className="w-full bg-[#0b0c16] border border-[#2a2b46] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7c3aed]"
                  />
                  {aiError && (
                    <p className="text-xs text-rose-300 bg-[#e11d48]/15 border border-[#e11d48]/35 rounded-lg p-3">
                      {aiError}
                    </p>
                  )}
                  {aiCaution && (
                    <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 space-y-1">
                      <p className="font-semibold">Editorial verification note:</p>
                      <p>{aiCaution}</p>
                      {aiExtractedChars.length > 0 && (
                        <p className="text-zinc-300">
                          Detected characters: {aiExtractedChars.join(', ')}
                        </p>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => void handleGenerateAi()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiLoading ? 'Generating Draft...' : 'Generate Draft from Notes'}
                  </button>
                </div>

                {/* Full Chapter Editor Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveChapterItem(buildChapterPayload(), defaultSaveStatus);
                    resetChapterForm();
                  }}
                  className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-base font-semibold text-white">
                      {sId ? `Editing Chapter: ${sTitle || sId}` : 'Create Chapter / Summary'}
                    </h2>
                    {sId && (
                      <button
                        type="button"
                        onClick={resetChapterForm}
                        className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <select
                      value={sContentId}
                      onChange={(e) => setSContentId(e.target.value)}
                      className="sm:col-span-2 bg-[#121320] border border-[#262740] rounded-lg px-3 py-2.5 text-sm text-white outline-none"
                    >
                      {content.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={sNumber}
                      onChange={(e) => setSNumber(Number(e.target.value))}
                      placeholder="Order #"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2.5 text-sm text-white outline-none"
                    />
                    <select
                      value={sType}
                      onChange={(e) => setSType(e.target.value as ChapterType)}
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2.5 text-sm text-white outline-none"
                    >
                      <option value="chapter">Chapter</option>
                      <option value="issue">Issue</option>
                      <option value="episode">Episode</option>
                      <option value="act">Act</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={sTitle}
                      onChange={(e) => setSTitle(e.target.value)}
                      placeholder="Chapter / Issue Title"
                      className="sm:col-span-2 bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                    <input
                      value={sVolume}
                      onChange={(e) => setSVolume(e.target.value)}
                      placeholder="Part / Volume label"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>

                  {/* Part & Canon Metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#1e1f30]">
                    <input
                      type="number"
                      min={1}
                      value={sPartNumber}
                      onChange={(e) => setSPartNumber(e.target.value)}
                      placeholder="Part # (e.g. 1)"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sPartTitle}
                      onChange={(e) => setSPartTitle(e.target.value)}
                      placeholder="Part Title"
                      className="sm:col-span-2 bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sPubYear}
                      onChange={(e) => setSPubYear(e.target.value)}
                      placeholder="Publication Year(s)"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sCharacterId}
                      onChange={(e) => setSCharacterId(e.target.value)}
                      placeholder="Character ID (e.g. doctor-doom)"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sUniverse}
                      onChange={(e) => setSUniverse(e.target.value)}
                      placeholder="Universe (e.g. Earth-616)"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sContinuity}
                      onChange={(e) => setSContinuity(e.target.value)}
                      placeholder="Continuity note"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      value={sStoryCategory}
                      onChange={(e) => setSStoryCategory(e.target.value)}
                      placeholder="Category (e.g. Character Origin)"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>

                  {/* Chapter Image Manager */}
                  <div className="p-4 rounded-lg bg-[#0b0c15] border border-[#222338] space-y-3">
                    <p className="text-xs font-semibold text-zinc-300">Chapter Image & Placeholder</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={sCoverImage}
                        onChange={(e) => setSCoverImage(e.target.value)}
                        placeholder="Image URL (/assets/aistudio/... or https://...)"
                        className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                      />
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) setSCoverImage(e.target.value);
                        }}
                        className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-zinc-300 outline-none"
                      >
                        <option value="">Pick from Media Library...</option>
                        {media.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        value={sCoverAlt}
                        onChange={(e) => setSCoverAlt(e.target.value)}
                        placeholder="Descriptive alt text"
                        className="sm:col-span-2 bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                      />
                      <select
                        value={sCoverFit}
                        onChange={(e) => setSCoverFit(e.target.value as 'cover' | 'contain')}
                        className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                      >
                        <option value="cover">Cover (Artwork)</option>
                        <option value="contain">Contain (Comic Page)</option>
                      </select>
                      <input
                        value={sPlaceholderLabel}
                        onChange={(e) => setSPlaceholderLabel(e.target.value)}
                        placeholder="Placeholder label"
                        className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <textarea
                    value={sComicRefs}
                    onChange={(e) => setSComicRefs(e.target.value)}
                    rows={2}
                    placeholder="Original comic issue references (one per line)"
                    className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-xs text-white outline-none"
                  />

                  <textarea
                    value={sShortIntro}
                    onChange={(e) => setSShortIntro(e.target.value)}
                    rows={2}
                    maxLength={800}
                    placeholder="Short chapter introduction"
                    className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />

                  <textarea
                    required
                    value={sQuick}
                    onChange={(e) => setSQiuck(e.target.value)}
                    rows={3}
                    maxLength={1600}
                    placeholder="Quick Summary (2-4 concise sentences)"
                    className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <textarea
                    value={sDetailed}
                    onChange={(e) => setSDetailed(e.target.value)}
                    rows={8}
                    placeholder="Detailed narrative summary (separate sections with blank lines; first line becomes heading)"
                    className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      value={sHighlights}
                      onChange={(e) => setSHighlights(e.target.value)}
                      rows={3}
                      placeholder="Key takeaways (one per line)"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                    <textarea
                      value={sImportantEvents}
                      onChange={(e) => setSImportantEvents(e.target.value)}
                      rows={3}
                      placeholder="Important events (one per line)"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                    <textarea
                      value={sCharactersAppearing}
                      onChange={(e) => setSCharactersAppearing(e.target.value)}
                      rows={3}
                      placeholder="Characters appearing (one per line)"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                    <textarea
                      value={sRevelations}
                      onChange={(e) => setSRevelations(e.target.value)}
                      rows={3}
                      placeholder="Important revelations (one per line)"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      value={sEndingSummary}
                      onChange={(e) => setSEndingSummary(e.target.value)}
                      rows={2}
                      placeholder="Ending & cliffhanger"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                    <textarea
                      value={sNextConnection}
                      onChange={(e) => setSNextConnection(e.target.value)}
                      rows={2}
                      placeholder="Connection to next chapter / part"
                      className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void saveChapterItem(buildChapterPayload(), 'draft')}
                      className="px-4 py-2 rounded-lg bg-[#1c1d2e] text-white text-xs font-medium cursor-pointer"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isOwner ? (sId ? 'Update & Publish' : 'Publish Chapter') : 'Submit for Approval'}
                    </button>
                  </div>
                </form>

                {/* Filter & Chapter List with Order, Edit, Publish/Unpublish */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Manage Chapters ({filteredChapters.length})
                    </h2>
                    <select
                      value={sFilterContentId}
                      onChange={(e) => setSFilterContentId(e.target.value)}
                      aria-label="Filter chapters by series or part"
                      className="bg-[#121320] border border-[#262740] rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none"
                    >
                      <option value="all">All Series & Parts</option>
                      {content.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                    {filteredChapters.map((ch, idx) => (
                      <div
                        key={ch.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            <span className="font-mono text-[#e11d48] mr-2 tabular-nums">
                              #{String(ch.number).padStart(2, '0')}
                            </span>
                            {ch.title}
                          </p>
                          <p className="text-xs text-zinc-400 capitalize truncate">
                            {ch.publicationStatus} · {ch.readingTimeMinutes || 3} min read
                            {ch.publicationYear ? ` · ${ch.publicationYear}` : ''}
                            {ch.isSample ? ' · Seeded' : ' · Saved in DB'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {sFilterContentId !== 'all' && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => void moveChapterOrder(idx, -1)}
                                className="p-1.5 rounded bg-[#181929] text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                                aria-label="Move chapter up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === filteredChapters.length - 1}
                                onClick={() => void moveChapterOrder(idx, 1)}
                                className="p-1.5 rounded bg-[#181929] text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                                aria-label="Move chapter down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => loadChapterIntoForm(ch)}
                            className="text-xs text-zinc-200 hover:text-white px-2.5 py-1 rounded bg-[#181929] cursor-pointer"
                          >
                            Edit
                          </button>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() =>
                                void setChapterStatus(
                                  ch,
                                  ch.publicationStatus === 'published' ? 'draft' : 'published'
                                )
                              }
                              className={`text-xs px-2.5 py-1 rounded cursor-pointer ${
                                ch.publicationStatus === 'published'
                                  ? 'bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                  : 'bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                              }`}
                            >
                              {ch.publicationStatus === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                          )}
                          {isOwner && !ch.isSample && (
                            <button
                              type="button"
                              onClick={() => void deleteChapterItem(ch.id)}
                              className="p-1.5 text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                              aria-label="Delete chapter"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {section === 'characters' && (
            <div className="space-y-8">
              <h1 className="font-display text-4xl font-bold text-white">Character Encyclopedia</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveCharacterItem(
                    {
                      name: chName,
                      universe: chUniverse,
                      roleLabel: chRole,
                      portraitImage: chPortrait,
                      originStory: chOrigin,
                      powers: splitCommaList(chPowers, 15),
                      weaknesses: splitCommaList(chWeaknesses, 10),
                    },
                    defaultSaveStatus
                  );
                  setChName('');
                  setChOrigin('');
                  setChPowers('');
                  setChWeaknesses('');
                }}
                className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={chName}
                    onChange={(e) => setChName(e.target.value)}
                    placeholder="Character name"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    required
                    value={chUniverse}
                    onChange={(e) => setChUniverse(e.target.value)}
                    placeholder="Universe"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    value={chRole}
                    onChange={(e) => setChRole(e.target.value)}
                    placeholder="Role label (e.g. Hero · Genius)"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <input
                  value={chPortrait}
                  onChange={(e) => setChPortrait(e.target.value)}
                  placeholder="Portrait image URL"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <textarea
                  required
                  value={chOrigin}
                  onChange={(e) => setChOrigin(e.target.value)}
                  rows={4}
                  placeholder="Origin story"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={chPowers}
                    onChange={(e) => setChPowers(e.target.value)}
                    placeholder="Powers (comma separated)"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    value={chWeaknesses}
                    onChange={(e) => setChWeaknesses(e.target.value)}
                    placeholder="Weaknesses (comma separated)"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#e11d48] text-white text-xs font-semibold cursor-pointer"
                >
                  {isOwner ? 'Publish Character' : 'Submit Character'}
                </button>
              </form>

              <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {characters.map((ch) => (
                  <div key={ch.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{ch.name}</p>
                      <p className="text-xs text-zinc-400">
                        {ch.universe} · {ch.publicationStatus}
                      </p>
                    </div>
                    {isOwner && !ch.isSample && (
                      <button
                        type="button"
                        onClick={() => void deleteCharacterItem(ch.id)}
                        className="p-1.5 text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'arcs' && (
            <div className="space-y-8">
              <h1 className="font-display text-4xl font-bold text-white">Story Arcs & Timelines</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveStoryArcItem(
                    {
                      title: aTitle,
                      universe: aUniverse,
                      coverImage: aCover,
                      description: aDesc,
                      beginningSummary: aBegin,
                      endingSummary: aEnd,
                    },
                    defaultSaveStatus
                  );
                  setATitle('');
                  setADesc('');
                  setABegin('');
                  setAEnd('');
                }}
                className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={aTitle}
                    onChange={(e) => setATitle(e.target.value)}
                    placeholder="Story arc title"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    required
                    value={aUniverse}
                    onChange={(e) => setAUniverse(e.target.value)}
                    placeholder="Universe"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <input
                  value={aCover}
                  onChange={(e) => setACover(e.target.value)}
                  placeholder="Cover image URL"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <textarea
                  required
                  value={aDesc}
                  onChange={(e) => setADesc(e.target.value)}
                  rows={2}
                  placeholder="Arc description"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    value={aBegin}
                    onChange={(e) => setABegin(e.target.value)}
                    rows={2}
                    placeholder="Beginning summary"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <textarea
                    value={aEnd}
                    onChange={(e) => setAEnd(e.target.value)}
                    rows={2}
                    placeholder="Ending outcome"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#e11d48] text-white text-xs font-semibold cursor-pointer"
                >
                  {isOwner ? 'Publish Story Arc' : 'Submit Story Arc'}
                </button>
              </form>

              <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {storyArcs.map((a) => (
                  <div key={a.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{a.title}</p>
                      <p className="text-xs text-zinc-400">
                        {a.universe} · {a.publicationStatus}
                      </p>
                    </div>
                    {isOwner && !a.isSample && (
                      <button
                        type="button"
                        onClick={() => void deleteStoryArcItem(a.id)}
                        className="p-1.5 text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'media' && (
            <div className="space-y-8">
              <h1 className="font-display text-4xl font-bold text-white">Media Library</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await addMediaAsset({ title: mTitle, url: mUrl, category: mCat, credit: mCredit });
                  setMTitle('');
                  setMUrl('');
                  setMCredit('');
                }}
                className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={mTitle}
                    onChange={(e) => setMTitle(e.target.value)}
                    placeholder="Asset title"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <select
                    value={mCat}
                    onChange={(e) => setMCat(e.target.value as MediaAsset['category'])}
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="cover">Cover</option>
                    <option value="banner">Banner</option>
                    <option value="portrait">Portrait</option>
                    <option value="editorial">Editorial</option>
                  </select>
                </div>
                <input
                  required
                  value={mUrl}
                  onChange={(e) => setMUrl(e.target.value)}
                  placeholder="Authorized image URL (https://, /assets/, or /src/assets/)"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <input
                  value={mCredit}
                  onChange={(e) => setMCredit(e.target.value)}
                  placeholder="Credit / License note"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#e11d48] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Authorized Media
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[#0e0f18] border border-[#1f2033] rounded-xl overflow-hidden"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <SafeImage src={m.url} alt={m.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{m.title}</p>
                        <p className="text-[11px] text-zinc-500 capitalize truncate">
                          {m.category} · {m.credit || 'Archive'}
                        </p>
                      </div>
                      {isOwner && !m.id.startsWith('media-') && (
                        <button
                          type="button"
                          onClick={() => void deleteMediaAsset(m.id)}
                          className="text-zinc-500 hover:text-[#f43f5e] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'approvals' && isOwner && (
            <div className="space-y-6">
              <h1 className="font-display text-4xl font-bold text-white">Pending Approvals</h1>
              {pendingItems.length === 0 ? (
                <p className="text-sm text-zinc-400">No submissions waiting for review.</p>
              ) : (
                <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                  {pendingItems.map((p) => (
                    <div key={`${p.kind}-${p.id}`} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{p.title}</p>
                        <p className="text-xs text-zinc-400 capitalize">{p.kind} · Pending</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (p.kind === 'content') await saveContentItem(p.raw, 'published');
                          else if (p.kind === 'chapter') await saveChapterItem(p.raw, 'published');
                          else if (p.kind === 'character') await saveCharacterItem(p.raw, 'published');
                          else await saveStoryArcItem(p.raw, 'published');
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#e11d48] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve & Publish
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {section === 'comments' && isOwner && (
            <div className="space-y-6">
              <h1 className="font-display text-4xl font-bold text-white">Comment Moderation</h1>
              {comments.length === 0 ? (
                <p className="text-sm text-zinc-400">No comments recorded yet.</p>
              ) : (
                <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                  {comments.map((cm) => (
                    <div key={cm.id} className="py-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                        <span>
                          <strong className="text-white">{cm.authorName}</strong> · {cm.status}
                          {cm.reportCount ? ` · ${cm.reportCount} reports` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void moderateComment(cm.id, 'visible')}
                            className="text-xs text-emerald-400 hover:underline cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => void moderateComment(cm.id, 'hidden')}
                            className="text-xs text-amber-400 hover:underline cursor-pointer"
                          >
                            Hide
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteComment(cm.id)}
                            className="text-xs text-rose-400 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-zinc-300">{cm.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {section === 'roles' && isOwner && (
            <div className="space-y-8">
              <h1 className="font-display text-4xl font-bold text-white">Editors & Role Management</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await assignRole(rUid, rRole, rLabel);
                  setRUid('');
                  setRLabel('');
                }}
                className="bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4 max-w-xl"
              >
                <input
                  required
                  value={rUid}
                  onChange={(e) => setRUid(e.target.value)}
                  placeholder="User Firebase UID"
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={rRole}
                    onChange={(e) => setRRole(e.target.value as 'editor' | 'owner')}
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="editor">Editor</option>
                    <option value="owner">Owner</option>
                  </select>
                  <input
                    value={rLabel}
                    onChange={(e) => setRLabel(e.target.value)}
                    placeholder="Display label"
                    className="bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#e11d48] text-white text-xs font-semibold cursor-pointer"
                >
                  Assign Role
                </button>
              </form>

              <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {roles.map((r) => (
                  <div key={r.uid} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white font-mono">{r.uid}</p>
                      <p className="text-xs text-zinc-400 capitalize">
                        {r.role} {r.label ? `· ${r.label}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeRole(r.uid)}
                      className="text-xs text-rose-400 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'settings' && isOwner && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveSiteSettings({
                  siteName: setSiteName,
                  tagline: setTagline,
                  logoUrl: setLogoUrl,
                  heroContentId: setHeroContentId,
                  heroCharacterId: setHeroCharId,
                  allowComments: setAllowComments,
                });
              }}
              className="max-w-xl bg-[#0e0f18] border border-[#1f2033] rounded-xl p-6 space-y-4"
            >
              <h1 className="font-display text-3xl font-bold text-white mb-2">Website Settings</h1>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Site Name</label>
                <input
                  value={setSiteName}
                  onChange={(e) => setSetSiteName(e.target.value)}
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tagline</label>
                <input
                  value={setTagline}
                  onChange={(e) => setSetTagline(e.target.value)}
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Logo URL</label>
                <input
                  value={setLogoUrl}
                  onChange={(e) => setSetLogoUrl(e.target.value)}
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Featured Hero Story</label>
                <select
                  value={setHeroContentId}
                  onChange={(e) => setSetHeroContentId(e.target.value)}
                  className="w-full bg-[#121320] border border-[#262740] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  {content.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={setAllowComments}
                  onChange={(e) => setSetAllowComments(e.target.checked)}
                  className="accent-[#e11d48]"
                />
                Allow user comments across public pages
              </label>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#e11d48] text-white text-sm font-semibold cursor-pointer"
              >
                Save Website Settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
