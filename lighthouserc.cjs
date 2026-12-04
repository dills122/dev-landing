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
      // Both groups apply to every URL so a category can have two thresholds.
      assertMatrix: [
        {
          matchingUrlPattern: ".*",
          assertions: {
            "categories:performance": [
              "error",
              { minScore: 0.8, aggregationMethod: "median" },
            ],
            "categories:accessibility": [
              "error",
              { minScore: 0.95, aggregationMethod: "median" },
            ],
            "categories:best-practices": [
              "error",
              { minScore: 0.9, aggregationMethod: "median" },
            ],
            "categories:seo": [
              "error",
              { minScore: 0.9, aggregationMethod: "median" },
            ],
          },
        },
        {
          matchingUrlPattern: ".*",
          assertions: {
            "categories:performance": [
              "warn",
              { minScore: 0.9, aggregationMethod: "median" },
            ],
            "categories:best-practices": [
              "warn",
              { minScore: 0.95, aggregationMethod: "median" },
            ],
            "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
            "cumulative-layout-shift": ["warn", { maxNumericValue: 0.1 }],
            "total-blocking-time": ["warn", { maxNumericValue: 200 }],
          },
        },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
