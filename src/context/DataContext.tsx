import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BRANDING } from '../config/branding.ts';
import {
  DOCTOR_DOOM_PART_01_CHAPTERS,
  DOCTOR_DOOM_PART_01_CONTENT,
} from '../data/doctorDoomPart01.ts';
import {
  SAMPLE_ARCS,
  SAMPLE_CHAPTERS,
  SAMPLE_CHARACTERS,
  SAMPLE_CONTENT,
  SAMPLE_MEDIA,
} from '../data/seedCatalog.ts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { clampStr, isSafeUrl, sanitizeId, slugify } from '../lib/validation.ts';
import type {
  Bookmark,
  ChapterSummary,
  CharacterProfile,
  CommentItem,
  CommentStatus,
  ContentItem,
  LikeRecord,
  ListKind,
  MediaAsset,
  PublicationStatus,
  RoleAssignment,
  SiteSettings,
  StoryArc,
  TargetType,
} from '../types/domain.ts';
import { useAuth } from './AuthContext.tsx';

interface DataContextValue {
  content: ContentItem[];
  chapters: ChapterSummary[];
  characters: CharacterProfile[];
  storyArcs: StoryArc[];
  media: MediaAsset[];
  settings: SiteSettings;
  bookmarks: Bookmark[];
  likes: LikeRecord[];
  comments: CommentItem[];
  roles: RoleAssignment[];
  loading: boolean;
  usingSampleFallback: boolean;
  toast: string | null;
  notify: (message: string) => void;
  refreshCatalog: () => Promise<void>;
  refreshCommentsFor: (targetType: TargetType, targetId: string) => Promise<void>;
  refreshAllCommentsForAdmin: () => Promise<void>;
  refreshRolesForOwner: () => Promise<void>;
  toggleBookmark: (
    targetType: TargetType,
    targetId: string,
    targetTitle: string,
    listKind: ListKind,
    targetImage?: string,
    progressPercent?: number
  ) => Promise<void>;
  hasBookmark: (targetType: TargetType, targetId: string, listKind: ListKind) => boolean;
  recordReadingProgress: (
    chapterId: string,
    chapterTitle: string,
    progressPercent: number,
    markCompleted?: boolean
  ) => Promise<void>;
  toggleLike: (chapterId: string) => Promise<void>;
  isChapterLiked: (chapterId: string) => boolean;
  addComment: (targetType: TargetType, targetId: string, body: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  reportComment: (comment: CommentItem) => Promise<void>;
  moderateComment: (commentId: string, status: CommentStatus) => Promise<void>;
  saveContentItem: (item: Partial<ContentItem> & { title: string; contentType: ContentItem['contentType']; universe: string; shortDescription: string }, status: PublicationStatus) => Promise<string>;
  deleteContentItem: (id: string) => Promise<void>;
  saveChapterItem: (item: Partial<ChapterSummary> & { contentId: string; title: string; number: number; chapterType: ChapterSummary['chapterType']; quickSummary: string }, status: PublicationStatus) => Promise<string>;
  setChapterStatus: (chapter: ChapterSummary, status: PublicationStatus) => Promise<void>;
  deleteChapterItem: (id: string) => Promise<void>;
  saveCharacterItem: (item: Partial<CharacterProfile> & { name: string; universe: string; originStory: string }, status: PublicationStatus) => Promise<string>;
  deleteCharacterItem: (id: string) => Promise<void>;
  saveStoryArcItem: (item: Partial<StoryArc> & { title: string; universe: string; description: string }, status: PublicationStatus) => Promise<string>;
  deleteStoryArcItem: (id: string) => Promise<void>;
  addMediaAsset: (asset: { title: string; url: string; category: MediaAsset['category']; credit?: string; sourceNote?: string }) => Promise<void>;
  deleteMediaAsset: (id: string) => Promise<void>;
  assignRole: (targetUid: string, role: 'owner' | 'editor', label: string) => Promise<void>;
  removeRole: (targetUid: string) => Promise<void>;
  saveSiteSettings: (next: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>) => Promise<void>;
  seedStarterCatalog: () => Promise<void>;
  syncDoctorDoomPart01: () => Promise<void>;
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: BRANDING.siteName,
  tagline: BRANDING.tagline,
  logoUrl: BRANDING.logoUrl,
  heroContentId: 'avengers-doomsday-primer',
  heroCharacterId: 'doctor-doom',
  allowComments: true,
  updatedBy: 'sample_editorial',
};

const DataContext = createContext<DataContextValue | null>(null);

function mergeById<T extends { id: string }>(samples: T[], live: T[]): T[] {
  const map = new Map<string, T>();
  samples.forEach((item) => map.set(item.id, item));
  live.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, authReady, isStaff, isOwner, openAuthModal } = useAuth();

