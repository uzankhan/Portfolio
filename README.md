# Uzan Khan — Portfolio

A cinematic, responsive portfolio for Uzan Khan. It brings together public GitHub projects, cloud data engineering, AI engineering, cybersecurity, and an interactive project terminal.

## Stack

- React 19 and TypeScript
- TanStack Start and Vite
- Tailwind CSS v4
- Three.js and React Three Fiber
- GSAP ScrollTrigger
- IndexedDB for browser-local certificate management

The hero laptop uses Three.js geometry created in the repository. It does not depend on a private model URL. Project artwork is an original interface illustration, not a screenshot of a live deployment.

## Run locally

Use Node.js 22 or later and pnpm 10 or later.

```sh
git clone https://github.com/uzankhan/pixel-perfect-screenshot.git
cd pixel-perfect-screenshot
pnpm install
pnpm dev
```

The app reads public GitHub profile and repository data from GitHub’s REST API. It caches the response in the browser and falls back to saved data when GitHub is unavailable.

## Certificate data

The public credentials list starts from records named in Uzan’s public GitHub README. It does not invent certificate dates, verification links, or document images. The `/vault` manager stores edits and uploaded files in IndexedDB on the current browser.

Local certificate data does not sync to visitors or other devices. Anyone with access to the current browser can edit that local store. Use the archive export/import controls to move a backup. The current manager does not connect to Supabase. The repository contains an older migration, but its access and file-publication policies need a security review before anyone uses it for owner-authenticated storage.

## Project URLs

Featured work and its public documentation are linked from the portfolio. The Cyber Knights live link points to `https://cyber-knights.pages.dev`; the portfolio treats it as a separate public deployment from the project’s repository.

## Quality checks

```sh
pnpm test
pnpm lint
pnpm build
```
