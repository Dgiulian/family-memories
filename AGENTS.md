# AGENTS.md

## Dev Commands
- `npm run dev` — Start dev server
- `npm run build` — Runs `tsc -b && vite build` (typecheck before build)
- `npm run lint` — ESLint with flat config
- `npm run preview` — Preview production build

## Project Notes
- **No test framework** — no Vitest, Jest, or testing library installed
- **verbatimModuleSyntax** enabled in tsconfig — use `import type { Foo }` for type-only imports, or the linter will error
- **Storage**: localforage (IndexedDB wrapper) for photo/memory persistence
- **Entry point**: `src/main.tsx` → `src/App.tsx`
- **React 19** with `react-jsx` JSX transform

## TypeScript
- `tsconfig.app.json` for app code (`src/`)
- `tsconfig.node.json` for Vite config (`vite.config.ts`)
- TypeScript ~6.0.2 (older, avoid newer syntax)

## Key Libraries
- framer-motion — animations
- @dnd-kit — drag-and-drop for photo reordering
- uuid — photo IDs
