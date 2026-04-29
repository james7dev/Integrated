const fs = require("fs");
const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");

/**
 * Collect same-origin URLs to precache: webpack output assets + files in public/.
 * Cross-origin requests (GraphQL, MFE remoteEntry, S3, etc.) are never cached by the SW.
 */
function collectKivuPrecacheUrls(compilation, rootDir) {
  const urls = new Set();
  for (const { name } of compilation.getAssets()) {
    if (name === "service-worker.js" || name.endsWith(".map")) continue;
    urls.add("/" + name.replace(/^\/+/, ""));
  }
  const publicDir = path.join(rootDir, "public");
  if (fs.existsSync(publicDir)) {
    for (const file of fs.readdirSync(publicDir)) {
      if (file === "README.md" || file.startsWith(".")) continue;
      const abs = path.join(publicDir, file);
      if (fs.statSync(abs).isFile()) {
        urls.add("/" + file);
      }
    }
  }
  return [...urls];
}

/**
 * Minimal service worker: precache shell + static assets on this origin only;
 * navigations are network-first with index.html fallback; all other origins use the network.
 */
function buildKivuServiceWorkerSource(precacheUrls, buildHash) {
  const cacheName =
    "kivu-ims-" + String(buildHash).replace(/[^a-zA-Z0-9]/g, "-");
  const urlsJson = JSON.stringify(precacheUrls);
  const cacheNameJson = JSON.stringify(cacheName);
  return `'use strict';
var PRECACHE_URLS = ${urlsJson};
var CACHE_NAME = ${cacheNameJson};

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(function (cache) {
        return Promise.allSettled(
          PRECACHE_URLS.map(function (url) {
            return cache
              .add(new Request(url, { cache: 'reload' }))
              .catch(function () {});
          })
        );
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k.indexOf('kivu-ims-') === 0 && k !== CACHE_NAME;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match('/index.html');
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      return cached || fetch(req);
    })
  );
});
`;
}

/** Emit production service-worker.js (precache list from compilation + public/). */
class KivuServiceWorkerPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("KivuServiceWorkerPlugin", (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: "KivuServiceWorkerPlugin",
          stage: webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE
        },
        () => {
          if (!isProduction) return;
          const urls = collectKivuPrecacheUrls(compilation, __dirname);
          const hash = compilation.hash || compilation.fullHash || "build";
          const src = buildKivuServiceWorkerSource(urls, hash);
          compilation.emitAsset(
            "service-worker.js",
            new webpack.sources.RawSource(src)
          );
        }
      );
    });
  }
}

/** Copy `public/` to webpack output dir (manifest, PWA icons) — no extra dependency. */
class CopyPublicPlugin {
  apply(compiler) {
    compiler.hooks.afterEmit.tap("CopyPublicPlugin", (compilation) => {
      const outDir = compilation.options.output.path;
      const publicDir = path.join(__dirname, "public");
      if (!fs.existsSync(publicDir)) return;
      for (const name of fs.readdirSync(publicDir)) {
        if (name === "README.md") continue;
        const src = path.join(publicDir, name);
        const dest = path.join(outDir, name);
        const stat = fs.statSync(src);
        if (stat.isDirectory()) {
          fs.cpSync(src, dest, { recursive: true });
        } else {
          fs.copyFileSync(src, dest);
        }
      }
    });
  }
}
const ReactRefreshWebpackPlugin = require("@pmmmwh/react-refresh-webpack-plugin");
const TsconfigPathsPlugin = require("tsconfig-paths-webpack-plugin");
const { sentryWebpackPlugin } = require("@sentry/webpack-plugin");
const dotenv = require("dotenv");

// Load environment variables from .env.local or .env
// Try .env.local first, then fallback to .env
let envFile = dotenv.config({ path: path.resolve(__dirname, ".env.local") });
if (envFile.error) {
  envFile = dotenv.config({ path: path.resolve(__dirname, ".env") });
}
const env = envFile.parsed || {};
// Merge with process.env (process.env takes precedence)
const envVars = { ...env, ...process.env };

const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = !isProduction;

// Define environment variables to expose to the client
// Webpack convention: Only expose variables that start with REACT_APP_ (for security)
const processEnv = {};
Object.keys(envVars).forEach((key) => {
  if (key.startsWith("REACT_APP_")) {
    processEnv[key] = envVars[key];
  }
});

// Mandatory public origin: required for production builds; default for local dev server.
const containerBaseRaw = processEnv.REACT_APP_CONTAINER_BASE_URL;
const containerBase =
  typeof containerBaseRaw === "string" ? containerBaseRaw.trim() : "";
if (!containerBase) {
  if (isProduction) {
    throw new Error(
      "[webpack] REACT_APP_CONTAINER_BASE_URL is required for production builds. " +
        "Set the public HTTPS origin where this container app is deployed (scheme + host, no trailing slash), e.g. in CI or .env.local."
    );
  }
  processEnv.REACT_APP_CONTAINER_BASE_URL = "http://localhost:5173";
} else {
  processEnv.REACT_APP_CONTAINER_BASE_URL = containerBase;
}

