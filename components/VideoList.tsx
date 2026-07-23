"use client";

import { useEffect, useRef } from "react";
import type { Video } from "@/lib/queries";
import { toggleProgressAction } from "@/lib/actions";
import { toast } from "@/components/Toaster";

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number; target: YTPlayer }) => void;
          };
        },
      ) => YTPlayer;
      PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YTPlayer = {
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
  getIframe?: () => HTMLIFrameElement;
};

let apiPromise: Promise<void> | null = null;

function loadYoutubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });
  return apiPromise;
}

function posKey(youtubeId: string) {
  return `yt-pos:${youtubeId}`;
}

function YoutubeEmbed({
  video,
  lessonSlug,
  canTrackProgress,
  revalidate,
}: {
  video: Video;
  lessonSlug?: string;
  canTrackProgress?: boolean;
  revalidate?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!video.youtube_id || !hostRef.current) return;
    let cancelled = false;

    loadYoutubeApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT) return;

      const origin =
        typeof window !== "undefined" ? window.location.origin : "";

      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: video.youtube_id!,
        width: "100%",
        height: "100%",
        playerVars: {
          enablejsapi: 1,
          origin,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (e) => {
            const el = e.target.getIframe?.();
            if (el) {
              el.style.position = "absolute";
              el.style.inset = "0";
              el.style.width = "100%";
              el.style.height = "100%";
              el.style.border = "0";
            }
            try {
              const raw = localStorage.getItem(posKey(video.youtube_id!));
              const t = raw ? Number(raw) : 0;
              const dur = e.target.getDuration();
              if (t > 5 && dur > 0 && t < dur - 5) {
                e.target.seekTo(t, true);
              }
            } catch {
              /* ignore */
            }
          },
          onStateChange: (e) => {
            const YT = window.YT!;
            if (e.data === YT.PlayerState.ENDED) {
              try {
                localStorage.removeItem(posKey(video.youtube_id!));
              } catch {
                /* ignore */
              }
              if (
                canTrackProgress &&
                lessonSlug &&
                !completedRef.current
              ) {
                completedRef.current = true;
                void toggleProgressAction(lessonSlug, true, revalidate).then(
                  (res) => {
                    if (res.ok) {
                      toast("Vídeo concluído — aula marcada!", "success");
                    }
                  },
                );
              }
            }
            if (
              e.data === YT.PlayerState.PLAYING ||
              e.data === YT.PlayerState.PAUSED
            ) {
              try {
                const t = e.target.getCurrentTime();
                if (t > 0) localStorage.setItem(posKey(video.youtube_id!), String(Math.floor(t)));
              } catch {
                /* ignore */
              }
            }
            if (e.data === YT.PlayerState.PLAYING) {
              if (intervalRef.current) clearInterval(intervalRef.current);
              intervalRef.current = setInterval(() => {
                try {
                  const t = e.target.getCurrentTime();
                  if (t > 0)
                    localStorage.setItem(
                      posKey(video.youtube_id!),
                      String(Math.floor(t)),
                    );
                } catch {
                  /* ignore */
                }
              }, 5000);
            } else if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
      try {
        playerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
    };
  }, [video.youtube_id, lessonSlug, canTrackProgress, revalidate]);

  return (
    <figure style={{ margin: 0 }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "56.25%",
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid var(--border)",
          background: "#000",
        }}
      >
        <div
          ref={hostRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
        />
      </div>
      <figcaption
        className="muted"
        style={{ fontSize: "0.85rem", marginTop: 6 }}
      >
        {video.title}
      </figcaption>
    </figure>
  );
}

export default function VideoList({
  videos,
  lessonSlug,
  canTrackProgress,
  revalidate,
}: {
  videos: Video[];
  lessonSlug?: string;
  canTrackProgress?: boolean;
  revalidate?: string;
}) {
  if (!videos.length) {
    return (
      <p className="muted" style={{ fontSize: "0.9rem" }}>
        Nenhum vídeo cadastrado ainda para esta aula.
      </p>
    );
  }

  const embeds = videos.filter((v) => v.kind === "video" && v.youtube_id);
  const links = videos.filter((v) => !(v.kind === "video" && v.youtube_id));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {embeds.map((v) => (
        <YoutubeEmbed
          key={v.id}
          video={v}
          lessonSlug={lessonSlug}
          canTrackProgress={canTrackProgress}
          revalidate={revalidate}
        />
      ))}

      {links.length > 0 && (
        <div>
          <p className="muted" style={{ fontSize: "0.85rem", marginBottom: 8 }}>
            Sugestões de vídeo (abrem no YouTube):
          </p>
          <div style={{ display: "grid", gap: 8 }}>
            {links.map((v) => (
              <a
                key={v.id}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card"
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <span style={{ fontSize: "1.3rem" }}>
                  {v.kind === "channel"
                    ? "📺"
                    : v.kind === "playlist"
                      ? "🗂️"
                      : "🔎"}
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600, display: "block" }}>
                    {v.title}
                  </span>
                  {v.teacher && (
                    <span className="muted" style={{ fontSize: "0.82rem" }}>
                      {v.teacher}
                    </span>
                  )}
                </span>
                <span className="muted">↗</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
