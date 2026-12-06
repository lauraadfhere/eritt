"use client";

import { useRef } from "react";
import { Download, ExternalLink, Maximize } from "lucide-react";

// Document reader for PDFs (browser's built-in viewer), PowerPoint/Word via
// the Office web viewer, and Google Slides embeds — with a toolbar for
// fullscreen, download and opening in a new tab.
export function DocReader({ src, title, download, original, labels }: { src: string; title: string; download?: string; original?: string; labels: { fullscreen: string; download: string; open: string } }) {
  const frame = useRef<HTMLDivElement>(null);
  const btn = "inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-bold text-white transition hover:text-sun";
  return (
    <div ref={frame} className="flex flex-col bg-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <span className="truncate text-[13px] font-semibold text-white/80">{title}</span>
        <div className="flex items-center">
          <button type="button" className={btn} onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen())}>
            <Maximize className="size-4" aria-hidden />
            {labels.fullscreen}
          </button>
          {download && (
            <a className={btn} href={download} download>
              <Download className="size-4" aria-hidden />
              {labels.download}
            </a>
          )}
          <a className={btn} href={original ?? src} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-4" aria-hidden />
            {labels.open}
          </a>
        </div>
      </div>
      <iframe src={src} title={title} className="h-[78vh] w-full flex-1 bg-white" allowFullScreen />
    </div>
  );
}
