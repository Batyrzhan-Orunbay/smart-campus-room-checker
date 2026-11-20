# Smart Campus Room Availability Checker (Assignment #04)

One-page React + TypeScript (Vite, Tailwind) app. Pick room requirements (attendees, equipment),
choose one of the matching fictional rooms, and check whether a time interval is free.
Times are integer minutes after midnight (540 = 09:00). No login, payments, live APIs or database.

## Setup and run
```bash
npm ci            # reproducible install from package-lock.json
npm run dev        # http://localhost:5173
npm run build      # production build
npm run typecheck  # tsc --noEmit -p tsconfig.app.json
```

## Tests
| Command | What it runs | Needs |
|---|---|---|
| `npm test` | All unit + integration tests (`tests/unit/*.test.ts`) on Node's built-in runner | Node >= 22.18, no extra packages |
| `npm run check:lock` | Fails if `package.json` and `package-lock.json` disagree (so `npm ci` would refuse to install) | Node |
| `npm run test:ui` | UI behaviour test: builds the app and drives it in headless Chromium | `npm ci`, plus `playwright` + Chromium on the machine (not a project dependency). Without installed modules it stops with an error; `UI_TEST_FALLBACK_MODULES=<node_modules>` runs it against other modules and prints which versions were used |

The test files use Vitest syntax (`describe/it/expect`) through a small adapter in `tests/support/`.
Vitest itself is not a dependency: adding it is a dependency change that needs approval and must update
`package-lock.json` (`npm install -D vitest@2.1.9`), after which `npx vitest run` executes the same files.

Test files: `ac-regression.test.ts` (34 original Lesson #07 checks), `p09-regression.test.ts` (9 Practice #09 tests),
`filters.test.ts` (catalog, F1-F4), `validation.test.ts`, `integration.test.ts` (filters -> selection -> check, F5),
`tests/ui/ui-behavior.test.mjs` (5 browser checks).

## Rules
- AC1 0 <= start < end <= 1440, start strictly after the current time. AC2 max 120 minutes (120 ok, 121 rejected).
- AC3 blocked room rejected. AC4 overlaps rejected, touching endpoints allowed. AC5 booking data never mutated. AC6 clear, responsive feedback.
- F1 capacity >= attendees. F2 room has ALL selected equipment. F3 a blocked room is never reported available (it stays listed, marked "Blocked").
- F4 clear empty state when no room matches (check button disabled). F5 changing the room (directly or because a filter hid it) recomputes a shown result for the new room.

## Structure
```
src/data/rooms.ts            fictional catalog (5 rooms) + equipment labels
src/domain/rules.ts          constants (120, 1440, 1439)
src/domain/availability.ts   AC1-AC5 checkAvailability(), formatTime()
src/domain/validation.ts     parseMinutes(), validateForm(), parseAttendees()
src/domain/filters.ts        F1-F2 filterRooms(), nextSelection() (F4/F5)
src/domain/checkerState.ts   pure reducer for all page state (used by the UI and the integration tests)
src/components/*             presentation only: RoomFilters, RoomSelect, NumberField, ResultBanner, RoomDetails, Timeline
```

## Versions
- Initial version: git tag `a4-initial` (Assignment #03 final + Practice #09 tests).
- Final version: branch `main` (see `git log`).
