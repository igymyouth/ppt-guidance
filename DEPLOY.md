# Deploying to ppt.tdivyajyotis.in

The site is fully static (HTML/CSS/JS + PNG images, all relative paths).
The publishable folder is `site/` (12 MB, 115 images). No build step.

## Option A — GitHub Pages (workflow included)

This repo already contains `.github/workflows/pages.yml` (publishes `site/`)
and `site/CNAME` (`ppt.tdivyajyotis.in`).

1. Push this repo to GitHub (default branch `main`).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Repo **Settings → Pages → Custom domain**: `ppt.tdivyajyotis.in`
   (the CNAME file sets this too; verify DNS after the workflow runs).
4. **DNS** at your registrar/DNS host — add:
   - `ppt` **CNAME** → `<your-github-username>.github.io`
5. Wait for the "Deploy static site to GitHub Pages" workflow to go green,
   then open https://ppt.tdivyajyotis.in

## Option B — Cloudflare Pages (no workflow needed)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**
   and select this repo.
2. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: `site`
3. Deploy. Then **Custom domains → Set up a custom domain**:
   `ppt.tdivyajyotis.in` (Cloudflare adds the DNS record automatically if the
   `tdivyajyotis.in` zone is on Cloudflare; otherwise add the CNAME it shows).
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
  (see `SPEC.md`), commit, push — both hosts redeploy automatically.
