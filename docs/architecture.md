# Current architecture

This is an Astro website with its application under `frontend/`. This overview records the checked-in structure, not the historical motivation for technical decisions.

## Layout and stack

- `frontend/astro.config.mjs`: Astro 6 configuration, Storyblok integration, component mappings and sitemap integration.
- `frontend/src/pages/`: Astro routes including the home page and a catch-all content route.
- `frontend/src/components/` and `frontend/src/layouts/`: shared site components and layouts.
- `frontend/src/storyblok/`: components used to render the mapped Storyblok content types.
- `frontend/src/styles/` and `frontend/public/`: global styling and static files.
- `.github/workflows/deploy.yaml`: configured to build the frontend and transfer its static output to hosting on qualifying main-branch changes, or manual dispatch. The workflow supplies build credentials from configured secrets.

## Development and verification

The frontend manifest requires Node.js 22.12.0 or newer; the lockfile and deployment workflow use pnpm.

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

The build script runs `astro check` followed by `astro build`. No separate automated test script is defined. The repository's root README is generic starter-kit documentation; commands should be run from `frontend/`. Storyblok access may be necessary for a complete build: the Astro configuration expects `STORYBLOCK_ACCESS_TOKEN`. Use authorized, non-production configuration where possible, and never commit token values. Do not trigger deployment as a validation step.

These commands are verified against the checked-in manifests and workflow; they have not been executed as part of these documentation changes.
