import React, { useEffect, useState } from 'react';
import { Flag, MessageSquare, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';
import { formatTimestamp } from '../lib/validation.ts';
import type { TargetType } from '../types/domain.ts';

interface CommentsSectionProps {
  targetType: TargetType;
  targetId: string;
}

export function CommentsSection({ targetType, targetId }: CommentsSectionProps) {
  const { user, isOwner, openAuthModal } = useAuth();
  const { comments, settings, refreshCommentsFor, addComment, deleteComment, reportComment } =
    useData();
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void refreshCommentsFor(targetType, targetId);
  }, [targetType, targetId, refreshCommentsFor]);

  const list = comments.filter(
    (c) => c.targetType === targetType && c.targetId === targetId && c.status !== 'hidden'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      await addComment(targetType, targetId, body);
      setBody('');
    } finally {
      setSubmitting(false);
    }
  };

  if (!settings.allowComments) {
    return (
      <section className="pt-10 border-t border-[#1e1f30]">
        <h2 className="font-display text-2xl font-bold text-white mb-2">Discussion</h2>
        <p className="text-sm text-zinc-500">Comments are currently paused by site administration.</p>
      </section>
    );
  }

  return (
    <section className="pt-10 border-t border-[#1e1f30]">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-[#e11d48]" />
          Discussion
          <span className="text-sm font-sans font-normal text-zinc-500 tabular-nums">
            ({list.length})
          </span>
        </h2>
      </div>

      {user ? (
        <form onSubmit={(e) => void handleSubmit(e)} className="mb-8 space-y-3">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={1500}
            rows={3}
            placeholder="Share a story insight, theory, or reading recommendation..."
            className="w-full bg-[#101018] border border-[#24253a] focus:border-[#7c3aed] rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 resize-y outline-none transition-colors"
          />
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-zinc-500 tabular-nums">{body.length} / 1500</span>
            <button
              type="submit"
              disabled={submitting || body.trim().length < 2}
              className="px-5 py-2 rounded-lg bg-[#e11d48] hover:bg-[#f43f5e] disabled:opacity-40 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-5 rounded-xl bg-[#101018] border border-[#222336] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-zinc-300">
            Sign in to join the conversation, leave theories, or flag inaccurate posts.
          </p>
          <button
            type="button"
            onClick={openAuthModal}
            className="px-4 py-2 rounded-lg bg-[#1d1e30] hover:bg-[#282942] border border-[#30324d] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In
          </button>
        </div>
      )}

      {list.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4">
          No comments yet. Start the discussion on this story.
        </p>
      ) : (
        <div className="divide-y divide-[#1d1e30]">
          {list.map((item) => (
            <article key={item.id} className="py-5 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">{item.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatTimestamp(item.createdAt)}</span>
                  {item.status === 'flagged' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-400">Under review</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {user && item.userId !== user.uid && (
                    <button
                      type="button"
                      onClick={() => void reportComment(item)}
                      className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-amber-400 transition-colors cursor-pointer"
                      title="Report comment"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Report
                    </button>
                  )}
                  {(isOwner || (user && item.userId === user.uid)) && (
                    <button
                      type="button"
                      onClick={() => void deleteComment(item.id)}
                      className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-[#f43f5e] transition-colors cursor-pointer"
                      title="Delete comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
