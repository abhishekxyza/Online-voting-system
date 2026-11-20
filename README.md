# Sovereign Voting System · Universal Expo Blueprint Demo

A universal **Expo (React Native + TypeScript)** application scaffold built with **Expo Router** and **React Native Web**. It runs from one codebase on Android, iOS, and web browsers, and demonstrates a **blueprint** for a sovereign, cross-platform remote voting experience inspired by India’s constitutional requirements for **free, fair, secret, and verifiable elections**.

> **Critical notice:** this repository is a **prototype/blueprint demo only**. It is **not** a production election system and must not be used for real voting. No real vote is cast, transmitted, tallied, audited, or certified. The app does **not** provide sovereign-grade security, legal authority, or operational readiness. It simulates selected flows (identity checks, liveness/device integrity, receipts, bulletin board, re-vote) to illustrate product and architecture concepts.

## Presidential blueprint coverage (implemented demo vs required controls)

| Step / Phase | Demo implemented in this app | Required for real sovereign deployment (not implemented) |
| --- | --- | --- |
| **1. Identity, eligibility & anti-fraud** | Multi-step verification UI by voter category (domestic resident/migrant, service voter, NRI), EPIC/constituency capture, Aadhaar/DigiLocker/passport/visa-OCI/Form 6A reference fields, simulated OTP/liveness/device-integrity checks, constituency-aware ballot loading. | Real EPIC/Aadhaar/DigiLocker/passport/visa/OCI integrations, Form 6A workflows, live facial recognition + active liveness against electoral roll, deepfake/proxy defenses, Apple App Attest / Android Play Integrity + backend attestation, anti-bot, rooted/jailbreak/emulator/screen-recording enforcement, certified identity proofing. |
| **2. Constitutional voting features** | Constituency-specific ballots with candidate photo placeholders/party symbols and mandatory NOTA, secret-ballot UX concept, anti-coercion re-vote demo (latest local ballot supersedes previous before close), SHA-256 digital receipt hash and local bulletin-board verification (status/counting state only, no candidate revealed). | Cryptographic secret ballot with zero-knowledge proofs/end-to-end verifiable tallying, formally analyzed coercion-resistant revote/override policy, tamper-evident public bulletin board, threshold decryption/MPC key ceremonies, certified counting, observer-verifiable proofs. |
| **3. Accessibility & inclusivity** | 22 scheduled languages listed, sample English/Hindi UI strings, language/large-text/high-contrast controls, screen-reader labels/roles, responsive layouts, low-bandwidth guidance. | Full 22-language UI/audio readouts, voice guidance, complete WCAG/assistive testing, offline-resilient sync, lightweight/edge delivery for 2G/3G, assisted kiosk UX, device/accessibility certification. |
| **4. Institutional, legal & infrastructure** | Roadmap screen documents pillars and required resources. | RPA 1951/legal amendments and court clearance, MeghRaj/C-DAC sovereign hosting, air-gapped counting, ECI/C-DAC/NIC/CERT-In/BEL/ECIL operations, IIT/independent audits, embassies/consulates/CSC/military kiosks, grievance tribunal and immutable audit governance. |
| **5. Phased rollout** | Roadmap shows phases 1–4 and current app status. | Controlled national rollout with pilots, certification, observer processes, contingency/incident response, and legal/operational approvals at every phase. |

## Setup command

```bash
npx create-expo-app@latest online-voting-system --template tabs
```

This workspace is already configured as a universal Expo Router app (`src/app` routes, RN Web enabled, typed routes).

## Folder structure

```text
app.json
package.json
README.md
eslint.config.js
supabase/
  migrations/
    202611200001_voting_schema.sql
src/
  app/
    _layout.tsx                # Root providers + stack
    index.tsx                  # Active elections / constituency-aware ballots
    login.tsx                  # Multi-step simulated sovereign verification
    admin.tsx                  # Demo election configuration
    verify.tsx                 # Digital VVPAT receipt verification (demo bulletin board)
    roadmap.tsx                # Institutional resources and phased rollout blueprint
    elections/
      [id].tsx                 # Ballot, NOTA, re-vote demo, receipt issuance
  components/
    app-shell.tsx              # Shared responsive shell, nav, accessibility controls
    app-tabs.web.tsx           # Web tab compatibility (template utility)
  lib/
    elections.ts               # Constituencies, elections, candidates, rollout model/data
    i18n.ts                    # 22-language scaffold + sample translations
    receipt.ts                 # SHA-256 receipt hash helpers (expo-crypto)
    storage.ts                 # Cross-platform token storage abstraction
    validation.ts              # Shared Zod schemas
  store/
    auth-context.tsx           # Demo verification, prefs, ballots/receipts/bulletin state
```

