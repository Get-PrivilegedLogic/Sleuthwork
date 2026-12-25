import { useState, type ReactNode } from 'react';

// Sized copies of the full artwork, listed in public/images/story-mode/README.md
const ART = '/images/story-mode/sized';
const WIDTHS = { square: [240, 480], wide: [720, 1344] };

const srcSet = (art: string, shape: keyof typeof WIDTHS, type: string) =>
  WIDTHS[shape].map((w) => `${ART}/${art}-${shape}-${w}.${type} ${w}w`).join(', ');

interface StoryArtProps {
  /** `rook`, `rook-face` or a chapter id. Only chapters come in `wide`. */
  art: string;
  shape: keyof typeof WIDTHS;
  /** How wide the picture is shown, so the browser can pick a file */
  sizes: string;
  alt?: string;
  /** Wait until the picture is near the screen before fetching it */
  lazy?: boolean;
  /** Shown instead when the picture can't load */
  fallback: ReactNode;
}

/** Story artwork that fills its container. */
export function StoryArt({ art, shape, sizes, alt = '', lazy = false, fallback }: StoryArtProps) {
  const [failedArt, setFailedArt] = useState<string | null>(null);
  if (failedArt === art) return <>{fallback}</>;

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={srcSet(art, shape, 'avif')} sizes={sizes} />
      <img
        // Keep loading above srcSet: React sets these in order, and the fetch can start at srcSet
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        sizes={sizes}
        srcSet={srcSet(art, shape, 'webp')}
        src={`${ART}/${art}-${shape}-${WIDTHS[shape][0]}.webp`}
        alt={alt}
        className="w-full h-full object-cover text-transparent"
        onError={() => setFailedArt(art)}
      />
    </picture>
  );
}
