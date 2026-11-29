const { globSync, statSync } = require("node:fs");
const { dirname, join, sep } = require("node:path");

const dist = join(__dirname, "dist");
const previewOrigin = "http://127.0.0.1:4321";

// Noindex pages are deliberately absent from the sitemap, but still need auditing.
statSync(join(dist, "404.html"));
const tagUrls = globSync("blog/tags/*/index.html", { cwd: dist })
  .map((file) => dirname(file).split(sep).map(encodeURIComponent).join("/"))
  .sort()
  .map((path) => `${previewOrigin}/${path}/`);

const chromePath = process.env.CHROME_PATH;

module.exports = {
  urls: [...tagUrls, `${previewOrigin}/404.html`],
  defaults: {
    standard: "WCAG2AA",
    timeout: 30000,
    wait: 500,
    chromeLaunchConfig: {
      ...(chromePath ? { executablePath: chromePath } : {}),
      args: ["--no-sandbox"],
    },
  },
};
