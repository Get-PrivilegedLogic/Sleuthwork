import { getSolvedIds } from '../hooks/useChapterProgress';
import type { Chapter } from '../types/chapterTypes';
import type { ChapterProgress } from '../types/chapterTypes';

interface ChapterProgressBarProps {
    chapter: Chapter;
    progress: ChapterProgress | undefined;
    currentPuzzleIndex: number;
    onPuzzleClick?: (index: number) => void;
}

export default function ChapterProgressBar({
    chapter,
    progress,
    currentPuzzleIndex,
    onPuzzleClick,
}: ChapterProgressBarProps) {
    const totalPuzzles = chapter.puzzles.length;
    const completedIds = new Set(progress?.completedPuzzleIds ?? []);

    const solvedIds = new Set(getSolvedIds(progress));

    return (
        <div className="w-full py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4 mb-3">
                <span className="text-sm font-semibold text-ink-soft">
                    Chapter progress
                </span>
                <span className="text-sm text-ink-soft">
                    {solvedIds.size} of {totalPuzzles} cases solved
                </span>
            </div>

            <div className="relative flex items-start gap-1">
                {/* Connecting line */}
                <div className="absolute left-0 right-0 top-4 -translate-y-1/2 h-0.5 bg-edge-quiet z-0" />

                {chapter.puzzles.map((puzzle, index) => {
                    const isCompleted = completedIds.has(puzzle.id);
                    const isCurrent = index === currentPuzzleIndex;
                    const isLocked = index > currentPuzzleIndex && !isCompleted;
                    const isFinale = index === totalPuzzles - 1;
                    const canClick = (isCompleted || isCurrent) && !!onPuzzleClick;

                    let nodeStyle = '';
                    if (solvedIds.has(puzzle.id)) {
                        nodeStyle = 'bg-green-700 border-green-500 text-white';
                    } else if (isCurrent) {
                        nodeStyle = 'bg-amber-400 border-amber-600 text-amber-950 ring-4 ring-amber-500/30';
                    } else {
                        nodeStyle = 'bg-slate-200 border-slate-400 text-slate-600 dark:bg-gray-800 dark:border-gray-500 dark:text-gray-300';
                    }

                    return (
                        <div key={puzzle.id} className="flex-1 min-w-0 flex flex-col items-center relative z-10">
                            <button
                                type="button"
                                onClick={() => canClick && onPuzzleClick(index)}
                                disabled={isLocked}
                                aria-label={`Case ${index + 1}: ${puzzle.title} — ${solvedIds.has(puzzle.id) ? 'Solved' : isCompleted ? 'Answer shown' : isCurrent ? 'Current' : 'Locked'}`}
                                className={`w-8 max-w-full aspect-square rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all shadow-md ${nodeStyle} ${canClick ? 'cursor-pointer hover:scale-110 active:scale-95 motion-reduce:transform-none' : isLocked ? 'cursor-not-allowed' : ''}`}
                            >
                                {solvedIds.has(puzzle.id) ? '✓' : isFinale ? '⚑' : index + 1}
                            </button>

                            {/* Label below node, where six of them fit */}
                            <span className={`mt-1 hidden text-xs font-semibold text-center leading-tight [@media(min-width:22em)]:block ${isCurrent ? 'text-story' : solvedIds.has(puzzle.id) ? 'text-done' : 'text-ink-soft'}`}>
                                {isFinale ? 'Finale' : `Case ${index + 1}`}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
