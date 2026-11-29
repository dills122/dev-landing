const chromePath = process.env.CHROME_PATH;

module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      ...(chromePath ? { chromePath } : {}),
      url: [
        "http://localhost/",
        "http://localhost/blog/",
        "http://localhost/blog/angularjs-1x-horrors/",
        "http://localhost/archive/personal-website/",
      ],
      numberOfRuns: process.env.CI ? 3 : 1,
      settings: {
        chromeFlags: "--no-sandbox",
      },
    },
    assert: {
      assertions: {
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["warn", { minScore: 0.95 }],
        "categories:performance": ["warn", { minScore: 0.9 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["warn", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["warn", { maxNumericValue: 200 }],
        "categories:seo": ["warn", { minScore: 0.9 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
