import type { NarrativeSegment } from '../types/chapterTypes';
import { StoryArt } from './StoryArt';

const THEMES = {
  teal: 'border-teal-600/40 bg-teal-50 text-teal-950 dark:bg-teal-950/60 dark:text-teal-50',
  amber: 'border-amber-600/40 bg-amber-50 text-amber-950 dark:bg-amber-950/60 dark:text-amber-50',
  slate: 'border-slate-500/40 bg-slate-100 text-slate-900 dark:bg-slate-900/60 dark:text-slate-100',
  red: 'border-red-600/40 bg-red-50 text-red-950 dark:bg-red-950/60 dark:text-red-50',
  indigo: 'border-indigo-600/40 bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-50',
};

export type NarrativeTheme = keyof typeof THEMES;

/** A passage of the story, with whoever is speaking. */
export default function NarrativePanel({ narrative, theme }: { narrative: NarrativeSegment; theme: NarrativeTheme }) {
  return (
    <div className={`my-6 animate-rise rounded-2xl border p-5 text-left md:p-6 ${THEMES[theme]}`}>
      {narrative.speakerName && (
        <div className="mb-3 flex items-center gap-3 font-bold">
          {narrative.speakerName === 'Rook Pemberton' && (
            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full">
              <StoryArt art="rook-face" shape="square" sizes="3rem" fallback={null} />
            </span>
          )}
          {narrative.speakerName}
        </div>
      )}
      <p className="max-w-[68ch] text-lg leading-relaxed">{narrative.text}</p>
    </div>
  );
}
