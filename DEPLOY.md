# Deploying to ppt.i-gymyouth.org

The site is fully static (HTML/CSS/JS + PNG images, all relative paths).
The publishable folder is `site/` (12 MB, 115 images). No build step.

**Current deployment (Cloudflare Worker, CI/CD via GitHub Actions):** this
repo's `wrangler.jsonc` names the Worker `ppt-guidance`, serves the `site/`
folder as static assets, and routes `ppt.i-gymyouth.org` as a custom domain.
`.github/workflows/deploy.yml` runs `wrangler deploy` on every push to `main`
that touches `site/**` or `wrangler.jsonc` (or manually via *Run workflow*).

One-time secret setup: create a **custom** account API token (Cloudflare
dashboard → Manage Account → API Tokens → Create Token → Custom token —
not the "Edit Cloudflare Workers" template, which grants unneeded
KV/R2/tail permissions) with only these permissions, scoped to the
Igymyouth account / `i-gymyouth.org` zone respectively:

- Account → Workers Scripts → Edit
- Zone → Workers Routes → Read (zone `i-gymyouth.org`; lets Wrangler's
  route-conflict check pass for the existing custom domain)

Then add the token as the `CLOUDFLARE_API_TOKEN` repository secret, e.g.
interactive prompt from the repo root:

```
gh secret set CLOUDFLARE_API_TOKEN
```

Until that secret is set, the workflow succeeds with a warning and skips
the deploy. Manual fallback (logged into the IGYM Cloudflare account):

```
npx wrangler deploy
```

## Option A — GitHub Pages (removed)

The old `.github/workflows/pages.yml` was removed: GitHub Pages was never
enabled on this repo, so its runs failed on every push. The live host is
the Cloudflare Worker above. `site/CNAME` (`ppt.i-gymyouth.org`) is kept
in case Pages is ever enabled deliberately.

## Option B — Cloudflare Pages (no workflow needed)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**
   and select this repo.
2. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: `site`
3. Deploy. Then **Custom domains → Set up a custom domain**:
   `ppt.i-gymyouth.org` (Cloudflare adds the DNS record automatically if the
   `i-gymyouth.org` zone is on Cloudflare; otherwise add the CNAME it shows).
4. HTTPS is automatic on both options.

## Local preview

From this folder:

```
python -m http.server 8765 --bind 127.0.0.1
```

then open http://127.0.0.1:8765 (serving the `site/` folder:
`cd site` first, or use any static file server pointed at `site/`).

## Notes

- Choices/A-B shuffling are stored only in each visitor's browser
  (localStorage). There is no backend to configure.
- Redeploying after slide changes: re-run `python scripts/build_site.py`
  (see `SPEC.md`), commit, push — the Actions workflow deploys to
  Cloudflare automatically.
