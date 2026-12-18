"use client";
import { useEffect, useRef, useState } from "react";

/* Pictures are small SVGs or images from any site the admin chooses, so next/image is not used.
   One that can't be loaded is replaced by a local drawing. */
export function Picture({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string>();
  useEffect(() => { // it may have failed before React started listening
    if (img.current?.complete && img.current.naturalWidth === 0) setFailed(src);
  }, [src]);
  return <img ref={img} src={failed === src ? "/images/placeholder.svg" : src} onError={() => setFailed(src)} alt={alt} loading="lazy" className={`object-contain ${className}`} />;
}
