# Uzan Khan — Cinematic Portfolio

## Outcome
Build a polished, responsive portfolio at `/` using the supplied forest-green cinematic direction and verified public GitHub/README facts. Cloud is connected for the private certificate vault. GitHub currently reports 44 public repositories, 6 total stars, 3 followers and no public email; do not invent missing contact, credential or achievement details.

## Build
1. Create a centralized, factual portfolio dataset from the public profile README and repository READMEs, omitting unsupported dates, certificate images, proficiency scores and claims.
2. Replace the template home screen with the cinematic portfolio: 3D laptop opening and scroll-led project reveal, clear section navigation, biography, expertise/architecture diagrams, project gallery and shareable project details, skills, certificates, live GitHub explorer, interactive terminal, command palette and contact links.
3. Connect the GitHub explorer to the public REST API with pagination, cached data, loading/error/rate-limit states, refresh, dynamic language filters and sorting. Keep every displayed metric sourced from the API.
4. Add an owner-only certificate vault using Cloud Auth, private file storage and database records. Include publish/draft status and full add/edit/delete/reorder/preview flows; initialize only with README-supported credential names and no fabricated certificate images or issue dates. Restrict vault management to the supplied owner email; no separate profile record.
5. Define the site-wide semantic design tokens, responsive/reduced-motion behavior, route metadata, keyboard accessibility and polished mobile layout.

## Technical approach
Use the existing TanStack Start app and design-system tokens; use React Three Fiber for the laptop scene, GSAP ScrollTrigger for the pinned transition, native scroll for normal navigation, the existing Lucide icons and TanStack routes. Use public GitHub APIs directly and Cloud-authenticated server functions/storage for certificate changes. Do not add a contact form that implies email delivery without a verified recipient/service.

## Verification
Check the portfolio at desktop and mobile widths, the GitHub live-data states, project navigation, terminal commands, and certificate access controls/storage path; run relevant tests and review current build/runtime diagnostics. Any unverified published-only flows will be reported clearly.
