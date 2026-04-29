const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const ReactRefreshWebpackPlugin = require("@pmmmwh/react-refresh-webpack-plugin");
const TsconfigPathsPlugin = require("tsconfig-paths-webpack-plugin");
const { sentryWebpackPlugin } = require("@sentry/webpack-plugin");
const dotenv = require("dotenv");

// Load environment variables from .env.local or .env
let envFile = dotenv.config({ path: path.resolve(__dirname, ".env.local") });
if (envFile.error) {
  envFile = dotenv.config({ path: path.resolve(__dirname, ".env") });
}
const env = envFile.parsed || {};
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
    publicPath: "auto",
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

    new webpack.container.ModuleFederationPlugin({
      name: "productAndCategoryMFE",
      filename: "remoteEntry.js",
      exposes: {
        "./inventoryManagement": "./app/InventoryManagementMFE.tsx"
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
      project: process.env.REACT_APP_SENTRY_APP_NAME || "kivuims-product-and-category-mfe",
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
    port: 5174,
    hot: true,
    historyApiFallback: true,
    headers: {
      "Access-Control-Allow-Origin": "*"
    }
  },

  optimization: {
    minimize: !isProduction ? false : true,
    splitChunks: false
  }
};
