export type ContentType = 'comic' | 'manga' | 'manhwa' | 'anime' | 'movie';
export type SeriesStatus = 'ongoing' | 'completed' | 'upcoming' | 'limited';
export type PublicationStatus = 'draft' | 'pending' | 'published' | 'archived';
export type ChapterType = 'issue' | 'chapter' | 'episode' | 'act';
export type OrderMode = 'chronological' | 'publication' | 'recommended';
export type TargetType = 'content' | 'chapter' | 'character' | 'storyArc';
export type ListKind = 'bookmark' | 'reading_list' | 'favourite' | 'completed' | 'history';
export type CommentStatus = 'visible' | 'flagged' | 'hidden';
export type UserRole = 'reader' | 'editor' | 'owner';

export interface ContentItem {
  id: string;
  title: string;
  slug: string;
  contentType: ContentType;
  category?: string;
  universe: string;
  genre?: string;
  coverImage?: string;
  bannerImage?: string;
  shortDescription: string;
  detailedDescription?: string;
  releaseInfo?: string;
  releaseYear?: number;
  creator?: string;
  tags?: string[];
  relatedCharacterIds?: string[];
  relatedStoryIds?: string[];
  seriesStatus?: SeriesStatus;
  publicationStatus: PublicationStatus;
  featuredRank?: number;
  viewsCount?: number;
  authorId: string;
  isSample?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChapterSummary {
  id: string;
  contentId: string;
  number: number;
  volume?: string;
  partNumber?: number;
  partTitle?: string;
  characterId?: string;
  storyCategory?: string;
  comicReferences?: string[];
  publicationYear?: string;
  universe?: string;
  continuity?: string;
  title: string;
  slug?: string;
  chapterType: ChapterType;
  readingTimeMinutes?: number;
  shortIntro?: string;
  quickSummary: string;
  detailedBody?: string;
  coverImage?: string;
  coverImageAlt?: string;
  coverImageWidth?: number;
  coverImageHeight?: number;
  coverImageFit?: 'cover' | 'contain';
  imagePlaceholderLabel?: string;
  highlights?: string[];
  importantEvents?: string[];
  charactersAppearing?: string[];
  revelations?: string[];
  endingSummary?: string;
  nextChapterConnection?: string;
  nextPartTitle?: string;
  relatedCharacterIds?: string[];
  relatedArcIds?: string[];
  publicationStatus: PublicationStatus;
  authorId: string;
  likesCount?: number;
  isSample?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CharacterRelationship {
  targetId: string;
  targetName: string;
  relationType: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  relatedChapterId?: string;
}

export interface CharacterBiographySection {
  id: string;
  heading: string;
  body: string;
  image?: string;
  imageAlt?: string;
  aspectClass?: string;
  objectFit?: 'cover' | 'contain';
  width?: number;
  height?: number;
  maxWidthClass?: string;
  caption?: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  slug: string;
  aliases?: string[];
  universe: string;
  species?: string;
  firstAppearance?: string;
  portraitImage?: string;
  bannerImage?: string;
  identityImage?: string;
  identityImageAlt?: string;
  originStory: string;
  biography?: string;
  biographySections?: CharacterBiographySection[];
  personality?: string;
  powers?: string[];
  weaknesses?: string[];
  enemies?: string[];
  allies?: string[];
  teams?: string[];
  importantEvents?: string[];
  relationships?: CharacterRelationship[];
  relatedContentIds?: string[];
  roleLabel?: string;
  publicationStatus: PublicationStatus;
  authorId: string;
  isSample?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TimelineItem {
  order: number;
  publicationOrder: number;
  chronologicalOrder: number;
  recommendedOrder: number;
  title: string;
  releaseYear: string;
  contentType: ContentType;
  contentId?: string;
  note: string;
}

export interface StoryArc {
  id: string;
  title: string;
  slug: string;
  universe: string;
  category?: string;
  coverImage?: string;
  description: string;
  beginningSummary?: string;
  endingSummary?: string;
  importantCharacterIds?: string[];
  orderMode?: OrderMode;
  timelineItems?: TimelineItem[];
  publicationStatus: PublicationStatus;
  authorId: string;
  isSample?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Bookmark {
  id: string;
  userId: string;
  targetType: TargetType;
  targetId: string;
  targetTitle: string;
  targetImage?: string;
  listKind: ListKind;
  progressPercent?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LikeRecord {
  id: string;
  userId: string;
  chapterId: string;
  createdAt?: unknown;
}

export interface CommentItem {
  id: string;
  targetType: TargetType;
  targetId: string;
  userId: string;
  authorName: string;
  body: string;
  status: CommentStatus;
  reportCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  category: 'cover' | 'banner' | 'portrait' | 'editorial';
  credit?: string;
  sourceNote?: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  heroContentId?: string;
  heroCharacterId?: string;
  allowComments: boolean;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  favoriteUniverse?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  spoilerFilter?: boolean;
  digestEnabled?: boolean;
  updatedAt?: unknown;
}

export interface RoleAssignment {
  uid: string;
  role: 'owner' | 'editor';
  label?: string;
  assignedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'catalog'; category?: ContentType | 'all' }
  | { page: 'content'; id: string }
  | { page: 'reader'; chapterId: string }
  | { page: 'characters' }
  | { page: 'character'; id: string }
  | { page: 'storyArcs' }
  | { page: 'storyArc'; id: string }
  | { page: 'search'; initialQuery?: string }
  | { page: 'dashboard'; tab?: string }
  | { page: 'admin'; section?: string };

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  comic: 'Comics',
  manga: 'Manga',
  manhwa: 'Manhwa',
  anime: 'Anime',
  movie: 'Movies',
};

export const CONTENT_TYPE_SINGULAR: Record<ContentType, string> = {
  comic: 'Comic',
  manga: 'Manga',
  manhwa: 'Manhwa',
  anime: 'Anime',
  movie: 'Movie',
};
