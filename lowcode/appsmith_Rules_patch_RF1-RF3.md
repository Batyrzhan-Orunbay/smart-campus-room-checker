# Proposed patch for the Appsmith app (NOT yet applied or tested in Appsmith)

The code-based review findings RF1-RF3 also exist in the low-code `Rules.check()` (same logic, confirmed by
code inspection). To bring the low-code app in line with the code-based a6-final, replace the duration line
and add the end-of-day rule:

```js
const dt = String(durText ?? "").trim();
if (!/^\d+$/.test(dt)) return { available: false, reason: "invalid_input", msg: "Enter the duration as whole minutes." }; // RF1, RF2
const d = Number(dt);
// ... after the 1-120 check:
if (s + d > 1440) return { available: false, reason: "invalid_duration", msg: "The booking must end by 24:00." };      // RF3
```
RF4 (room blocked in data) does not apply: the low-code app has only the switch and one room.
After applying: rerun C1-C9 plus `11:30 / 1e2`, `11:30 / (spaces)` and `23:30 / 60` and record screenshots.
