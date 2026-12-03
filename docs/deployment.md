# Deployment

This site is a static Astro build deployed to GitHub Pages with GitHub Actions.

## Workflows

Two workflows are configured:

- `.github/workflows/ci.yml` runs linting, builds the site, audits the sitemap with Pa11y CI, and runs Lighthouse CI on representative pages.
- `.github/workflows/deploy.yml` builds and deploys the site when `main` is pushed.

The deploy workflow uses Astro's official GitHub Pages path:

- `withastro/action@v6` builds and uploads the Astro site artifact.
- `actions/deploy-pages@v5` publishes the artifact to GitHub Pages.

## GitHub Pages Settings

In the GitHub repository:

1. Open `Settings` -> `Pages`.
2. Set `Build and deployment` -> `Source` to `GitHub Actions`.
3. Push to `main`, or run the `Deploy to GitHub Pages` workflow manually.

If deployment reaches `actions/deploy-pages` and fails with:

```text
Creating Pages deployment failed
HttpError: Not Found
Ensure GitHub Pages has been enabled
```

the build artifact uploaded correctly, but GitHub Pages has not been enabled for the repository yet. Complete the Pages settings above, then re-run the failed workflow.

## Astro URL Settings

This project is configured for the custom domain root:

```js
site: "https://dsteele.dev",
```

That should publish at:

```text
https://dsteele.dev/
```

Do not set `base` while publishing to the domain root. A `base` value would prefix generated assets and links with a subdirectory, which breaks CSS and JavaScript requests on the custom domain.

The custom domain is checked into:

```text
public/CNAME
```

If this ever moves back to a GitHub Pages project URL, restore a matching `base` value in `astro.config.mjs` and update the audit URLs in `package.json` and `lighthouserc.cjs`.

## Render PR previews

GitHub Pages serves `dsteele.dev`. The separate `dev-landing-review` service publishes a placeholder on its base URL. Each opted-in PR gets a **public HTTPS URL**. Anyone with the URL can read the preview. Render rebuilds it on pushes and deletes it when the PR closes or merges. [Render service previews](https://render.com/docs/service-previews)

### One-time setup

1. Land the root `render.yaml` on `main` so Render can read it.
2. Install or configure the Render GitHub App and grant it access to `dills122/dev-landing`.
3. In Render, choose **New → Blueprint**, select that repository and `main`, review the single static site, and deploy. Use its assigned Render domain.
4. Open **dev-landing-review → Previews** and confirm **Pull Request Previews → Manual**. The Blueprint sets this under the individual service. [Blueprint reference](https://render.com/docs/blueprint-spec)
5. In GitHub, open **Issues → Labels → New label** and create `render-preview`. Apply it from the **Labels** sidebar of a PR targeting `main`. Render also recognizes the literal title token `[render preview]`, so leave it out of PR titles for label-based operation.

### Verify a preview

Choose **View deployment** on the PR or open its entry under the Render service's **Previews** tab. Set `PREVIEW` to that HTTPS origin without a trailing slash and `PR` to the PR number. Run these from the repository:

```sh
curl -fsS "$PREVIEW/review-build.json"
gh pr view "$PR" --json headRefOid --jq .headRefOid
curl -sSI "$PREVIEW/blog/site-launch/"
curl -sSI "$PREVIEW/nonexistent"
curl -sS "$PREVIEW/nonexistent"
curl -fsS "$PREVIEW/robots.txt"
curl -sSI "$PREVIEW/sitemap.xml"
```

The marker's `commit` must equal the full PR head SHA. Open the blog URL directly and refresh it (200). The missing route should return 404 with the site's “Page not found.” heading. Astro uses its default directory format and trailing-slash handling. Each post has a real directory index, and the build emits a root `404.html`. A wildcard rewrite would mask missing pages. [Render redirects and rewrites](https://render.com/docs/redirects-rewrites)

Check the response headers for `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`. The Blueprint applies them to every path and leaves the page's meta CSP in place. Both Render builds disallow crawling in `robots.txt`. The PR build removes the generated sitemap (expect 404) and retains production canonical, Open Graph and RSS URLs so temporary hosts never become publication URLs. [Static site headers](https://render.com/docs/static-site-headers)

On the next push, check the same URL and compare the marker again. After the PR closes or merges, confirm its entry disappears and the URL stops serving the site.

### Troubleshooting

- **No deployment link** — Check GitHub App repository access, the PR's base branch, service-level Manual mode, the exact label, and the latest build log.
- **Placeholder or stale content** — Open the PR deployment URL, compare its marker with the head SHA, and check the build log for the Node 24 install/build and publish path `./dist`.
- **Unexpected deep link or 404 response** — Check that the post exists on the PR, the published files include its directory index and `404.html`, and no dashboard wildcard rewrite intercepts missing paths.
- **Header changes are missing** — Existing previews inherit settings at creation. After the Blueprint syncs, remove and reapply the label to recreate the preview.

<!-- Manual Render preview lifecycle check. -->

<!-- Second push verifies preview updates at the same URL. -->
