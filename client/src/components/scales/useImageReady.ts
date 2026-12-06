import { useEffect, useState } from "react";
import { imageAspect } from "./imageAspect";

/** Module-level cache of already-decoded image URLs so preloaded next-step images
 *  render immediately on route transitions without a single blank frame. */
const decodedUrls = new Set<string>();

export function markImageDecoded(src: string) {
  if (src) decodedUrls.add(src);
}

/** Resolves once the bitmap is decoded and ready to paint.
 *  Keeping the skeleton until `decode()` finishes removes the white flash
 *  that appeared between the HTML box being painted and the WebP arriving. */
export function useImageReady(src: string) {
  const [ready, setReady] = useState(() => decodedUrls.has(src));
  useEffect(() => {
    if (decodedUrls.has(src)) {
      setReady(true);
      return;
    }
    let cancelled = false;
    setReady(false);
    const image = new Image();
    image.src = src;
    const settle = () => {
      decodedUrls.add(src);
      if (!cancelled) setReady(true);
    };
    if (image.complete && image.naturalWidth > 0) {
      settle();
    } else if (typeof image.decode === "function") {
      image.decode().then(settle, settle);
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
    if (!src || decodedUrls.has(src)) continue;
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    const mark = () => { decodedUrls.add(src); };
    if (image.complete && image.naturalWidth > 0) {
      mark();
    } else if (typeof image.decode === "function") {
      image.decode().then(mark, () => undefined);
    } else {
      image.addEventListener("load", mark, { once: true });
    }
  }
}

/** Aspect ratio of a known image, so a placeholder box can hold the exact
 *  space the bitmap will occupy and the layout never shifts. */
export function aspectStyle(src: string) {
  const ratio = imageAspect(src);
  return ratio ? { aspectRatio: String(ratio) } : undefined;
}