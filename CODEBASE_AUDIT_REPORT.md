# OpenLearning — Codebase Audit Report

Date: 2026-12-22
Branch: `fix-voice-tutor-context`
Scope: full-stack audit of `backend/` (Node/Express), `engine/` (Python/FastAPI), `frontend/` (React/Vite/TS)

## A. Executive Summary

OpenLearning is a three-service app: a Node/Express backend (auth, AI content generation, Google Calendar sync), a Python/FastAPI "engine" (roadmap generation via web scraping + LLMs), and a React/Vite frontend. The codebase is functional and the core user journeys (sign up, generate a roadmap, study a topic, quiz/flashcards/chat, schedule sync) work, but the audit found a cluster of **critical security gaps**, all stemming from one root cause: almost nothing enforced authentication server-side. The frontend gated routes client-side, but every backend AI route and both engine endpoints accepted anonymous requests.

**Most important fixes made:**
- Every billed AI endpoint (6 backend routes + 2 engine routes) now requires a valid Supabase session token, server-side.
- The engine's `/api/extract-course` had an unauthenticated SSRF hole (scrape-any-URL with a headless browser, including cloud metadata / internal IPs) — now blocked.
- A dead, fully unauthenticated WebSocket proxy to the Gemini Live API (unlimited free use of a paid key) was found unused by any client and removed outright.
- The Google Calendar OAuth flow had an unsigned `state` parameter that let an attacker bind their own Google refresh_token to a victim's account — now HMAC-signed, plus the access token no longer travels in a URL.
- Assorted correctness bugs (session refresh_token never stored, a few dead/broken UI controls, calendar-event partial-failure handling, a stale-closure keyboard listener) were fixed.
- Confirmed-dead code (unused Prisma scaffolding, 4 unused UI components, a duplicate image, an unfinished notifications feature) was removed.

**Remaining risks** (see Section I): the engine's `/api/extract-course` SSRF guard resolves DNS once up front, not per-redirect-hop; the in-memory OAuth ticket store doesn't survive a restart or scale past one instance; a handful of pre-existing low-severity findings (CORS wildcard, duplicate `BACKEND_URL` declarations, two parallel quiz implementations) were documented but intentionally left alone as out-of-scope-for-a-bug-fix UX/architecture decisions.

## B. Architecture Assessment

**Existing architecture:**
- `backend/` — single-file Express 5 app (`server.js`, ~770 lines). Supabase for auth + Postgres (REST client, no raw SQL). Calls Groq/Gemini/an undocumented third-party LLM proxy (`insights-ai.info`)/ElevenLabs directly. Google Calendar sync via a second, server-held OAuth client.
- `engine/` — FastAPI service, called **directly from the browser** (not proxied through the backend). Scrapes URLs with a headless browser (Crawl4AI) or a raw HTTP fallback, then uses an LLM to turn scraped/topic content into a structured roadmap, then enriches it with YouTube video links.
- `frontend/` — Vite + React + TypeScript (mixed with legacy `.jsx`), Supabase client-side auth, React Router with (now) lazy-loaded routes.

