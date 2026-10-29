# Software

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-spyc4b37)


## Assignment #03 notes

Smart Campus Room Availability Checker - one page, fictional data, no login/backend/database.
- `src/availability.ts` - pure availability rules (AC1-AC5) and input parsing
- `tests/run-checks.sh` - runs the logic checks with Node >= 22.18 (no install needed)
- v1 -> final changes are listed in the report (issue log).

## Practice #09 notes

- `npm test` runs the Lesson #07 checks (`tests/run-checks.sh`) and the Practice #09 regression tests (`tests/run-regression.sh`, node:test).
- Both scripts need Node >= 22.18 and no `npm install`.
- Git history: baseline -> controlled BUG-A / BUG-B branches -> one-change fixes -> merge.
