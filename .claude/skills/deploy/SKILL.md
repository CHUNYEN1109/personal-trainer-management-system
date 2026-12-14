---
name: deploy
description: Test, build the production bundle, and push the current commit to the staging branch. Use only when the user types /deploy.
disable-model-invocation: true
argument-hint: "[--skip-backend-tests]"
---

# Deploy to staging

Ship the current commit of this repo to staging in three gated steps. Each step must pass before the next one starts. If any step fails, stop, show the failing output, and do not push.

"Staging" means the `staging` branch on `origin`. Production is `main` (GitHub Pages deploys from it), so this skill never pushes to `main`.

Run every command from the repo root unless a step says otherwise. Report each step's result as you go.

## 0. Preflight

1. `git status --porcelain`: if the working tree has uncommitted changes, stop and tell the user. Staging must match a commit. Do not commit or stash for them unless they ask.
2. `git rev-parse --abbrev-ref HEAD` and `git rev-parse --short HEAD`: note the branch and commit you are about to ship.
3. `git fetch origin`. If `origin/staging` exists, check that it is an ancestor of `HEAD` (`git merge-base --is-ancestor origin/staging HEAD`). If it is not, the push would not be a fast-forward: stop and tell the user. Never force-push.

## 1. Test

Run both. Both must pass.

- **Backend** (from `backend/`): `SPRING_PROFILES_ACTIVE=local ./mvnw -q test`
  - The test loads the Spring context, so local MySQL must be running and `backend/config/application-local.properties` must exist. If the failure is a database connection error, say so plainly (it is an environment problem, not a code failure) and ask whether to start MySQL or rerun with `--skip-backend-tests`.
  - Skip only if the user passed `--skip-backend-tests`, and say in the final report that backend tests were skipped.
- **Frontend** (from `frontend/`). There is no test suite, so lint and type-check stand in for it:
  - `pnpm install --frozen-lockfile`
  - `pnpm lint`
  - `npx tsc --noEmit -p .` (run from `frontend/`, never from the repo root)

## 2. Build the production bundle

- **Backend jar** (from `backend/`): `./mvnw -q -DskipTests package`. Confirm a jar exists in `backend/target/`.
- **Frontend static export** (from `frontend/`), with the same settings as `.github/workflows/deploy-frontend-pages.yml`:

  ```bash
  rm -rf .next out
  GITHUB_PAGES=true NEXT_PUBLIC_API_BASE_URL=https://api.mytrainerhubapp.com pnpm build
  ```

  Do not add `--webpack`; CI builds with the default bundler. Confirm `frontend/out/index.html` exists.

Build output (`target/`, `.next/`, `out/`) is gitignored. Do not commit it.

## 3. Push to staging

`git push origin HEAD:staging`

- No `--force`, no `--force-with-lease`.
- Never push to `main` from this skill.
- If the push is rejected, show the error and stop.

## Report

Finish with a short summary:

- Commit shipped (short SHA and subject) and the branch it came from.
- Test results: backend (passed / skipped), lint, type-check.
- Build results: jar path and size, frontend page count from the build output.
- Push result: the `origin/staging` range that moved (e.g. `abc123..def456`).
