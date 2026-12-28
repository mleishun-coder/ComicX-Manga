import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import { CommentsSection } from '../components/CommentsSection.tsx';
import { CONTENT_TYPE_SINGULAR, type AppRoute, type OrderMode } from '../types/domain.ts';

interface StoryArcDetailPageProps {
  id: string;
  navigate: (next: AppRoute) => void;
}

export function StoryArcDetailPage({ id, navigate }: StoryArcDetailPageProps) {
  const { storyArcs, characters } = useData();
  const arc = storyArcs.find((a) => a.id === id);
  const [orderMode, setOrderMode] = useState<OrderMode>(arc?.orderMode || 'recommended');

  const orderedTimeline = useMemo(() => {
    const items = [...(arc?.timelineItems || [])];
    return items.sort((a, b) => {
      if (orderMode === 'publication') return (a.publicationOrder || a.order) - (b.publicationOrder || b.order);
      if (orderMode === 'chronological') return (a.chronologicalOrder || a.order) - (b.chronologicalOrder || b.order);
      return (a.recommendedOrder || a.order) - (b.recommendedOrder || b.order);
    });
  }, [arc, orderMode]);

  if (!arc) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white mb-3">Story arc not found</h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'storyArcs' })}
          className="px-5 py-2.5 bg-[#e11d48] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Back to Story Arcs
        </button>
      </div>
    );
  }

  const keyChars = characters.filter((c) => (arc.importantCharacterIds || []).includes(c.id));

  return (
    <div>
      <section className="relative w-full min-h-[340px] flex items-end border-b border-[#1d1e30] overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={arc.coverImage}
            alt={arc.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-[#07070c]/82 to-[#07070c]/40" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-5 md:px-10 py-10">
          <button
            type="button"
            onClick={() => navigate({ page: 'storyArcs' })}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Story Arcs
          </button>
          <p className="text-xs text-[#a78bfa] font-medium mb-2">
            {arc.universe}
            {arc.category ? ` · ${arc.category}` : ''}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[0.98] tracking-tight mb-3">
            {arc.title}
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            {arc.description}
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-[#1d1e30]">
            <div>
              <h2 className="text-xs font-semibold text-[#e11d48] mb-2">Beginning</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {arc.beginningSummary || 'Sets the central conflict across connected issues.'}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold text-[#a78bfa] mb-2">Ending Outcome</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {arc.endingSummary || 'Reshapes the universe for subsequent chapters and movies.'}
              </p>
            </div>
          </div>

          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-3xl font-bold text-white">Timeline & Order</h2>
              <div className="inline-flex items-center gap-1 p-1 bg-[#101018] border border-[#222336] rounded-lg w-fit">
                {(
                  [
                    { key: 'recommended', label: 'Recommended' },
                    { key: 'chronological', label: 'In-Universe' },
                    { key: 'publication', label: 'Publication' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setOrderMode(m.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      orderMode === m.key
                        ? 'bg-[#7c3aed] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {orderedTimeline.length === 0 ? (
              <p className="text-sm text-zinc-500">No timeline entries added yet.</p>
            ) : (
              <ol className="divide-y divide-[#1e1f30] border-t border-b border-[#1e1f30]">
                {orderedTimeline.map((step, idx) => (
                  <li key={`${step.title}-${idx}`} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span className="font-mono text-sm text-[#e11d48] mt-0.5 tabular-nums w-6 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                          <span>{CONTENT_TYPE_SINGULAR[step.contentType]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{step.releaseYear}</span>
                        </div>
                        <h3 className="text-base font-semibold text-white mb-1">{step.title}</h3>
                        <p className="text-sm text-zinc-400">{step.note}</p>
                      </div>
                    </div>
                    {step.contentId && (
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'content', id: step.contentId! })}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open entry
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>

          <CommentsSection targetType="storyArc" targetId={arc.id} />
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <h3 className="font-display text-xl font-bold text-white">Important Characters</h3>
          {keyChars.length === 0 ? (
            <p className="text-xs text-zinc-500">No characters linked yet.</p>
          ) : (
            <div className="space-y-3">
              {keyChars.map((ch) => (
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
                    <p className="text-xs text-zinc-400 truncate">{ch.roleLabel || ch.universe}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
