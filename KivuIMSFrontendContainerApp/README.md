# Kivu IMS Frontend Container App

A modern, scalable Inventory Management System built with React, TypeScript, and Micro-Frontend architecture.

## Contributor Guide

Start with `AGENTS.md` for repository conventions, workflows, and local setup tips tailored to this project.

## Native apps (shells)

This repository is the **web** SPA. Optional **native wrappers** load the same deployed app in a WebView (mobile) or Electron window (desktop). They live **next to** this repo, not inside it:

| Shell | Folder (sibling of `KivuIMSUIContainerApp`) | Quick docs |
|-------|---------------------------------------------|------------|
| **Mobile (Capacitor)** | `KivuIMS-Shell-Mobile` | [Design](docs/NATIVE-SHELLS-DESIGN.md) · [Task breakdown](docs/NATIVE-SHELLS-TASK-BREAKDOWN.md) |
| **Desktop (Electron)** | `KivuIMS-Shell-Desktop` | [Public URL / env](docs/ENV-PUBLIC-URL.md) · [Phase 0 checklist](docs/PHASE-0-CHECKLIST.md) |

Push each shell to its **own** Git repository when you are ready ([repo setup](docs/NATIVE-SHELLS-REPO-SETUP.md)).

The container exposes a public **`/download-apps`** page (and localized paths like `/fr/download-apps`) with install instructions. **Windows** and **Mac** desktop links come from **`GET /api/public/desktop-installers`** on the same origin as `REACT_APP_GQL_ENDPOINT` (see membership service desktop-releases). Mobile store buttons show “coming soon” copy until you wire URLs from your own source.

## 🚀 Features

### Core Features

- **Multi-Language Support** - English and Kinyarwanda with i18next
- **Dark/Light Theme** - Comprehensive theme system with auto-detection
- **Real-time Notifications** - In-app notifications with browser notifications
- **Role-based Access Control** - Super Admin, Store Admin, Manager, Employee roles
- **Multi-store Support** - Manage multiple stores from a single interface
- **Responsive Design** - Mobile-first design with Material-UI

### Advanced Features

- **Micro-Frontend Architecture** - Modular, scalable frontend architecture with Module Federation
- **Global Audit Log System** - Track all user actions and system events
- **Enhanced Error Handling** - Comprehensive error boundaries and user-friendly error pages
- **Environment Configuration** - Flexible configuration for different environments
- **User Profile Management** - Complete user profile and preferences management

### Technical Features

- **TypeScript** - Full type safety and better developer experience
- **React Router v7** - Modern routing with data loading
- **Material-UI v6** - Modern, accessible UI components
- **Redux Toolkit** - State management with RTK Query
- **Module Federation** - Dynamic micro-frontend loading via `@originjs/vite-plugin-federation`
- **PWA Ready** - Progressive Web App capabilities

## Micro-Frontend Architecture

This Container application orchestrates multiple micro-frontends (MFEs):

### Integrated MFEs

1. **ProductAndCategoryMFE** (Port 5174)
   - Products management
   - Categories management
   - Product items tracking
   - Routes: `/portal/inventory/*`

2. **OrderManagementMFE** (Port 5175)
   - Purchase orders
   - Sales orders
   - Invoices
   - Payments
   - Receipts
   - Routes: `/portal/orders/*`, `/portal/finance/*`

### Container Responsibilities

The Container handles:
- Authentication and authorization
- Company and store management
- Employee management
- User profile
- Dashboard
- Global navigation and layout (AppShell)
- Routing and MFE orchestration
- Shared providers (Auth, i18n, Redux, React Query, AlertBanner)

## Getting Started

### Using environment variables with .npmrc

Modify your .npmrc

```
@kivunova:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_FE_COMMON_TOKEN}
```

Load the token locally: Before running npm install, you'll need to load the token.

One time command: ask for PAT TOKEN

```
export GH_FE_COMMON_TOKEN=YOUR_PAT_TOKEN
```

### Installation

Install the dependencies:

```bash
npm install
```

### Development

#### Running the Container Only

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

**Note**: Without the MFEs running, inventory and order routes will not load. For full functionality, run the MFEs as well.

#### Running with Micro-Frontends (Recommended)

For full development experience, run the Container and all MFEs:

**Terminal 1 - Container:**
```bash
cd KivuIMSUIContainerApp
npm run dev
# Runs on http://localhost:5173
```

**Terminal 2 - ProductAndCategoryMFE:**
```bash
cd KivuIMSProductAndCategoryMFE
npm run dev
# Runs on http://localhost:5174
```

**Terminal 3 - OrderManagementMFE:**
```bash
cd KivuIMSOrderManagementMFE
npm run dev
# Runs on http://localhost:5175
```

The Container will automatically load the MFEs when navigating to their respective routes.

#### Using concurrently (Optional)

You can use `concurrently` to run all packages in one terminal:

```bash
# Install concurrently globally (optional)
npm install -g concurrently

# Run all packages
concurrently \
  "cd KivuIMSUIContainerApp && npm run dev" \
  "cd KivuIMSProductAndCategoryMFE && npm run dev" \
  "cd KivuIMSOrderManagementMFE && npm run dev"
```

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.

## Local Development Notes

### Environment Setup

1. Copy `.env.local.example` to `.env.local` and update values if needed:

```bash
cp .env.local.example .env.local
```

2. Configure MFE URLs (for production):
   - `VITE_MFE_PORT_5174_URL` - ProductAndCategoryMFE URL
   - `VITE_MFE_PORT_5175_URL` - OrderManagementMFE URL

### Common Package Setup

The project depends on `@kivunova/kivufrontendcommon` which is included as a local file dependency during development. If you cloned the common package to `../KivuFrontendCommon`, npm install will pick it up automatically.

To work on the common package locally, use one of these approaches:

1. **Local file dependency (recommended)**:
   - Clone `KivuFrontendCommon` to the same parent directory as this repo (`../KivuFrontendCommon`).
   - Run `npm install` from this project — it will use the local folder.

2. **npm link (alternative)**:
   - In the `KivuFrontendCommon` folder run:
     ```bash
     npm install
     npm run build
     sudo npm link
     ```
   - In this repo run:
     ```bash
     npm link @kivunova/kivufrontendcommon
     ```
   - Note: global linking may require elevated permissions on macOS; the file: approach avoids permission prompts.

3. **Published package**:
   - If you publish changes to the common package to the GitHub Package Registry, bump the version in the common package, then run `npm install` in this repo to update.

### MFE Development Setup

For local MFE development:

1. Clone the MFE repositories to the same parent directory:
   ```bash
   # From parent directory
   git clone https://github.com/kivunova/KivuIMSProductAndCategoryMFE.git
   git clone https://github.com/kivunova/KivuIMSOrderManagementMFE.git
   ```

2. Install dependencies in each MFE:
   ```bash
   cd KivuIMSProductAndCategoryMFE && npm install
   cd ../KivuIMSOrderManagementMFE && npm install
   ```

3. Run all packages as described in the Development section above.

### Module Federation Configuration

The Container is configured to consume MFEs via Module Federation. Configuration is in:
- `vite.config.ts` - Module Federation plugin configuration
- `@kivunova/kivufrontendcommon/app/tenantConfig/config.ts` - Remote tenant configuration

In development, MFEs are loaded from `http://localhost:5174` and `http://localhost:5175`. In production, configure the URLs via environment variables.
