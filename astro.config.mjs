import { defineConfig } from "astro/config";

import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";

const headingPermalinks = {
  name: "heading-permalinks",
  element: {
    filter: ["h2", "h3", "h4", "h5", "h6"],
    visit(node, ctx) {
      const title = ctx.textContent(node);
      ctx.setProperty(node, "aria-label", title);
      ctx.appendChild(node, {
        type: "element",
        tagName: "a",
        properties: {
          className: ["heading-permalink"],
          href: `#${node.properties.id}`,
          "aria-label": `Permalink to ${title}`,
        },
        children: [],
      });
    },
  },
};

export default defineConfig({
  site: "https://dsteele.dev",
  markdown: {
    processor: satteri({
      hastPlugins: [satteriHeadingIdsPlugin(), headingPermalinks],
    }),
  },
  compressHTML: true,
  vite: {
    server: {
      watch: {
        ignored: [
          "**/.lighthouseci/**",
          "**/coverage/**",
          "**/dist/**",
          "**/npm-debug.log*",
          "**/yarn-debug.log*",
          "**/yarn-error.log*",
          "**/pnpm-debug.log*",
        ],
      },
    },
  },
});
