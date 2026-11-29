# Automatic GitHub → Vercel deployment

## Project and workflow

Repository: [nimraweb3/calNutriFit](https://github.com/nimraweb3/calNutriFit). Existing Vercel project: [nim12/calnutrifit](https://vercel.com/nim12/calnutrifit). Production URL: https://calnutrifit.vercel.app/ . Production branch: **main**.

Vercel’s native GitHub integration handles deployments. No GitHub Action deploys the app and no Vercel token is needed in GitHub. Existing GitHub **Quality checks / verify** runs tests, a production build and the dependency audit independently.

```bash
git add <files-you-changed>
git commit -m "Update application"
git push origin main
```

A push to `main` builds Production and automatically assigns the existing domains after success. A push to a feature branch builds Preview. Opening/updating a pull request uses that branch’s preview; merging to `main` builds Production. The deployment check must succeed before a new build becomes live. GitHub branch protection is not added: direct pushes remain supported. Vercel runs the tests itself, so publication does not race ahead of a failing test while the separate GitHub workflow runs.

## Build settings

- Framework: Vite / React SPA; repository root (no subdirectory).
- Node: 24.x, npm and committed `package-lock.json`.
- Install: `npm ci`.
- Build: `npm run build:vercel` (environment validation → tests → TypeScript/Vite build → public HTML prerender).
- Output: `dist`.
- `vercel.json` preserves SPA routes, security headers and private-route noindex headers.
- `/deployment.json` contains the build commit, branch and environment for release verification; no secrets or user data.
- A failed install, test or build does not replace the last successful production deployment.

## Environment variables and preview isolation

Production requires **VITE_SUPABASE_URL** and **VITE_SUPABASE_ANON_KEY**, or **VITE_SUPABASE_PUBLISHABLE_KEY** instead of the anon key. These are browser-public configuration values from the existing Nutrio backend, not administrator credentials. They are configured in Vercel Production only. Private AI keys, database passwords, service-role keys and OAuth secrets must never use a `VITE_` prefix or enter Git.

Preview has no production backend configuration. Previews support the landing page and sample-data demo; account sign-in and journal writes are unavailable. This intentionally prevents experiments from changing production records. The build fails if backend variables are accidentally added to Preview. To enable authenticated preview testing later, first provision an isolated test backend and its own redirect settings, then explicitly revise this guard. Do not copy production secrets to previews. Vercel’s existing deployment protection stays enabled.

Only `.env.example` is tracked; `.env.local`, audit/demo credentials, `.vercel` and local import caches are ignored. Keep progress photos disabled until the required storage migration and isolation checks are complete.

## Backend and authentication

The frontend calls the existing separately hosted Nutrio/Lovable Supabase database and Edge Functions. A Vercel deploy does not redeploy those functions, run SQL, seed/reset the database or change users. Backend function changes and schema migrations require a separate reviewed release through their existing backend project. Prefer additive migrations and backup/rollback planning; no destructive migration runs as a frontend build step.

Google uses the existing Lovable OAuth broker and the approved production callback. Preserve that setup and the existing Supabase redirect allowlist. Do not substitute the raw Google provider endpoint or put OAuth client secrets into Vercel’s browser environment. Existing detailed setup history is in [DEPLOYMENT-HISTORY.md](docs/DEPLOYMENT-HISTORY.md).

## Check status, diagnose and roll back

1. Open the [Vercel project deployments](https://vercel.com/nim12/calnutrifit) and select the deployment for your commit. Check branch, Production/Preview target and build logs.
2. Check [GitHub Actions](https://github.com/nimraweb3/calNutriFit/actions) for the `verify` job. For dependency failures, inspect the audit report; do not bypass checks by removing tests.
3. If no deployment appears, check Vercel **Settings → Git**, the Vercel GitHub installation’s access to this repository, and **Environments → Production → Branch Tracking = main**. Also check account quotas and commit-author access.
4. Build failures: check `npm ci` lockfile errors, Node 24, test output, and required Production variables. A missing backend variable deliberately fails Production.
5. For a bad successful release, select a previous working **Production** deployment and use Vercel’s rollback action. Rollback may disable automatic domain assignment; restore it by promoting the intended healthy production deployment and checking Production’s **Auto-assign Custom Production Domains** setting.

## Verification status — 29 November 2026

Verified with commit `65eb4d61f75ee7676d03ecc217fa20cd33785689`:

- Feature-branch push `codex/github-vercel-autodeploy` automatically created Preview `dpl_VHWEfP31GEp5BjHKGWidPKEGtwLw` (READY, source `git`). Its `/deployment.json` matched the branch, commit and preview environment.
- Fast-forward push to `main` automatically created Production `dpl_9N1QmDaT8o4hEBhwm5zbA8oDLXQQ` (READY, source `git`). The existing production domain served matching commit metadata.
- Both native builds installed dependencies, passed all 99 tests and completed the TypeScript/Vite/prerender build. Local validation also passed; dependency audit reported zero vulnerabilities.
- Production `/`, `/food`, `/auth/callback` and `/data/regional-recipes.json` returned HTTP 200. The existing backend’s public auth settings endpoint responded successfully. No database writes, resets or migrations were performed by this setup. A fresh end-to-end Google login was not performed.
- The repository was already linked shortly before this work, but there was no deployment of the latest source and no Vercel project environment configuration. Production variables and explicit build settings were added; the old manual-upload instructions were archived.
- No manual redeploy command or deployment-creation API was used for either test. A pull request was not separately opened; branch preview behavior was directly verified.

No further configuration is required for ordinary production pushes or isolated demo previews. Authenticated preview testing needs a separate backend as explained above. The separate GitHub audit check is advisory for direct pushes; tests and build success are enforced inside every Vercel deployment. Additional protected-branch review requirements can be added later if you choose a PR-only workflow.
