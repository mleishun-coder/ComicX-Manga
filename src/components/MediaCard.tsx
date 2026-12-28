import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { ASSETS } from '../config/branding.ts';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  zoomCrop?: boolean;
  loading?: 'eager' | 'lazy';
  width?: number;
  height?: number;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  zoomCrop,
  loading = 'lazy',
  width,
  height,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const shouldCrop = zoomCrop || src === ASSETS.comicMultiverse;

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161627] via-[#101018] to-[#1e1222] text-zinc-400 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 text-[#e11d48]/70 mb-2" />
        <span className="text-xs font-medium text-zinc-300 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${shouldCrop ? 'scale-[1.12]' : ''}`}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
    />
  );
}

interface ContentCardProps {
  title: string;
  subtitle?: string;
  meta: string[];
  image?: string;
  aspect?: 'poster' | 'landscape';
  onClick: () => void;
  actionLabel?: string;
  isSample?: boolean;
}

export function ContentCard({
  title,
  subtitle,
  meta,
  image,
  aspect = 'poster',
  onClick,
  isSample,
}: ContentCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left w-full flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e11d48] rounded-xl cursor-pointer"
    >
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-[#12121d] border border-[#232334] ${
          aspect === 'poster' ? 'aspect-[3/4]' : 'aspect-[16/10]'
        }`}
      >
        <SafeImage
          src={image}
          alt={title}
          fallbackTitle={title}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/85 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
        {isSample && (
          <span className="absolute bottom-2.5 left-3 text-[11px] font-medium tracking-wide text-zinc-300/90">
            Sample Archive
          </span>
        )}
      </div>

      <div className="pt-3 flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 truncate">
          {meta.map((entry, idx) => (
            <React.Fragment key={`${entry}-${idx}`}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className="truncate">{entry}</span>
            </React.Fragment>
          ))}
        </div>
        <h3 className="text-[15px] font-semibold text-zinc-100 group-hover:text-white transition-colors line-clamp-1">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </button>
  );
}