// Add standard environment variables
processEnv.NODE_ENV = isProduction ? "production" : "development";
processEnv.DEV = isDevelopment;
processEnv.PROD = isProduction;
processEnv.MODE = isProduction ? "production" : "development";

module.exports = {
  mode: isProduction ? "production" : "development",
  entry: "./app/main.tsx",
  devtool: isProduction ? "source-map" : "eval-source-map",
  
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: isProduction ? "assets/[name].[contenthash].js" : "assets/[name].js",
    chunkFilename: isProduction ? "assets/[name].[contenthash].chunk.js" : "assets/[name].chunk.js",
    // Use absolute path instead of "auto" to prevent incorrect asset paths on hard refresh
    // When publicPath is "auto", assets are requested relative to current route, causing
    // issues when doing hard refresh on routes like /portal/orders/purchase
    publicPath: "/",
    clean: true
  },

  resolve: {
    extensions: [".tsx", ".ts", ".jsx", ".js"],
    plugins: [
      new TsconfigPathsPlugin({
        configFile: path.resolve(__dirname, "tsconfig.json")
      })
    ]
  },

  module: {
    rules: [
      {
        test: /\.(ts|tsx|jsx|js)$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: [
              ["@babel/preset-env", { modules: false }],
              ["@babel/preset-react", { runtime: "automatic" }],
              "@babel/preset-typescript"
            ],
            plugins: [
              isDevelopment && require.resolve("react-refresh/babel")
            ].filter(Boolean)
          }
        }
      },
      {
        test: /\.css$/,
        use: [
          "style-loader",
          "css-loader",
          {
            loader: "postcss-loader",
            options: {
                        postcssOptions: {
                          plugins: [
                            require("@tailwindcss/postcss"),
                            require("autoprefixer")
                          ]
                        }
            }
          }
        ]
      },
      {
        test: /\.(png|jpe?g|gif|svg|woff2?|eot|ttf|otf)$/i,
        type: "asset/resource",
        generator: {
          filename: "assets/[name].[contenthash][ext]"
        }
      }
    ]
  },

  plugins: [
    // Expose environment variables to the client code
    new webpack.DefinePlugin({
      // Define process as an object to support both static and dynamic property access
      // This allows process.env.NODE_ENV and process.env[variable] to both work
      "process": JSON.stringify({
        env: processEnv
      })
    }),

    new HtmlWebpackPlugin({
      template: "./index.html",
      inject: true,
      minify: isProduction
    }),

    new CopyPublicPlugin(),

    new KivuServiceWorkerPlugin(),

    new webpack.container.ModuleFederationPlugin({
      name: "container",
      filename: "remote.js",
      remotes: {
        // Remotes are loaded dynamically via RemoteComponent
        // No need to configure them here
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: "^18.3.1",
          eager: true
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^18.3.1",
          eager: true
        },
        "react-router-dom": {
          singleton: true,
          requiredVersion: "^7.8.0",
          eager: true
        },
        "react-redux": {
          singleton: true,
          requiredVersion: "^9.2.0",
          eager: true
        },
        "@reduxjs/toolkit": {
          singleton: true,
          eager: true
        },
        "@tanstack/react-query": {
          singleton: true,
          eager: true
        },
        "@kivunova/kivufrontendcommon": {
          singleton: true,
          eager: true
        }
      }
    }),

    isDevelopment && new ReactRefreshWebpackPlugin({
      overlay: false
    }),

    isProduction && process.env.REACT_APP_SENTRY_AUTH_TOKEN && sentryWebpackPlugin({
      authToken: process.env.REACT_APP_SENTRY_AUTH_TOKEN,
      org: "kivunova",
      project: process.env.REACT_APP_SENTRY_APP_NAME || "kivuimsuicontainerapp",
      sourcemaps: {
        assets: "./dist/**"
      },
      // Don't fail build on Sentry API errors (e.g. 504 gateway timeout)
      errorHandler: (err) => {
        console.warn("[Sentry] Source map upload failed (build continues):", err.message);
      }
    })
  ].filter(Boolean),

  devServer: {
    port: 5173,
    hot: true,
    historyApiFallback: {
      // Serve index.html for all routes to support SPA routing
      // This fixes hard refresh issues on MFE paths like /en/portal/orders/purchase
      index: "/index.html",
      disableDotRule: true
    },
    headers: {
      "Access-Control-Allow-Origin": "*"
    },
    // Ensure all routes fallback to index.html for SPA routing
    static: {
      directory: path.join(__dirname, "public"),
      publicPath: "/"
    }
  },

  optimization: {
    minimize: !isProduction ? false : true,
    splitChunks: false // Module Federation handles code splitting
  }
};
