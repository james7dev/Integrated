/* eslint-env node */
/* eslint-disable no-undef */
module.exports = {
  presets: [
    ["@babel/preset-env", { modules: false }],
    ["@babel/preset-react", { runtime: "automatic" }],
    "@babel/preset-typescript"
  ],
  plugins: [
    // React Refresh for HMR (will be conditionally added in webpack config)
    process.env.NODE_ENV === "development" && "react-refresh/babel"
  ].filter(Boolean),
  env: {
    test: {
      presets: [
        ["@babel/preset-env", { targets: { node: "current" } }],
        ["@babel/preset-react", { runtime: "automatic" }],
        "@babel/preset-typescript"
      ]
    }
  }
};
