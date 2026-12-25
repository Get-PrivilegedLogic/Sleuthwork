import { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import { ThemeProvider } from './context/ThemeContext';
import { useScrollPosition } from './hooks/usePageArrival';
import { lazyPage } from './utils/lazyPage';

const loadPage = {
  daily: () => import('./pages/DailyPuzzlePage'),
  puzzle: () => import('./pages/PuzzlePage'),
  story: () => import('./pages/StoryModePage'),
  chapter: () => import('./pages/ChapterPage'),
  chapterPuzzle: () => import('./pages/ChapterPuzzlePage'),
  archive: () => import('./pages/PuzzleArchive'),
  notFound: () => import('./pages/NotFoundPage'),
};

const DailyPuzzlePage = lazyPage(loadPage.daily);
const PuzzlePage = lazyPage(loadPage.puzzle);
const StoryModePage = lazyPage(loadPage.story);
const ChapterPage = lazyPage(loadPage.chapter);
const ChapterPuzzlePage = lazyPage(loadPage.chapterPuzzle);
const PuzzleArchive = lazyPage(loadPage.archive);
const NotFoundPage = lazyPage(loadPage.notFound);

const PREFETCH_DELAY_MS = 1000;

/** Fetches the other pages once this one has settled, so they open at once, even offline. */
function usePrefetchPages() {
  useEffect(() => {
    let timer: number | undefined;
    const prefetch = () => {
      timer = window.setTimeout(() => {
        // A failure here is harmless: the page is fetched again when it's opened
        Object.values(loadPage).forEach((load) => load().catch(() => {}));
      }, PREFETCH_DELAY_MS);
    };
    if (document.readyState === 'complete') prefetch();
    else window.addEventListener('load', prefetch, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', prefetch);
    };
  }, []);
}

function ScrollPosition() {
  useScrollPosition();
  return null;
}

function App() {
  usePrefetchPages();

  return (
    <ThemeProvider>
      <Router>
        <Suspense fallback={null}>
          <ScrollPosition />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/daily" element={<DailyPuzzlePage />} />
            <Route path="/daily/:date" element={<DailyPuzzlePage />} />
            <Route path="/puzzles" element={<PuzzleArchive />} />
            <Route path="/puzzle/:id" element={<PuzzlePage />} />
            <Route path="/story" element={<StoryModePage />} />
            <Route path="/story/:chapterId" element={<ChapterPage />} />
            <Route path="/story/:chapterId/:puzzleIndex" element={<ChapterPuzzlePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

export default App;