## Cross-platform storage utility & auth context

- **`src/lib/storage.ts`**: `tokenStorage` uses `expo-secure-store` on iOS/Android and an in-memory `Map` on web (`Platform.OS === 'web'`) to avoid web crashes.
  - **Web limitation:** JavaScript cannot set `HttpOnly` cookies. Production web auth must use backend-issued `HttpOnly; Secure; SameSite` cookies or secure server sessions.
- **`src/store/auth-context.tsx`**: `AuthProvider`/`useAuth` holds simulated verified voter profile, accessibility/language preferences, demo elections, receipt/bulletin state, and anti-coercion re-vote behavior (latest local revision supersedes previous). All verification and voting are local demo state only.

## Database schema & security rules

See **`supabase/migrations/202611200001_voting_schema.sql`** (blueprint schema).

Key concepts modeled:
- **Constituency and cohort eligibility:** elections scoped to constituencies and eligible voter categories; eligibility stores hashed identity references and minimal metadata (never raw biometrics/documents).
- **One-person, one-counted-ballot intent:** participation tracks current revision per voter/election; ballots store anonymous choices/revisions/receipt hashes. The demo RPC illustrates overwrite semantics but also documents why secure anonymous revocation requires a formal cryptographic protocol.
- **Anonymity / choice separation:** participation (that a voter acted) is separated from ballot choice (what was chosen), and bulletin board exposes receipt status only.
- **Audit hooks:** audit event table placeholder for privacy-reviewed observer/grievance workflows.

> **Anonymity and security caveat:** table separation is not cryptographic anonymity. Privileged operators, backups, timing/network correlation, or compromised systems can defeat privacy/integrity. Real ZKPs, end-to-end verifiability, coercion resistance, MPC/threshold decryption, tamper-evident bulletin boards, and attested clients are required for sovereign elections and are **not** implemented here.

## Implemented screens

- **Sovereign verification (`/login`)**: category-based identity capture, constituency selection, simulated OTP/liveness/device-integrity gates with explicit warnings.
- **Active ballots (`/`)**: constituency-filtered ballots for verified voters, rollout/access links, local timezone display.
- **Ballot (`/elections/[id]`)**: candidates with symbols/photo placeholders/manifestos, mandatory NOTA, demo re-vote overwrite before close, receipt issuance.
- **Receipt verification (`/verify`)**: local bulletin-board lookup showing found/superseded/latest status without candidate choice.
- **Roadmap (`/roadmap`)**: institutional/legal/infrastructure pillars and phased rollout (Phase 1 sandbox/hackathon → Phase 4 universal opt-in) with honest status.
- **Admin demo (`/admin`)**: local demo election creation including constituency/level/times/candidates; NOTA added automatically.

## Run & validate

```bash
npm install
npx expo start
```

Suggested checks:

```bash
npx tsc --noEmit
npx eslint src
npx expo export --platform web
npx expo-doctor
```

## Known limitations / non-goals

- No real KYC, EPIC, Aadhaar, DigiLocker, passport/visa/OCI, OTP, biometrics, or liveness verification.
- No real device attestation, anti-bot enforcement, or secure certified client.
- No real backend vote submission, real-time sync, ZK proofs, MPC, air-gapped counting, or public tamper-evident bulletin board.
- Web token storage is in-memory and non-persistent; production auth requires secure backend sessions/cookies.
- `app.json` currently uses `web.output: "server"` for web builds in this workspace; deployment/runtime configuration must be reviewed for production targets.
- `src/hooks/use-color-scheme.web.ts` may contain pre-existing lint issues unrelated to this blueprint update.
