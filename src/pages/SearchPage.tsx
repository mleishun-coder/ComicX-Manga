import React, { useMemo, useState } from 'react';
import { History, Search, Trash2, X } from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { CONTENT_TYPE_SINGULAR, type AppRoute } from '../types/domain.ts';

interface SearchPageProps {
  initialQuery?: string;
  navigate: (next: AppRoute) => void;
}

const HISTORY_KEY = 'comicx_search_history_v1';

function loadHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6).map(String) : [];
  } catch {
    return [];
  }
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-[#e11d48]/30 text-white rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function SearchPage({ initialQuery = '', navigate }: SearchPageProps) {
  const { content, chapters, characters, storyArcs } = useData();
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState<'all' | 'content' | 'character' | 'chapter' | 'storyArc'>('all');
  const [universe, setUniverse] = useState('all');
  const [history, setHistory] = useState<string[]>(() => loadHistory());

  const saveTerm = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    const next = [clean, ...history.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const universes = useMemo(() => {
    const set = new Set<string>();
    content.forEach((c) => set.add(c.universe));
    characters.forEach((c) => set.add(c.universe));
    storyArcs.forEach((a) => set.add(a.universe));
    return ['all', ...Array.from(set).sort()];
  }, [content, characters, storyArcs]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: {
      id: string;
      kind: 'content' | 'character' | 'chapter' | 'storyArc';
      label: string;
      title: string;
      universe: string;
      snippet: string;
      route: AppRoute;
    }[] = [];

    if (scope === 'all' || scope === 'content') {
      content.forEach((c) => {
        if (universe !== 'all' && c.universe !== universe) return;
        const hay = `${c.title} ${c.universe} ${c.genre || ''} ${c.shortDescription} ${(c.tags || []).join(' ')}`.toLowerCase();
        if (!q || hay.includes(q)) {
          list.push({
            id: `c-${c.id}`,
            kind: 'content',
            label: CONTENT_TYPE_SINGULAR[c.contentType],
            title: c.title,
            universe: c.universe,
            snippet: c.shortDescription,
            route: { page: 'content', id: c.id },
          });
        }
      });
    }

    if (scope === 'all' || scope === 'character') {
      characters.forEach((ch) => {
        if (universe !== 'all' && ch.universe !== universe) return;
        const hay = `${ch.name} ${(ch.aliases || []).join(' ')} ${ch.universe} ${ch.originStory}`.toLowerCase();
        if (!q || hay.includes(q)) {
          list.push({
            id: `ch-${ch.id}`,
            kind: 'character',
            label: 'Character',
            title: ch.name,
            universe: ch.universe,
            snippet: ch.originStory,
            route: { page: 'character', id: ch.id },
          });
        }
      });
    }

    if (scope === 'all' || scope === 'chapter') {
      chapters.forEach((cp) => {
        const parent = content.find((c) => c.id === cp.contentId);
        const u = parent?.universe || 'Archive';
        if (universe !== 'all' && u !== universe) return;
        const hay = `${cp.title} ${cp.quickSummary} ${parent?.title || ''}`.toLowerCase();
        if (!q || hay.includes(q)) {
          list.push({
            id: `cp-${cp.id}`,
            kind: 'chapter',
            label: 'Summary',
            title: cp.title,
            universe: u,
            snippet: cp.quickSummary,
            route: { page: 'reader', chapterId: cp.id },
          });
        }
      });
    }

    if (scope === 'all' || scope === 'storyArc') {
      storyArcs.forEach((a) => {
        if (universe !== 'all' && a.universe !== universe) return;
        const hay = `${a.title} ${a.universe} ${a.description}`.toLowerCase();
        if (!q || hay.includes(q)) {
          list.push({
            id: `a-${a.id}`,
            kind: 'storyArc',
            label: 'Story Arc',
            title: a.title,
            universe: a.universe,
            snippet: a.description,
            route: { page: 'storyArc', id: a.id },
          });
        }
      });
    }

    return list;
  }, [query, scope, universe, content, characters, chapters, storyArcs]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 1) return [];
    return results.slice(0, 5);
  }, [query, results]);

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-12">
      <header className="mb-8">
        <p className="text-xs text-[#e11d48] mb-1">Global Search Engine</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-3">
          Search the Archive
        </h1>
        <p className="text-sm text-zinc-400">
          Find comics, manga, manhwa, anime, movies, characters, chapter summaries, and story arcs instantly.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveTerm(query);
        }}
        className="relative mb-6"
      >
        <Search className="w-5 h-5 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Doctor Doom, Secret Wars, Blood Eclipse, Spider-Man..."
          className="w-full bg-[#101018] border border-[#282940] focus:border-[#e11d48] rounded-xl pl-12 pr-12 py-4 text-base text-white placeholder:text-zinc-500 outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Instant suggestions dropdown */}
        {query.trim().length > 0 && suggestions.length > 0 && (
          <div className="mt-2 bg-[#0e0f18] border border-[#25263d] rounded-xl overflow-hidden">
            <div className="px-4 py-2 text-[11px] text-zinc-500 border-b border-[#1c1d2e]">
              Top suggestions
            </div>
            {suggestions.map((s) => (
              <button
                key={`sug-${s.id}`}
                type="button"
                onClick={() => {
                  saveTerm(s.title);
                  navigate(s.route);
                }}
                className="w-full text-left px-4 py-2.5 hover:bg-[#171829] flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="text-sm text-white truncate">
                  <Highlight text={s.title} query={query} />
                </span>
                <span className="text-xs text-zinc-400 shrink-0">{s.label}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#1d1e30]">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#101018] border border-[#1f2033] rounded-lg">
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'content', label: 'Series & Movies' },
              { value: 'character', label: 'Characters' },
              { value: 'chapter', label: 'Summaries' },
              { value: 'storyArc', label: 'Story Arcs' },
            ] as const
          ).map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setScope(t.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                scope === t.value
                  ? 'bg-[#e11d48] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={universe}
          onChange={(e) => setUniverse(e.target.value)}
          aria-label="Filter by universe"
          className="bg-[#101018] border border-[#24253a] rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          {universes.map((u) => (
            <option key={u} value={u}>
              {u === 'all' ? 'All Universes' : u}
            </option>
          ))}
        </select>
      </div>

      {/* Recent Search History */}
      {history.length > 0 && !query && (
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          <History className="w-3.5 h-3.5 text-zinc-500" />
          <span>Recent:</span>
          {history.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-md bg-[#11121e] hover:bg-[#1a1b2d] text-zinc-300 cursor-pointer"
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setHistory([]);
              try {
                localStorage.removeItem(HISTORY_KEY);
              } catch {
                // ignore
              }
            }}
            className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-300 ml-2 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>
      )}

      {/* Results */}
      <p className="text-xs text-zinc-500 mb-4 tabular-nums">
        {results.length} {results.length === 1 ? 'result' : 'results'}
      </p>

      {results.length === 0 ? (
        <div className="py-16 text-center bg-[#0e0f18] border border-[#1d1e30] rounded-xl">
          <p className="text-sm text-zinc-300 mb-1">No matches for “{query}”</p>
          <p className="text-xs text-zinc-500">Try a broader keyword or switch the universe filter.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                if (query.trim()) saveTerm(query.trim());
                navigate(r.route);
              }}
              className="w-full text-left py-5 px-2 hover:bg-[#101018] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                <span className="text-[#a78bfa] font-medium">{r.label}</span>
                <span aria-hidden="true">·</span>
                <span>{r.universe}</span>
              </div>
              <h2 className="text-base font-semibold text-white mb-1">
                <Highlight text={r.title} query={query} />
              </h2>
              <p className="text-sm text-zinc-400 line-clamp-2 max-w-3xl">
                <Highlight text={r.snippet} query={query} />
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
