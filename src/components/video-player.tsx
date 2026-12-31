"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

const STEP = 5; // seconds, for the arrow keys
type Status = "paused" | "playing" | "ended" | "error";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const WORD: Record<Status, string | undefined> = { paused: "Play", playing: "Pause", ended: "Watch again", error: undefined };

/**
 * A film with its controls in a row underneath, so nothing ever covers the picture. It waits on its poster, never plays
 * by itself, and pauses when less than a quarter of it is on screen. Nothing is downloaded until it is played.
 *
 * Keyboard, while the player has focus: Space or K plays and pauses, the arrow keys move 5 seconds, F is full screen.
 */
export function VideoPlayer({
  src,
  poster,
  width,
  height,
  seconds,
  sound,
  label,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** The film's length, shown before it has loaded. */
  seconds: number;
  /** Whether the file has an audio track. Without one there is no mute button. */
  sound: boolean;
  /** Describes the film for people who can't see it. */
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const resume = useRef(false);
  const [status, setStatus] = useState<Status>("paused");
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(seconds);
  const [muted, setMuted] = useState(false);

  /** Moves the timeline now. The numbers only change when the second does. */
  const show = (at: number) => {
    const total = video.current?.duration || seconds;
    if (fill.current) fill.current.style.transform = `translateX(${(Math.min(1, at / total) - 1) * 100}%)`;
    setTime(Math.floor(at));
  };

  // Every frame while it plays: the browser's own timeupdate only comes about four times a second.
  useEffect(() => {
    // The cursor's word depends on this state, and the pointer may be standing still.
    window.dispatchEvent(new Event("cursor:recheck"));
    if (status !== "playing") return;
    let frame = requestAnimationFrame(function tick() {
      if (video.current) show(video.current.currentTime);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- show() only reads refs and a fixed length
  }, [status]);

  useEffect(() => {
    const el = video.current!;
    const io = new IntersectionObserver(([entry]) => entry.intersectionRatio < 0.25 && el.pause(), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const play = () => {
    // Rejects when a pause interrupts it, or when the file can't load, which the error event reports.
    video.current?.play().catch(() => {});
  };
  const toggle = () => {
    const el = video.current!;
    if (status === "error") return;
    if (el.paused || el.ended) play();
    else el.pause();
  };
  const retry = () => {
    setStatus("paused");
    video.current!.load();
    show(0);
    play();
  };

  const seek = (to: number) => {
    const el = video.current!;
    const at = Math.max(0, Math.min(length, to));
    if (el.readyState === 0) {
      // Not loaded yet: load it, then go there.
      el.addEventListener("loadedmetadata", () => (el.currentTime = at), { once: true });
      el.preload = "auto";
      el.load();
    } else el.currentTime = at;
    if (status === "ended" && at < length) setStatus("paused");
    show(at);
  };
  const seekToPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - box.left) / box.width) * length);
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (!resume.current) return;
    // Dropped at the very end: it is finished, not starting over.
    if (video.current!.currentTime >= length - 0.05) setStatus("ended");
    else play();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey || status === "error") return;
    const at = video.current!.currentTime;
    // Space on a button presses that button, as everywhere else.
    if (e.key === " " && (e.target as Element).closest("button")) return;
    const actions: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(at - STEP),
      ArrowRight: () => seek(at + STEP),
      f: () => void (document.fullscreenElement ? document.exitFullscreen() : root.current!.requestFullscreen?.().catch(() => {})),
    };
    const action = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!action || (e.repeat && !e.key.startsWith("Arrow"))) return;
    e.preventDefault();
    action();
  };

  const Icon = status === "playing" ? Pause : Play;
  const Sound = muted ? VolumeX : Volume2;

  return (
    <div
      ref={root}
      role="group"
      aria-label="Film player"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="video-player outline-none [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:bg-stone [&:fullscreen]:p-6"
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        width={width}
        height={height}
        preload="none"
        playsInline
        muted={muted}
        aria-label={label}
        data-cursor-word={WORD[status]}
        onClick={toggle}
        onPlay={() => setStatus("playing")}
        onPause={(e) => !e.currentTarget.ended && setStatus((s) => (s === "error" ? s : "paused"))}
        onEnded={(e) => {
          show(e.currentTarget.duration);
          setStatus("ended");
        }}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onError={() => setStatus("error")}
        className="block h-auto w-full cursor-pointer [:fullscreen>&]:max-h-[calc(100vh-7.5rem)] [:fullscreen>&]:object-contain"
        style={{ aspectRatio: `${width} / ${height}` }}
      />

      {status === "error" ? (
        <div role="alert" className="mt-4 flex min-h-11 items-center justify-between gap-4 text-[0.9375rem] text-ink">
          <p>The film couldn&rsquo;t load.</p>
          <button type="button" onClick={retry} className="min-h-11 shrink-0 cursor-pointer rounded-full bg-coal px-5 font-medium text-stone transition-colors duration-150 hover:bg-lime hover:text-coal">
            Try again
          </button>
        </div>
      ) : (
        <div data-dock-clear className="mt-4 flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-label={status === "ended" ? "Watch the film again" : status === "playing" ? "Pause the film" : "Play the film"}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-coal text-stone transition-colors duration-150 hover:bg-lime hover:text-coal"
          >
            <Icon aria-hidden className="size-4" strokeWidth={2} />
          </button>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Film timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(length)}
            aria-valuenow={time}
            aria-valuetext={`${clock(time)} of ${clock(length)}`}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              resume.current = status === "playing";
              video.current!.pause();
              seekToPointer(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && seekToPointer(e)}
            onPointerUp={release}
            onPointerCancel={release}
            className="group/line flex h-7 min-w-0 flex-1 cursor-pointer touch-none items-center rounded-full pointer-coarse:h-11"
          >
            <span className="block h-1 w-full overflow-hidden rounded-full bg-line transition-[height] duration-150 group-hover/line:h-2.5 group-active/line:h-2.5 motion-reduce:transition-none">
              <span ref={fill} className="block size-full rounded-full bg-coal" style={{ transform: "translateX(-100%)" }} />
            </span>
          </div>

          <p className="min-w-[4.25rem] shrink-0 text-right text-[0.9375rem] text-ink tabular-nums">{status === "ended" ? "Finished" : `${clock(length - time)} left`}</p>
          {sound && (
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Turn the sound on" : "Mute the film"}
              className="-ml-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-coal transition-colors duration-150 hover:bg-lime"
            >
              <Sound aria-hidden className="size-4" strokeWidth={2} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
