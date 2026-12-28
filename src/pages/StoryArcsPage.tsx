import React from 'react';
import { GitBranch, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext.tsx';
import { SafeImage } from '../components/MediaCard.tsx';
import type { AppRoute } from '../types/domain.ts';

interface StoryArcsPageProps {
  navigate: (next: AppRoute) => void;
}

export function StoryArcsPage({ navigate }: StoryArcsPageProps) {
  const { storyArcs } = useData();

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12">
      <header className="mb-10">
        <p className="text-xs text-[#a78bfa] mb-1">Reading Paths & Movie Timelines</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-3">
          Story Arcs & Timelines
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          Follow major events in recommended reading order, in-universe chronological order, or original publication order—with clear beginning and ending explanations.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {storyArcs.map((arc) => (
          <button
            key={arc.id}
            type="button"
            onClick={() => navigate({ page: 'storyArc', id: arc.id })}
            className="group text-left bg-[#0e0f18] border border-[#202136] hover:border-[#7c3aed]/60 rounded-xl overflow-hidden transition-colors flex flex-col cursor-pointer"
          >
            <div className="aspect-[16/9] overflow-hidden relative">
              <SafeImage
                src={arc.coverImage}
                alt={arc.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f18] via-transparent to-transparent" />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-[#a78bfa] mb-2">
                <GitBranch className="w-3.5 h-3.5" />
                <span>{arc.universe}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{arc.timelineItems?.length || 0} steps</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-white mb-2">
                {arc.title}
              </h2>
              <p className="text-sm text-zinc-400 line-clamp-3 leading-relaxed mb-5 flex-1">
                {arc.description}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 group-hover:text-white">
                Explore timeline
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
