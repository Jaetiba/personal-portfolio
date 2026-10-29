"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { X } from "lucide-react";

/**
 * A screen you can click to enlarge. Thumbnail and enlarged view both use the
 * original file untouched (`unoptimized`), so the lightbox shows full resolution.
 */
export function ZoomImage({
  src,
  alt,
  sizes,
  className = "",
  cover = false,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
  /** Fixed 4:3 thumbnail filled edge to edge, for grids; the enlarged view is unchanged. */
  cover?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className={`group relative block w-full cursor-zoom-in border border-burgundy text-left ${className}`}
      >
        {cover ? (
          <span className="relative block aspect-[4/3] w-full">
            <Image src={src} alt={alt} fill quality={90} sizes={sizes} unoptimized className="object-cover" />
          </span>
        ) : (
          <Image src={src} alt={alt} quality={90} sizes={sizes} unoptimized className="h-auto w-full" />
        )}
        <span className="pointer-events-none absolute right-2 bottom-2 bg-burgundy px-2 py-1 font-mono text-[0.625rem] text-cream">
          Click to enlarge
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[94svh] w-[min(96vw,1280px)] overflow-auto bg-paper p-0 backdrop:bg-black/80"
      >
        <form method="dialog" className="sticky top-0 z-10 flex justify-end bg-paper/90 p-2">
          <button
            type="submit"
            aria-label="Close enlarged image"
            className="flex size-11 cursor-pointer items-center justify-center text-ink"
          >
            <X aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
        </form>
        <Image src={src} alt={alt} quality={90} sizes="96vw" unoptimized className="h-auto w-full" />
      </dialog>
    </>
  );
}
