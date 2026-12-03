import { useEffect, useState } from "react";
import { imageAspect } from "./imageAspect";

/** Resolves once the bitmap is decoded and ready to paint.
 *  Keeping the skeleton until `decode()` finishes removes the white flash
 *  that appeared between the HTML box being painted and the WebP arriving. */
export function useImageReady(src: string) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    const image = new Image();
    image.src = src;
    const settle = () => { if (!cancelled) setReady(true); };
    if (typeof image.decode === "function") {
      image.decode().then(settle, settle);
    } else if (image.complete) {
      settle();
    } else {
      image.addEventListener("load", settle);
      image.addEventListener("error", settle);
    }
    return () => {
      cancelled = true;
      image.removeEventListener("load", settle);
      image.removeEventListener("error", settle);
    };
  }, [src]);
  return ready;
}

/** Warm the browser cache for images that the next question will need,
 *  so moving from Question 1 to 2 (or 2 to 3) never starts from a blank box. */
export function preloadImages(sources: string[]) {
  for (const src of sources) {
    if (!src) continue;
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    if (typeof image.decode === "function") image.decode().catch(() => undefined);
  }
}

/** Aspect ratio of a known image, so a placeholder box can hold the exact
 *  space the bitmap will occupy and the layout never shifts. */
export function aspectStyle(src: string) {
  const ratio = imageAspect(src);
  return ratio ? { aspectRatio: String(ratio) } : undefined;
}