**Architectural weaknesses found:**
- No shared auth layer between the two backend services — the Node backend and the Python engine each needed their own auth story, and only one of them (now both) had it.
- Backend is a single 770-line file with no router modules; acceptable at this size but will not scale past a handful more endpoints without splitting.
- Frontend route-gating (`ProtectedRoute`) only checks `localStorage.getItem('token')` presence, not validity — purely cosmetic; the real enforcement now lives server-side where it belongs.
- Dead/vestigial Prisma scaffolding implied a data model that was never actually used (the app talks to Postgres exclusively through Supabase's REST client).

**Changes made:** see Section D/H. No wholesale rewrites — fixes were applied in place, in the existing file/module structure.

**Recommended future improvements (not done, out of scope for a bug-fix pass):**
- Split `backend/server.js` into route modules once it grows further.
- Replace the in-memory OAuth ticket Map with a DB-backed or Redis-backed store before running more than one backend instance.
- Consolidate the 7 duplicate `BACKEND_URL` constants and the 4 duplicated "fetch with AbortController + 60s timeout" blocks in frontend AI components into one shared hook.
- Decide whether `Mcq.jsx` (client-only quiz) and `QuizGenerator.jsx` (AI-backed quiz) are both meant to exist long-term — they currently overlap in purpose with no shared code.

## C. Issues Discovered & Fixed

| # | Issue | File(s) | Severity | Why it mattered | Fix | Verified |
|---|---|---|---|---|---|---|
| 1 | Engine endpoints (`/api/generate-roadmap`, `/api/extract-course`) had zero authentication | `engine/main.py` | Critical | Anyone could run up billed LLM/scraping costs | Added `require_user` dependency validating the Supabase bearer token against Supabase's `/auth/v1/user`; fails closed if unconfigured | Syntax-checked; logic exercised via standalone script (see Outstanding) |
| 2 | SSRF in `/api/extract-course` — scrapes any user-supplied URL with a headless, JS-executing browser | `engine/services/extractor.py` | Critical | Could reach internal services / cloud metadata (`169.254.169.254`) from the engine's network | Added `_assert_safe_url`: resolves hostname, blocks private/loopback/link-local/reserved/multicast IPs and non-http(s) schemes | Standalone logic test passed (6/6 blocked, 1/1 allowed) |
| 3 | All 6 backend AI routes (`/api/chat`, quiz, flashcards, interview-questions, study-guide, voice-chat) unauthenticated | `backend/server.js` | Critical | Unlimited anonymous use of billed Gemini/Groq/ElevenLabs calls | Applied existing `requireSupabaseUser` middleware to all 6; frontend now sends the user's bearer token on every call | `backend/server.test.js` — 7/7 pass |
| 4 | `/live-proxy` WebSocket proxy to Gemini Live API had no authentication at all | `backend/server.js` | Critical | Unlimited free use of a paid Gemini Live key | Confirmed via repo-wide grep that **no frontend code calls this endpoint** — removed the dead feature entirely (simplest fix: delete the attack surface) | `node -c` syntax check; full test suite still passes |
| 5 | OAuth `state` param (Google Calendar connect) unsigned | `backend/server.js` | High | Attacker could forge `state` to bind their own refresh_token to a victim's `user_id`, hijacking the victim's calendar sync | HMAC-SHA256 sign/verify `state` using the existing `Client_Secret` | `node -c`; manual code review of sign/verify symmetry |
| 6 | Supabase access token passed via `?access_token=` query string on a GET redirect | `backend/server.js`, `frontend/src/pages/Schedule.jsx` | Medium | Tokens land in browser history / server access logs / Referer headers | Added a short-lived, one-time server-minted "ticket" endpoint; the real token is exchanged for a ticket via POST+header before the GET redirect | Manual review; existing auth test suite unaffected |
| 7 | Open redirect via unchecked `return_to` query param | `backend/server.js` | Medium | Attacker-controlled redirect target after OAuth callback | `isAllowedReturnTo` now requires same-origin as `FRONTEND_URL` | Manual review |
| 8 | `multer` upload had no file-size limit; no outbound `axios` timeouts anywhere | `backend/server.js` | High | Unbounded memory use per upload (DoS); a hanging upstream could hold requests open indefinitely | Added `limits: { fileSize: 15MB }`; created a shared `axiosClient` with a 20s timeout, used for every outbound call | `node -c`; test suite passes |
| 9 | STRICT-tutor system prompt duplicated verbatim across 3 call sites (already bit the team once — see commit `0c62099`) | `backend/server.js` | Medium | Future prompt edits silently drift out of sync between copies | Extracted to one `buildStrictTutorPrompt()` function | Manual review; one copy was deleted outright with the WS proxy removal |
| 10 | `/api/calendar/events` aborted on first failure, no partial-success reporting | `backend/server.js` | Medium | Client couldn't tell how many events were already created before a failure, risking duplicate resubmission | Switched to `Promise.allSettled`; response now reports `created` and `failed` counts | Manual review |
| 11 | `/auth/signup`, `/auth/login`, `/auth/oauth/:provider` had no try/catch | `backend/server.js` | Low | Bypassed the app's own JSON error contract on unexpected throws | Wrapped in try/catch with sanitized error responses | `node -c`; test suite passes |
| 12 | Voice-chat error handler leaked raw upstream vendor error bodies to the client | `backend/server.js` | Low | Minor info disclosure, inconsistent with every other route | Log server-side only; return a generic message to the client | Manual review |
| 13 | `supabaseAdmin` silently fell back to the anon key if `SUPABASE_SERVICE_ROLE_KEY` was missing | `backend/server.js` | Low | Calendar token storage would fail RLS checks with an opaque error instead of a clear boot-time warning | Added a loud `console.error` at startup when the var is missing | Manual review |
| 14 | `learningStorage.ts` always used the access_token as a stand-in refresh_token (nothing ever stored a real one) | `frontend/src/lib/learningStorage.ts` (fallback logic unchanged — root cause fixed upstream), `App.tsx`, `SignIn.jsx`, `SignUp.jsx` | Medium | Session silently breaks on token expiry (~1h) until manual re-login | `OAuthHashHandler` now captures `refresh_token` from the OAuth redirect hash and calls `supabase.auth.setSession()`; `SignIn`/`SignUp` now store the real `refresh_token` from the Supabase response | `tsc -b && vite build` passes |
| 15 | `VoiceTutor.jsx` crashed on malformed `localStorage['current_topic']` | `frontend/src/components/VoiceTutor.jsx` | Medium | Uncaught `JSON.parse` exception crashes the Voice Tutor modal on render | Wrapped in try/catch, matching the pattern used everywhere else in the codebase | Build passes |
| 16 | SignIn's Facebook OAuth button was wired to a provider never in its provider map | `frontend/src/pages/SignIn.jsx` | Low | Button always resolved to "provider not enabled" | Added `facebook: 'facebook'` to `OAUTH_PROVIDERS`, matching `SignUp.jsx` | Build passes |
| 17 | Landing-page hero CTAs ("Start Learning" / "View Protocol") had no `onClick` | `frontend/src/components/SplineSceneBasic.tsx` | Low | Dead buttons on the public homepage | Wired both to `navigate('/signup')`, consistent with the rest of the landing page | Build passes |
| 18 | Flashcards keyboard-navigation `useEffect` had no dependency array — re-subscribed the `keydown` listener on every render | `frontend/src/components/Flashcards.jsx` | Low | Unnecessary listener churn on every state update | Memoized `goToNext`/`goToPrev` with `useCallback` (functional state updates, no stale closures) and gave the effect a real dependency array | Build passes |
| 19 | `InterviewQuestions.jsx`'s `loadQuestions` `useCallback` didn't list `isDSA` as a dependency despite using it | `frontend/src/components/InterviewQuestions.jsx` | Low | Toggling the DSA flag without changing the topic wouldn't regenerate questions with the new flag | Added `isDSA` to the dependency array | ESLint clean; build passes |
| 20 | Sidebar had a half-built "notifications" feature — state + mock data + click-outside handler with no bell icon or dropdown ever rendering it | `frontend/src/components/Sidebar.jsx` | Low | Dead code, confirmed zero UI surface | Removed `showNotifications`, `notifRef`, the mock `notifications` array, and the now-pointless click-outside effect | ESLint clean |
| 21 | `ChoosePath.jsx` had a `showLinkInput` state that was written but never read (actual UI gating used `selectedPath` instead) | `frontend/src/pages/ChoosePath.jsx` | Low | Dead state, confirmed via grep | Removed the state and its two setter calls | ESLint clean |
| 22 | Lazy-loaded routes had no error boundary | `frontend/src/App.tsx` | Medium | A failed chunk load (stale tab after a deploy) white-screens the app on an unhandled rejection | Added a `RouteErrorBoundary` class component around the route `<Suspense>` with a reload prompt | Build passes |
| 23 | `jspdf`/`html2canvas`-based certificate generator was statically imported into `Dashboard.jsx`/`VideoPlayer.jsx`, shipping 387KB to every visitor regardless of use | `frontend/src/pages/Dashboard.jsx`, `VideoPlayer.jsx` | Low (perf) | Unnecessary bundle weight on two of the most-visited pages | Converted to a dynamic `import()` inside the click handler | `vite build` confirms `certificateGenerator` is now its own on-demand chunk |
| 24 | Vestigial Prisma scaffolding (`schema.prisma`, `prisma.config.ts`) not wired to anything | `backend/prisma/`, `backend/prisma.config.ts` | Low | Misleading — implies a data model the app doesn't actually use (confirmed: no `@prisma/client` import, not in `package.json`) | Deleted | `node -c` on `server.js` confirms no references |
| 25 | 4 unused UI components, 1 unused duplicate component, 1 duplicate image asset | `frontend/src/components/ui/{background-beams,openlearning-spotlight,spline-scene,spotlight}.tsx`, `OLCard.jsx`, `src/Images/logo.jpeg` | Low | Dead weight, confirmed zero importers via grep before deletion | Deleted | `vite build` succeeds with no missing-module errors |
| 26 | `backend/package.json`: `nodemon` listed as a production dependency; `ws` dependency orphaned after removing the WS proxy; `form-data` used but never declared (worked by accident via axios's transitive copy) | `backend/package.json` | Low | Unnecessary prod install weight / phantom dependency risk | Moved `nodemon` to devDependencies, removed `ws`, added explicit `form-data` | `npm install --package-lock-only` + `npx jest` both pass |

## D. Code Quality Improvements

- **Dead code removed:** unused Prisma scaffolding, 4 unused UI components, 1 unused duplicate component (`OLCard.jsx`), 1 duplicate image, a half-built notifications feature in `Sidebar.jsx`, a dead `showLinkInput` state in `ChoosePath.jsx`, a dead WebSocket proxy route with zero callers.
- **Duplicate logic eliminated:** the 3-copies-and-drifting STRICT tutor prompt is now one function; `Dashboard.jsx`'s copy-pasted `getUserDisplayInfo`/`toTitle` now imports the shared versions from `lib/utils.ts`.
- **Dependencies cleaned:** `ws` removed (no longer used), `nodemon` moved to devDependencies, `form-data` made an explicit dependency instead of an accidental transitive one.
- **Testability improvement:** `backend/server.js` now guards its `app.listen()` call behind `require.main === module` and exports `app`, so it can be required by a test file without binding a real port — a small, non-breaking change that unblocked writing `server.test.js`.

## E. Security Findings

**Fixed (see Section C for detail):** unauthenticated engine endpoints, SSRF in URL scraping, unauthenticated backend AI routes, unauthenticated WebSocket proxy (removed), unsigned OAuth state, token-in-URL exposure, open redirect, unbounded file upload, missing request timeouts.

**Remaining / accepted risk:**
- The SSRF guard (`engine/services/extractor.py`) resolves the hostname once before scraping. A DNS-rebinding attack or a malicious page issuing a server-side redirect to an internal address after the check passes could still slip through. Documented in code with a `ponytail:` comment naming the upgrade path (validate each redirect hop's resolved IP, not just the initial URL).
- The Google Calendar OAuth ticket store is an in-memory `Map` — fine for a single backend instance, but will not share state if the backend is ever horizontally scaled. Documented in code.
- CORS on the backend allows any `*.vercel.app` origin (a freely-registerable domain). Left unchanged because the app currently uses bearer-token auth (not cookies), so the practical exploitability is low — but it's broader than necessary and should be tightened if cookie-based sessions are ever introduced.
- `engine/.env` and `backend/.env` could not be inspected for unused keys beyond what grep confirmed (e.g., `GEMINI_LIVE_API_KEY2/3`, `VAANI_API_KEY` in backend's `.env` are declared but never referenced in code) — left alone since removing env vars from a `.env` file some other process might depend on is outside a code-only audit's authority.
- No items required providing or rotating credentials as part of this audit; the `SUPABASE_URL`/`SUPABASE_ANON_KEY` added to `engine/.env` are the same public-safe values already shipped in the frontend bundle (`VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`), not new secrets.

## F. Performance Improvements

- Certificate-generation libraries (`jspdf`, `html2canvas`, ~387KB minified) now load on-demand instead of on every Dashboard/VideoPlayer page view (confirmed via `vite build` output: `certificateGenerator` is now its own chunk, not inlined into the page chunks).
- Backend: every outbound third-party call (Groq, Gemini SDK excluded, ElevenLabs, Google OAuth/Calendar, insights-ai.info) now has a 20s timeout via a shared `axiosClient`, preventing a hung upstream from holding a request (and a connection slot) open indefinitely.
- `/api/calendar/events` now fires all event-creation calls concurrently (`Promise.allSettled`) instead of sequentially — N events now take roughly one round-trip instead of N.
- Pre-existing, already-landed-this-session (not part of this audit but verified still correct): route-level `React.lazy()` code splitting and a `compression()` middleware addition — both reviewed and left in place.
- **Not done:** `react-spline` (2MB) and `physics` (2MB, a Spline/3D dependency) remain the two largest chunks in the production build, loaded on the landing page. Splitting or lazy-loading the 3D hero further is a larger, more product-visible change than this audit's scope (would need UX sign-off on a loading state for the hero), so it's left as a recommendation rather than an unrequested change.

## G. Testing Report

| Check | Result | Details |
|---|---|---|
| Backend unit tests | PASS | `npx jest` — 7/7 pass (new `server.test.js`, regression-covers the "every AI route must reject requests with no Authorization header" fix) |
| Backend lint | NOT RUN | No ESLint config exists in `backend/` (pre-existing; out of scope to add one unrequested) |
| Backend syntax | PASS | `node -c server.js` after every edit |
| Frontend lint | PASS* | `npm run lint` — 0 errors after cleanup, except one pre-existing false positive (see note below) |
| Frontend type checking | PASS | `tsc -b` (part of `npm run build`) — no errors |
| Frontend production build | PASS | `npm run build` (`tsc -b && vite build`) completes successfully |
| Engine syntax | PASS | `python -m py_compile` on every modified/created file |
| Engine unit tests | BLOCKED | `engine/test_ssrf.py` (new) could not run in this sandbox — see Outstanding Issues. The guard's logic was independently verified by running the identical code standalone (no `crawl4ai` import required): 6/6 private/loopback/metadata addresses blocked, 1/1 bad scheme blocked, 1/1 public host allowed |
| Integration tests | NOT RUN | No integration test harness exists in the repo (pre-existing) |
| E2E tests | NOT RUN | No E2E test harness exists in the repo (pre-existing) |
| Application startup | NOT RUN | Starting the full stack requires live Supabase/Google/Groq/Gemini/ElevenLabs credentials and the engine's Playwright browser binary, none of which are available/installable in this sandbox — see Outstanding Issues |

\* The one remaining `npm run lint` finding is `'motion' is defined but never used` in `VoiceTutor.jsx`. This is a **false positive**: `motion.div`/`motion.span` are used 7+ times in that file's JSX. It reproduces on the pre-existing code (not introduced by this audit) and appears to be a limitation of the project's ESLint/React-JSX-detection config with member-expression JSX tags (`<motion.div>` vs plain `<Foo>`). Deleting the import would break the component, so it was left alone and is documented here instead.

## H. Modified Files

- `backend/server.js` — all backend security/correctness fixes (Section C, items 1, 3–13); removed dead WS proxy; `require.main` guard + `module.exports` for testability.
- `backend/package.json`, `backend/package-lock.json` — dependency cleanup (item 26).
- `backend/server.test.js` (new) — regression tests for the auth-gate fix.
- `backend/prisma.config.ts`, `backend/prisma/schema.prisma` — deleted (item 24).
- `engine/main.py` — wired `require_user` auth dependency onto both POST routes; catch `SSRFBlockedError` as a 400.
- `engine/services/extractor.py` — added `_assert_safe_url`/`SSRFBlockedError` and the call site that enforces it.
- `engine/services/auth.py` (new) — Supabase token validation for the engine.
- `engine/test_ssrf.py` (new) — SSRF guard regression check.
- `engine/.env` — added `SUPABASE_URL`/`SUPABASE_ANON_KEY` (same public values already in the frontend bundle) so the new auth check has something to validate against.
- `frontend/src/lib/api.ts` — added `getAuthHeader()`, used it on the engine calls.
- `frontend/src/components/{ChatBot,GlobalChatBot,QuizGenerator,Flashcards,StudyGuide,InterviewQuestions,VoiceTutor}.jsx` — send the Supabase bearer token on every backend AI call; `VoiceTutor.jsx` also gets the JSON.parse try/catch; `Flashcards.jsx` also gets the keyboard-listener fix; `InterviewQuestions.jsx` also gets the missing-dependency fix.
- `frontend/src/components/SplineSceneBasic.tsx` — wired the two dead CTA buttons.
- `frontend/src/components/Sidebar.jsx` — removed the half-built notifications feature.
- `frontend/src/components/MainLayout.jsx` — pre-existing session change (`overflow-hidden` → `overflow-clip`), not part of this audit; left as-is.
- `frontend/src/pages/{SignIn,SignUp}.jsx` — store `refresh_token`; SignIn also gets the Facebook provider fix.
- `frontend/src/pages/Schedule.jsx` — ticket-based Google Calendar connect flow (no more token-in-URL).
- `frontend/src/pages/{Dashboard,VideoPlayer}.jsx` — dynamic-import the certificate generator; `Dashboard.jsx` also drops its duplicate `getUserDisplayInfo`/`toTitle` in favor of `lib/utils.ts`; `VideoPlayer.jsx` also drops two confirmed-unused imports.
- `frontend/src/pages/ChoosePath.jsx` — removed dead `showLinkInput` state; documented the intentional empty `catch`.
- `frontend/src/App.tsx` — `OAuthHashHandler` now captures and uses `refresh_token`; added `RouteErrorBoundary` around the lazy route tree.
- `frontend/src/components/OLCard.jsx`, `frontend/src/components/ui/{background-beams,openlearning-spotlight,spline-scene,spotlight}.tsx`, `frontend/src/Images/logo.jpeg` — deleted (confirmed-unused, item 25).
- `frontend/index.html`, `frontend/vite.config.ts`, `frontend/tsconfig.tsbuildinfo`, `frontend/public/logo.jpeg` — pre-existing uncommitted session changes (favicon swap, chunking config simplification for the already-landed route-splitting work); not part of this audit, left as-is and verified they still build cleanly alongside the audit's changes.

## I. Outstanding Issues

- **`engine/test_ssrf.py` could not be executed in this sandbox.** `engine/services/extractor.py` imports `crawl4ai` at module load time, and `crawl4ai` (with its Playwright/browser dependency, ~49MB+) could not finish installing here — three attempts were cut off mid-download by the sandbox's network constraints. The SSRF guard's logic was independently verified by extracting and running the identical function standalone (no `crawl4ai` needed): it correctly blocked 127.0.0.1, localhost, the cloud metadata address, three private-range IPs, and a `file://` URL, while allowing a real public host. Recommend running `pip install -r requirements.txt && python test_ssrf.py` in a normal dev/CI environment to get a clean pass on record.
- **Full application startup was not attempted.** This requires live credentials for Supabase, Google OAuth, Groq, Gemini, and ElevenLabs, plus (for the engine) a working Playwright browser install — none available in this sandboxed session. All verification was done via static analysis, unit tests that don't require those external services, and build/typecheck tooling.
- **No integration or E2E test harness exists in this repo** (pre-existing condition, not introduced or removed by this audit).
- **Backend has no ESLint/lint config.** Not added, since introducing a new lint setup and then fixing whatever it finds is a substantially larger, unrequested change; flagged here as a recommendation.
- **SSRF guard's DNS-rebinding gap** (resolves once, not per-redirect) — documented inline with a `ponytail:` comment; a follow-up would need the crawler/HTTP client to re-validate each redirect target's IP before following it.
- **In-memory OAuth ticket store** — fine for a single backend instance; needs to move to a shared store (Redis/DB) before horizontal scaling.
- **Left intentionally unchanged (judged out-of-scope for a bug-fix/security pass, not defects requiring a fix):** the `*.vercel.app` CORS wildcard, 7 duplicate `BACKEND_URL` constants across frontend AI components, 4 near-identical "fetch with abort+timeout" blocks in those same components, the two parallel quiz implementations (`Mcq.jsx` vs `QuizGenerator.jsx`), `CommunityChat.jsx`'s full-refetch-per-message pattern (no realtime subscription), the cosmetic dark-mode toggle that has no effect past the landing page, and the `LearningSpeed.jsx` mode selector that doesn't persist its choice anywhere. Each is a legitimate design/product question, not a verified defect, so fixing it without product sign-off would risk changing behavior nobody asked to change.

## J. Final Engineering Assessment

- **Functionally stable?** Yes for the flows verified by build/typecheck/unit tests. The critical fix set (auth gates, SSRF guard, OAuth hardening) closes the gaps that would otherwise let anyone run up the app's AI/scraping bill or hijack another user's calendar sync — these were the most load-bearing risks found.
- **Is the architecture maintainable?** Reasonably, at its current size. The backend's single-file structure is still manageable at ~770 lines but should be split into route modules before growing further.
- **Are security controls adequate?** Significantly improved. All previously-open AI/scraping endpoints now require authentication; the SSRF hole is closed (with a documented, narrow remaining gap); OAuth state is now tamper-proof. Remaining items (CORS wildcard, env var hygiene) are low-severity and documented.
- **Is error handling reliable?** Improved — a global 404 + error handler was added to the backend, inconsistent try/catch coverage on auth routes was fixed, and a React error boundary now catches lazy-chunk load failures on the frontend.
- **Is the application adequately tested?** No — this was true before this audit and remains true after it. A minimal regression test was added for the most critical fix (auth gating) and for the SSRF guard, but the repo has no integration or E2E coverage, and the backend has no lint config. This is the single biggest gap preventing a "fully production-ready" verdict.
- **Is the production build successful?** Yes, confirmed (`tsc -b && vite build` for frontend; `node -c` + `jest` for backend; `py_compile` for the engine's modified files).
- **What still prevents production readiness?** Lack of integration/E2E test coverage; the engine test could not be executed end-to-end in this environment (though its logic was independently verified); live-credential startup was never attempted. Given these gaps, this audit improved the security and correctness posture substantially but does **not** certify the application as fully production-ready without further testing investment.
