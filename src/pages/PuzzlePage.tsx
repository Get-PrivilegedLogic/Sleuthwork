import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BackLink } from '../components/BackLink';
import { ButtonLink } from '../components/Button';
import { CaseBoard } from '../components/CaseBoard';
import { CaseMessage } from '../components/CaseMessage';
import { Layout } from '../components/Layout';
import { STORAGE_KEYS } from '../constants';
import { puzzles } from '../data/puzzles';
import type { GridCell, Puzzle } from '../types/puzzle';
import { toMarks } from '../utils/marks';
import { readCount, readJson, readString, writeString } from '../utils/storage';

function ClassicCase({ puzzle }: { puzzle: Puzzle }) {
  const gridKey = STORAGE_KEYS.GRID_STATE(puzzle.id);
  const bestKey = STORAGE_KEYS.BEST_TIME(puzzle.id);
  const [grid, setGrid] = useState(() => toMarks(readJson(gridKey)));
  const [bestTime] = useState(() => (readString(bestKey) === null ? null : readCount(bestKey)));

  const saveGrid = (next: Record<string, GridCell>) => {
    setGrid(next);
    writeString(gridKey, JSON.stringify(next));
  };

  const moreCases = <ButtonLink to="/puzzles">More cases</ButtonLink>;

  return (
    <Layout maxWidth="6xl" title={puzzle.title}>
      <BackLink to="/" className="mb-6">
        Back to Home
      </BackLink>
      <CaseBoard
        puzzle={puzzle}
        caseKey={puzzle.id}
        bestTime={bestTime}
        grid={grid}
        onGridChange={saveGrid}
        onSolved={(seconds) => {
          if (bestTime === null || seconds < bestTime) writeString(bestKey, String(seconds));
        }}
        afterSolved={
          <>
            <p className="mb-5 text-lg text-ink">Detective Finch is impressed.</p>
            {moreCases}
          </>
        }
        afterRevealed={
          <>
            <p className="mb-5 text-lg text-ink">This one doesn't count as solved.</p>
            {moreCases}
          </>
        }
      />
    </Layout>
  );
}

export default function PuzzlePage() {
  const { id } = useParams<{ id: string }>();
  const puzzle = puzzles.find((p) => p.id === id);
  if (!puzzle) {
    return (
      <CaseMessage title="Case not found" link={{ to: '/puzzles', label: 'Open the Case Archive' }}>
        There's no case at this address.
      </CaseMessage>
    );
  }
  return <ClassicCase key={puzzle.id} puzzle={puzzle} />;
}
