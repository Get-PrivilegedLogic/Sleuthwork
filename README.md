# Sleuthwork

Murder mysteries you solve with a logic grid. No guessing required, though nobody will stop you.

**Play it at [sleuthwork.app](https://sleuthwork.app)**

![The Sleuthwork home page: Detective Rook Pemberton on the deck of a cruise ship, with buttons for Story Mode and the Daily Case](docs/screenshots/home.webp)

## How it plays

Each case gives you suspects, weapons, locations and a handful of clues. Mark what you can rule out on the grid, confirm what is left, then name the culprit.

![A logic grid matching three suspects to three weapons, with some squares ruled out and one confirmed](docs/screenshots/logic-grid.webp)

- **Daily Case:** a new mystery every day with Detective Marlowe Finch.
- **Story Mode:** *Murder on the Utopia*, starring Detective Rook Pemberton. What you prove in one case becomes evidence in the next. Chapter 1 is playable and later chapters are in progress.
- **Case Archive:** past cases by month, with filters and your solve status.
- **Practice case:** a short walkthrough for anyone new to logic grids.

Every case works by keyboard, touch and mouse, in light and dark mode, with hints and best times. Progress is saved in your browser, so there is no account to create.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Tests:** Vitest and Testing Library
- **Hosting:** AWS S3 and CloudFront, with DNS in Route 53
- **CI/CD:** GitHub Actions deploys every push to `main`

## Development

```bash
npm install      # install dependencies
npm run dev      # start the dev server
npm test         # run the tests
npm run build    # type-check and build for production
```