  const [liveContent, setLiveContent] = useState<ContentItem[]>([]);
  const [liveChapters, setLiveChapters] = useState<ChapterSummary[]>([]);
  const [liveCharacters, setLiveCharacters] = useState<CharacterProfile[]>([]);
  const [liveArcs, setLiveArcs] = useState<StoryArc[]>([]);
  const [liveMedia, setLiveMedia] = useState<MediaAsset[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [likes, setLikes] = useState<LikeRecord[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [roles, setRoles] = useState<RoleAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3400);
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const contentQ = isStaff
        ? query(collection(db, 'content'), limit(100))
        : query(collection(db, 'content'), where('publicationStatus', '==', 'published'), limit(100));
      const chaptersQ = isStaff
        ? query(collection(db, 'chapters'), limit(150))
        : query(collection(db, 'chapters'), where('publicationStatus', '==', 'published'), limit(150));
      const charactersQ = isStaff
        ? query(collection(db, 'characters'), limit(100))
        : query(collection(db, 'characters'), where('publicationStatus', '==', 'published'), limit(100));
      const arcsQ = isStaff
        ? query(collection(db, 'storyArcs'), limit(80))
        : query(collection(db, 'storyArcs'), where('publicationStatus', '==', 'published'), limit(80));
      const mediaQ = query(collection(db, 'media'), limit(80));
      const settingsQ = query(collection(db, 'settings'), limit(5));

      const [cSnap, chSnap, charSnap, arcSnap, mSnap, sSnap] = await Promise.all([
        getDocs(contentQ),
        getDocs(chaptersQ),
        getDocs(charactersQ),
        getDocs(arcsQ),
        getDocs(mediaQ),
        getDocs(settingsQ),
      ]);

      setLiveContent(cSnap.docs.map((d) => d.data() as ContentItem));
      setLiveChapters(chSnap.docs.map((d) => d.data() as ChapterSummary));
      setLiveCharacters(charSnap.docs.map((d) => d.data() as CharacterProfile));
      setLiveArcs(arcSnap.docs.map((d) => d.data() as StoryArc));
      setLiveMedia(mSnap.docs.map((d) => d.data() as MediaAsset));

      const configDoc = sSnap.docs.find((d) => d.id === 'site_config');
      if (configDoc) {
        setSettings(configDoc.data() as SiteSettings);
      }
    } catch (error) {
      console.warn('Public catalog fetch notice:', error);
    } finally {
      setLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    if (!authReady) return;
    void refreshCatalog();
  }, [authReady, refreshCatalog]);

  const refreshUserLibrary = useCallback(async (uid: string) => {
    try {
      const [bSnap, lSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookmarks'), where('userId', '==', uid), limit(200))),
        getDocs(query(collection(db, 'likes'), where('userId', '==', uid), limit(200))),
      ]);
      setBookmarks(bSnap.docs.map((d) => d.data() as Bookmark));
      setLikes(lSnap.docs.map((d) => d.data() as LikeRecord));
    } catch (error) {
      console.warn('User library load notice:', error);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (user?.uid) {
      void refreshUserLibrary(user.uid);
    } else {
      setBookmarks([]);
      setLikes([]);
    }
  }, [authReady, user?.uid, refreshUserLibrary]);

  const refreshCommentsFor = useCallback(
    async (targetType: TargetType, targetId: string) => {
      try {
        const q = isStaff
          ? query(
              collection(db, 'comments'),
              where('targetType', '==', targetType),
              where('targetId', '==', targetId),
              limit(80)
            )
          : query(
              collection(db, 'comments'),
              where('targetType', '==', targetType),
              where('targetId', '==', targetId),
              where('status', '==', 'visible'),
              limit(80)
            );
        const snap = await getDocs(q);
        const fetched = snap.docs.map((d) => d.data() as CommentItem);
        setComments((prev) => {
          const others = prev.filter(
            (c) => !(c.targetType === targetType && c.targetId === targetId)
          );
          return [...others, ...fetched];
        });
      } catch (error) {
        console.warn('Comments fetch notice:', error);
      }
    },
    [isStaff]
  );

  const refreshAllCommentsForAdmin = useCallback(async () => {
    if (!isStaff) return;
    try {
      const snap = await getDocs(query(collection(db, 'comments'), limit(150)));
      setComments(snap.docs.map((d) => d.data() as CommentItem));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'comments');
    }
  }, [isStaff]);

  const refreshRolesForOwner = useCallback(async () => {
    if (!isOwner) return;
    try {
      const snap = await getDocs(query(collection(db, 'roles'), limit(100)));
      setRoles(snap.docs.map((d) => d.data() as RoleAssignment));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'roles');
    }
  }, [isOwner]);

  const content = useMemo(() => {
    const merged = mergeById(SAMPLE_CONTENT, liveContent);
    return isStaff ? merged : merged.filter((c) => c.publicationStatus === 'published');
  }, [liveContent, isStaff]);

  const chapters = useMemo(() => {
    const merged = mergeById(SAMPLE_CHAPTERS, liveChapters);
    return isStaff ? merged : merged.filter((c) => c.publicationStatus === 'published');
  }, [liveChapters, isStaff]);

  const characters = useMemo(() => {
    const merged = mergeById(SAMPLE_CHARACTERS, liveCharacters);
    return isStaff ? merged : merged.filter((c) => c.publicationStatus === 'published');
  }, [liveCharacters, isStaff]);

  const storyArcs = useMemo(() => {
    const merged = mergeById(SAMPLE_ARCS, liveArcs);
    return isStaff ? merged : merged.filter((c) => c.publicationStatus === 'published');
  }, [liveArcs, isStaff]);

  const media = useMemo(() => mergeById(SAMPLE_MEDIA, liveMedia), [liveMedia]);

  const toggleBookmark = useCallback(
    async (
      targetType: TargetType,
      targetId: string,
      targetTitle: string,
      listKind: ListKind,
      targetImage?: string,
      progressPercent?: number
    ) => {
      if (!user) {
        openAuthModal();
        return;
      }
      const id = sanitizeId(`${user.uid}_${listKind}_${targetType}_${targetId}`);
      const existing = bookmarks.find((b) => b.id === id);
      try {
        if (existing) {
          await deleteDoc(doc(db, 'bookmarks', id));
          setBookmarks((prev) => prev.filter((b) => b.id !== id));
          notify('Removed from your library.');
        } else {
          const safeImg = isSafeUrl(targetImage) ? targetImage : '';
          const payload = {
            id,
            userId: user.uid,
            targetType,
            targetId: sanitizeId(targetId),
            targetTitle: clampStr(targetTitle, 160),
            ...(safeImg ? { targetImage: safeImg } : {}),
            listKind,
            ...(typeof progressPercent === 'number'
              ? { progressPercent: Math.min(100, Math.max(0, Math.round(progressPercent))) }
              : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'bookmarks', id), payload);
          setBookmarks((prev) => [
            ...prev,
            {
              ...payload,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
          notify(
            listKind === 'favourite'
              ? 'Added to favourite characters.'
              : listKind === 'reading_list'
                ? 'Added to your reading list.'
                : listKind === 'completed'
                  ? 'Marked as completed.'
                  : 'Saved to bookmarks.'
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `bookmarks/${id}`);
      }
    },
    [user, bookmarks, notify, openAuthModal]
  );

  const hasBookmark = useCallback(
    (targetType: TargetType, targetId: string, listKind: ListKind) => {
      if (!user) return false;
      const id = sanitizeId(`${user.uid}_${listKind}_${targetType}_${targetId}`);
      return bookmarks.some((b) => b.id === id);
    },
    [user, bookmarks]
  );

  const recordReadingProgress = useCallback(
    async (
      chapterId: string,
      chapterTitle: string,
      progressPercent: number,
      markCompleted = false
    ) => {
      if (!user) return;
      const clamped = Math.min(100, Math.max(0, Math.round(progressPercent)));
      const kind: ListKind = markCompleted ? 'completed' : 'history';
      const id = sanitizeId(`${user.uid}_${kind}_chapter_${chapterId}`);
      const existing = bookmarks.find((b) => b.id === id);
      try {
        if (existing) {
          await updateDoc(doc(db, 'bookmarks', id), {
            progressPercent: clamped,
            targetTitle: clampStr(chapterTitle, 160),
            updatedAt: serverTimestamp(),
          });
          setBookmarks((prev) =>
            prev.map((b) => (b.id === id ? { ...b, progressPercent: clamped } : b))
          );
        } else {
          const payload = {
            id,
            userId: user.uid,
            targetType: 'chapter' as const,
            targetId: sanitizeId(chapterId),
            targetTitle: clampStr(chapterTitle, 160),
            listKind: kind,
            progressPercent: clamped,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'bookmarks', id), payload);
          setBookmarks((prev) => [
            ...prev,
            {
              ...payload,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
        }
        if (markCompleted) notify('Chapter marked as completed.');
      } catch (err) {
        console.warn('Progress save notice:', err);
      }
    },
    [user, bookmarks, notify]
  );

  const toggleLike = useCallback(
    async (chapterId: string) => {
      if (!user) {
        openAuthModal();
        return;
      }
      const id = sanitizeId(`${user.uid}_${chapterId}`);
      const existing = likes.find((l) => l.id === id);
      try {
        if (existing) {
          await deleteDoc(doc(db, 'likes', id));
          setLikes((prev) => prev.filter((l) => l.id !== id));
          notify('Removed like.');
        } else {
          const payload = {
            id,
            userId: user.uid,
            chapterId: sanitizeId(chapterId),
            createdAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'likes', id), payload);
          setLikes((prev) => [...prev, { ...payload, createdAt: new Date().toISOString() }]);
          notify('Summary liked.');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `likes/${id}`);
      }
    },
    [user, likes, notify, openAuthModal]
  );

  const isChapterLiked = useCallback(
    (chapterId: string) => {
      if (!user) return false;
      const id = sanitizeId(`${user.uid}_${chapterId}`);
      return likes.some((l) => l.id === id);
    },
    [user, likes]
  );

  const addComment = useCallback(
    async (targetType: TargetType, targetId: string, body: string) => {
      if (!user) {
        openAuthModal();
        return;
      }
      const clean = clampStr(body, 1500);
      if (clean.length < 2) {
        notify('Comment must be at least 2 characters.');
        return;
      }
      const id = sanitizeId(`cm_${Date.now()}_${user.uid.slice(0, 6)}`);
      const payload = {
        id,
        targetType,
        targetId: sanitizeId(targetId),
        userId: user.uid,
        authorName: clampStr(profile?.displayName || user.displayName || 'Reader', 80),
        body: clean,
        status: 'visible' as const,
        reportCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'comments', id), payload);
        setComments((prev) => [
          {
            ...payload,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        notify('Comment posted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `comments/${id}`);
      }
    },
    [user, profile, notify, openAuthModal]
  );

  const deleteComment = useCallback(
    async (commentId: string) => {
      try {
        await deleteDoc(doc(db, 'comments', commentId));
        setComments((prev) => prev.filter((c) => c.id !== commentId));
        notify('Comment removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `comments/${commentId}`);
      }
    },
    [notify]
  );

  const reportComment = useCallback(
    async (comment: CommentItem) => {
      if (!user) {
        openAuthModal();
        return;
      }
      const nextCount = (comment.reportCount || 0) + 1;
      try {
        await updateDoc(doc(db, 'comments', comment.id), {
          status: 'flagged',
          reportCount: nextCount,
          updatedAt: serverTimestamp(),
        });
        setComments((prev) =>
          prev.map((c) =>
            c.id === comment.id ? { ...c, status: 'flagged', reportCount: nextCount } : c
          )
        );
        notify('Comment flagged for moderation.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `comments/${comment.id}`);
      }
    },
    [user, notify, openAuthModal]
  );

  const moderateComment = useCallback(
    async (commentId: string, status: CommentStatus) => {
      try {
        await updateDoc(doc(db, 'comments', commentId), {
          status,
          ...(status === 'visible' ? { reportCount: 0 } : {}),
          updatedAt: serverTimestamp(),
        });
        setComments((prev) =>
          prev.map((c) =>
            c.id === commentId
              ? { ...c, status, ...(status === 'visible' ? { reportCount: 0 } : {}) }
              : c
          )
        );
        notify(`Comment marked ${status}.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `comments/${commentId}`);
      }
    },
    [notify]
  );

  const saveContentItem = useCallback(
    async (
      item: Partial<ContentItem> & {
        title: string;
        contentType: ContentItem['contentType'];
        universe: string;
        shortDescription: string;
      },
      status: PublicationStatus
    ): Promise<string> => {
      if (!user || !isStaff) {
        throw new Error('Staff privileges required.');
      }
      const effectiveStatus: PublicationStatus = isOwner
        ? status
        : status === 'published' || status === 'archived'
          ? 'pending'
          : status;
      const id = item.id ? sanitizeId(item.id) : sanitizeId(`${slugify(item.title)}_${Date.now().toString(36)}`);
      const existingLive = liveContent.find((c) => c.id === id);
      const cover = isSafeUrl(item.coverImage) ? item.coverImage! : '';
      const banner = isSafeUrl(item.bannerImage) ? item.bannerImage! : cover;

      const payload: Record<string, unknown> = {
        id,
        title: clampStr(item.title, 160),
        slug: slugify(item.slug || item.title),
        contentType: item.contentType,
        category: clampStr(item.category || item.contentType, 60),
        universe: clampStr(item.universe, 80),
        genre: clampStr(item.genre || 'Action', 80),
        coverImage: cover,
        bannerImage: banner,
        shortDescription: clampStr(item.shortDescription, 400),
        detailedDescription: clampStr(item.detailedDescription || item.shortDescription, 4000),
        releaseInfo: clampStr(item.releaseInfo || '', 120),
        releaseYear: Math.min(2100, Math.max(1900, Number(item.releaseYear) || 2026)),
        creator: clampStr(item.creator || 'ComicX-Manga Editorial', 160),
        tags: (item.tags || []).slice(0, 10),
        relatedCharacterIds: (item.relatedCharacterIds || []).slice(0, 20),
        relatedStoryIds: (item.relatedStoryIds || []).slice(0, 20),
        seriesStatus: item.seriesStatus || 'ongoing',
        publicationStatus: effectiveStatus,
        featuredRank: Math.min(1000, Math.max(0, Number(item.featuredRank) || 50)),
        viewsCount: Number(item.viewsCount) || 0,
        authorId: existingLive?.authorId || user.uid,
        isSample: false,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingLive) {
          await updateDoc(doc(db, 'content', id), payload);
        } else {
          await setDoc(doc(db, 'content', id), { ...payload, createdAt: serverTimestamp() });
        }
        await refreshCatalog();
        notify(
          effectiveStatus === 'published'
            ? 'Content published.'
            : effectiveStatus === 'pending'
              ? 'Submitted for owner approval.'
              : 'Draft saved.'
        );
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `content/${id}`);
      }
    },
    [user, isStaff, isOwner, liveContent, refreshCatalog, notify]
  );

  const deleteContentItem = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'content', id));
        setLiveContent((prev) => prev.filter((c) => c.id !== id));
        notify('Content removed from database.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `content/${id}`);
      }
    },
    [notify]
  );

  const saveChapterItem = useCallback(
    async (
      item: Partial<ChapterSummary> & {
        contentId: string;
        title: string;
        number: number;
        chapterType: ChapterSummary['chapterType'];
        quickSummary: string;
      },
      status: PublicationStatus
    ): Promise<string> => {
      if (!user || !isStaff) throw new Error('Staff privileges required.');
      const effectiveStatus: PublicationStatus = isOwner
        ? status
        : status === 'published' || status === 'archived'
          ? 'pending'
          : status;
      const id = item.id ? sanitizeId(item.id) : sanitizeId(`ch_${slugify(item.title).slice(0, 32)}_${Date.now().toString(36)}`);
      const existingLive = liveChapters.find((c) => c.id === id);

      const clampList = (list: string[] | undefined, maxItems: number) =>
        (list || [])
          .map((entry) => clampStr(entry, 195))
          .filter(Boolean)
          .slice(0, maxItems);

      const safeCover = item.coverImage && isSafeUrl(item.coverImage) ? item.coverImage.trim() : '';

      const payload: Record<string, unknown> = {
        id,
        contentId: sanitizeId(item.contentId),
        number: Math.max(0, Math.min(50000, Number(item.number) || 1)),
        volume: clampStr(item.volume || 'Vol. 1', 60),
        title: clampStr(item.title, 160),
        slug: slugify(item.slug || item.title),
        chapterType: item.chapterType,
        readingTimeMinutes: Math.min(180, Math.max(1, Number(item.readingTimeMinutes) || 3)),
        quickSummary: clampStr(item.quickSummary, 1600),
        detailedBody: clampStr(item.detailedBody || item.quickSummary, 12000),
        highlights: clampList(item.highlights, 12),
        relatedCharacterIds: clampList(item.relatedCharacterIds, 20),
        relatedArcIds: clampList(item.relatedArcIds, 12),
        publicationStatus: effectiveStatus,
        authorId: existingLive?.authorId || user.uid,
        likesCount: Number(item.likesCount) || 0,
        isSample: false,
        updatedAt: serverTimestamp(),
      };

      if (typeof item.partNumber === 'number' && item.partNumber >= 1) {
        payload.partNumber = Math.min(500, Math.round(item.partNumber));
      }
      if (item.partTitle) payload.partTitle = clampStr(item.partTitle, 160);
      if (item.characterId) payload.characterId = sanitizeId(item.characterId);
      if (item.storyCategory) payload.storyCategory = clampStr(item.storyCategory, 80);
      if (item.comicReferences) payload.comicReferences = clampList(item.comicReferences, 12);
      if (item.publicationYear) payload.publicationYear = clampStr(item.publicationYear, 80);
      if (item.universe) payload.universe = clampStr(item.universe, 80);
      if (item.continuity) payload.continuity = clampStr(item.continuity, 160);
      if (item.shortIntro) payload.shortIntro = clampStr(item.shortIntro, 800);
      if (safeCover) payload.coverImage = safeCover;
      if (item.coverImageAlt) payload.coverImageAlt = clampStr(item.coverImageAlt, 300);
      if (typeof item.coverImageWidth === 'number' && item.coverImageWidth >= 1) {
        payload.coverImageWidth = Math.min(10000, Math.round(item.coverImageWidth));
      }
      if (typeof item.coverImageHeight === 'number' && item.coverImageHeight >= 1) {
        payload.coverImageHeight = Math.min(10000, Math.round(item.coverImageHeight));
      }
      if (item.coverImageFit === 'cover' || item.coverImageFit === 'contain') {
        payload.coverImageFit = item.coverImageFit;
      }
      if (item.imagePlaceholderLabel) {
        payload.imagePlaceholderLabel = clampStr(item.imagePlaceholderLabel, 160);
      }
      if (item.importantEvents) payload.importantEvents = clampList(item.importantEvents, 15);
      if (item.charactersAppearing) {
        payload.charactersAppearing = clampList(item.charactersAppearing, 20);
      }
      if (item.revelations) payload.revelations = clampList(item.revelations, 12);
      if (item.endingSummary) payload.endingSummary = clampStr(item.endingSummary, 1600);
      if (item.nextChapterConnection) {
        payload.nextChapterConnection = clampStr(item.nextChapterConnection, 1000);
      }
      if (item.nextPartTitle) payload.nextPartTitle = clampStr(item.nextPartTitle, 160);

      try {
        if (existingLive) {
          await updateDoc(doc(db, 'chapters', id), payload);
        } else {
          await setDoc(doc(db, 'chapters', id), { ...payload, createdAt: serverTimestamp() });
        }
        await refreshCatalog();
        notify(
          effectiveStatus === 'published'
            ? 'Chapter published & saved to database.'
            : effectiveStatus === 'pending'
              ? 'Chapter submitted for approval.'
              : effectiveStatus === 'archived'
                ? 'Chapter unpublished.'
                : 'Chapter draft saved.'
        );
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `chapters/${id}`);
      }
    },
    [user, isStaff, isOwner, liveChapters, refreshCatalog, notify]
  );

  const setChapterStatus = useCallback(
    async (chapter: ChapterSummary, status: PublicationStatus) => {
      if (!user || !isStaff) throw new Error('Staff privileges required.');
      await saveChapterItem(chapter, status);
    },
    [user, isStaff, saveChapterItem]
  );

  const deleteChapterItem = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'chapters', id));
        setLiveChapters((prev) => prev.filter((c) => c.id !== id));
        notify('Chapter summary deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `chapters/${id}`);
      }
    },
    [notify]
  );

  const saveCharacterItem = useCallback(
    async (
      item: Partial<CharacterProfile> & { name: string; universe: string; originStory: string },
      status: PublicationStatus
    ): Promise<string> => {
      if (!user || !isStaff) throw new Error('Staff privileges required.');
      const effectiveStatus: PublicationStatus = isOwner
        ? status
        : status === 'published' || status === 'archived'
          ? 'pending'
          : status;
      const id = item.id ? sanitizeId(item.id) : sanitizeId(slugify(item.name));
      const existingLive = liveCharacters.find((c) => c.id === id);
      const portrait = isSafeUrl(item.portraitImage) ? item.portraitImage! : '';

      const payload: Record<string, unknown> = {
        id,
        name: clampStr(item.name, 120),
        slug: slugify(item.slug || item.name),
        aliases: (item.aliases || []).slice(0, 10),
        universe: clampStr(item.universe, 80),
        species: clampStr(item.species || 'Human', 80),
        firstAppearance: clampStr(item.firstAppearance || '', 160),
        portraitImage: portrait,
        bannerImage: isSafeUrl(item.bannerImage) ? item.bannerImage! : portrait,
        originStory: clampStr(item.originStory, 3000),
        biography: clampStr(item.biography || item.originStory, 4000),
        personality: clampStr(item.personality || '', 1500),
        powers: (item.powers || []).slice(0, 15),
        weaknesses: (item.weaknesses || []).slice(0, 10),
        enemies: (item.enemies || []).slice(0, 12),
        allies: (item.allies || []).slice(0, 12),
        teams: (item.teams || []).slice(0, 8),
        importantEvents: (item.importantEvents || []).slice(0, 12),
        relationships: (item.relationships || []).slice(0, 12),
        relatedContentIds: (item.relatedContentIds || []).slice(0, 20),
        roleLabel: clampStr(item.roleLabel || 'Character', 60),
        publicationStatus: effectiveStatus,
        authorId: existingLive?.authorId || user.uid,
        isSample: false,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingLive) {
          await updateDoc(doc(db, 'characters', id), payload);
        } else {
          await setDoc(doc(db, 'characters', id), { ...payload, createdAt: serverTimestamp() });
        }
        await refreshCatalog();
        notify(
          effectiveStatus === 'published'
            ? 'Character published.'
            : effectiveStatus === 'pending'
              ? 'Character submitted for approval.'
              : 'Character draft saved.'
        );
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `characters/${id}`);
      }
    },
    [user, isStaff, isOwner, liveCharacters, refreshCatalog, notify]
  );

  const deleteCharacterItem = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'characters', id));
        setLiveCharacters((prev) => prev.filter((c) => c.id !== id));
        notify('Character deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `characters/${id}`);
      }
    },
    [notify]
  );

  const saveStoryArcItem = useCallback(
    async (
      item: Partial<StoryArc> & { title: string; universe: string; description: string },
      status: PublicationStatus
    ): Promise<string> => {
      if (!user || !isStaff) throw new Error('Staff privileges required.');
      const effectiveStatus: PublicationStatus = isOwner
        ? status
        : status === 'published' || status === 'archived'
          ? 'pending'
          : status;
      const id = item.id ? sanitizeId(item.id) : sanitizeId(slugify(item.title));
      const existingLive = liveArcs.find((a) => a.id === id);

      const payload: Record<string, unknown> = {
        id,
        title: clampStr(item.title, 160),
        slug: slugify(item.slug || item.title),
        universe: clampStr(item.universe, 80),
        category: clampStr(item.category || 'Story Arc', 60),
        coverImage: isSafeUrl(item.coverImage) ? item.coverImage! : '',
        description: clampStr(item.description, 2000),
        beginningSummary: clampStr(item.beginningSummary || '', 1600),
        endingSummary: clampStr(item.endingSummary || '', 1600),
        importantCharacterIds: (item.importantCharacterIds || []).slice(0, 20),
        orderMode: item.orderMode || 'recommended',
        timelineItems: (item.timelineItems || []).slice(0, 20),
        publicationStatus: effectiveStatus,
        authorId: existingLive?.authorId || user.uid,
        isSample: false,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingLive) {
          await updateDoc(doc(db, 'storyArcs', id), payload);
        } else {
          await setDoc(doc(db, 'storyArcs', id), { ...payload, createdAt: serverTimestamp() });
        }
        await refreshCatalog();
        notify(
          effectiveStatus === 'published'
            ? 'Story arc published.'
            : effectiveStatus === 'pending'
              ? 'Story arc submitted for approval.'
              : 'Story arc draft saved.'
        );
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `storyArcs/${id}`);
      }
    },
    [user, isStaff, isOwner, liveArcs, refreshCatalog, notify]
  );

  const deleteStoryArcItem = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'storyArcs', id));
        setLiveArcs((prev) => prev.filter((a) => a.id !== id));
        notify('Story arc deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storyArcs/${id}`);
      }
    },
    [notify]
  );

  const addMediaAsset = useCallback(
    async (asset: {
      title: string;
      url: string;
      category: MediaAsset['category'];
      credit?: string;
      sourceNote?: string;
    }) => {
      if (!user || !isStaff) throw new Error('Staff privileges required.');
      if (!isSafeUrl(asset.url)) {
        notify('Image URL must start with https://, /assets/, or /src/assets/.');
        return;
      }
      const id = sanitizeId(`media_${Date.now().toString(36)}`);
      try {
        await setDoc(doc(db, 'media', id), {
          id,
          title: clampStr(asset.title, 120),
          url: asset.url.trim(),
          category: asset.category,
          credit: clampStr(asset.credit || '', 160),
          sourceNote: clampStr(asset.sourceNote || '', 240),
          uploadedBy: user.uid,
          createdAt: serverTimestamp(),
        });
        await refreshCatalog();
        notify('Media asset saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `media/${id}`);
      }
    },
    [user, isStaff, refreshCatalog, notify]
  );

  const deleteMediaAsset = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'media', id));
        setLiveMedia((prev) => prev.filter((m) => m.id !== id));
        notify('Media asset deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `media/${id}`);
      }
    },
    [notify]
  );

  const assignRole = useCallback(
    async (targetUid: string, role: 'owner' | 'editor', label: string) => {
      if (!user || !isOwner) return;
      const uid = sanitizeId(targetUid);
      if (!uid) return;
      try {
        await setDoc(doc(db, 'roles', uid), {
          uid,
          role,
          label: clampStr(label || role, 80),
          assignedBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await refreshRolesForOwner();
        notify(`Role ${role} assigned.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `roles/${uid}`);
      }
    },
    [user, isOwner, refreshRolesForOwner, notify]
  );

  const removeRole = useCallback(
    async (targetUid: string) => {
      try {
        await deleteDoc(doc(db, 'roles', targetUid));
        setRoles((prev) => prev.filter((r) => r.uid !== targetUid));
        notify('Role removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `roles/${targetUid}`);
      }
    },
    [notify]
  );

  const saveSiteSettings = useCallback(
    async (next: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>) => {
      if (!user || !isOwner) return;
      const payload = {
        siteName: clampStr(next.siteName || BRANDING.siteName, 80),
        tagline: clampStr(next.tagline || BRANDING.tagline, 160),
        logoUrl: isSafeUrl(next.logoUrl) ? next.logoUrl! : BRANDING.logoUrl,
        heroContentId: clampStr(next.heroContentId || '', 128),
        heroCharacterId: clampStr(next.heroCharacterId || '', 128),
        allowComments: Boolean(next.allowComments),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'settings', 'site_config'), payload);
        setSettings({ ...payload, updatedAt: new Date().toISOString() });
        notify('Website settings saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/site_config');
      }
    },
    [user, isOwner, notify]
  );

  const seedStarterCatalog = useCallback(async () => {
    if (!user || !isOwner) return;
    try {
      const batch = writeBatch(db);
      for (const item of SAMPLE_CONTENT.slice(0, 6)) {
        batch.set(doc(db, 'content', item.id), {
          ...item,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ch of SAMPLE_CHAPTERS.slice(0, 4)) {
        batch.set(doc(db, 'chapters', ch.id), {
          ...ch,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await refreshCatalog();
      notify('Starter catalog synced to Firestore database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'content');
    }
  }, [user, isOwner, refreshCatalog, notify]);

  const syncDoctorDoomPart01 = useCallback(async () => {
    if (!user || !isOwner) return;
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'content', DOCTOR_DOOM_PART_01_CONTENT.id), {
        ...DOCTOR_DOOM_PART_01_CONTENT,
        authorId: user.uid,
        isSample: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      for (const ch of DOCTOR_DOOM_PART_01_CHAPTERS) {
        batch.set(doc(db, 'chapters', ch.id), {
          ...ch,
          authorId: user.uid,
          isSample: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await refreshCatalog();
      notify('Doctor Doom Part 01 (8 chapters) saved to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'chapters');
    }
  }, [user, isOwner, refreshCatalog, notify]);

  const usingSampleFallback = liveContent.length === 0;

  return (
    <DataContext.Provider
      value={{
        content,
        chapters,
        characters,
        storyArcs,
        media,
        settings,
        bookmarks,
        likes,
        comments,
        roles,
        loading,
        usingSampleFallback,
        toast,
        notify,
        refreshCatalog,
        refreshCommentsFor,
        refreshAllCommentsForAdmin,
        refreshRolesForOwner,
        toggleBookmark,
        hasBookmark,
        recordReadingProgress,
        toggleLike,
        isChapterLiked,
        addComment,
        deleteComment,
        reportComment,
        moderateComment,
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
        assignRole,
        removeRole,
        saveSiteSettings,
        seedStarterCatalog,
        syncDoctorDoomPart01,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
