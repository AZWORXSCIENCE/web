# Mission 12 — Web candidate (reserved)

Internal/draft implementation only, L0 / NOASSERTION. Scientific/security review PENDING, rights review DEFERRED. No deployment or license grant.

Check out visualization and web as sibling repositories at their Mission 12 candidate PR heads. First run npm ci && npm run build from visualization/candidate/mission12, then from this directory:

    npm ci
    npm run typecheck
    npm test
    npm run build
    npm run preview -- --strictPort

Preview binds to 127.0.0.1:4173 only. API adapter is in-process replay of fixed Mission 11 read-only contracts, not a live service. English/Indonesian key parity does not certify complete translation of all prose. Manual screen-reader/keyboard, rights, scientific and independent security reviews, and reference-device performance budget remain open; do not merge, publish or activate on automated evidence alone.

Optional local browser evidence: install Python Playwright and a compatible Chromium locally, set CHROMIUM_EXECUTABLE, run python tests/browser/smoke.py with the local preview server running. Run tests/browser/accessibility.py with AXE_SCRIPT pointing to a local axe-core 4.10.3 distribution. Browser logs are diagnostic, not certification.
