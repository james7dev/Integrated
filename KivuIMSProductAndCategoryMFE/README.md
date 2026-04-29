# Kivu IMS Product and Category Micro-Frontend (MFE)

A micro-frontend module for managing Products and Categories in the Kivu IMS system. This MFE is part of the Kivu IMS micro-frontend architecture and is loaded dynamically by the Container application.

## Backend enums (GraphQL / products service)

Product forms and mutations use the same wire values as the **Kivu IMS GraphQL API** (via the proxy) and the **products-and-category** service.

### Selling mode (`SellingMode`)

| Wire value     | UI label (MFE)        |
|----------------|------------------------|
| `SINGLE_ITEM`  | Single Item            |
| `UNIT_BASED`   | Unit Based (Piece)     |
| `MEASURED`     | Measured Quantity      |

- **Single item / unit based:** base unit is fixed to `UNIT` in the UI.
- **Measured:** user picks a non-`UNIT` base unit from the list below.

### Base unit (`BaseUnit`)

Wire values are **uppercase enum names** sent as strings (e.g. in `CreateProductInput.baseUnit`).

| Wire value | Typical use   | UI label (MFE)              |
|------------|---------------|-----------------------------|
| `UNIT`     | Countable     | Unit                        |
| `KG`       | Weight        | Kilogram (kg)               |
| `G`        | Weight        | Gram (g)                    |
| `L`        | Volume        | Liter (L)                   |
| `ML`       | Volume        | Milliliter (ml)             |
| `M`        | Length        | Meter (m)                   |
| `CM`       | Length        | Centimeter (cm)             |
| `MM`       | Length        | Millimeter (mm)             |
| `SQCM`     | Area          | Square Centimeter (cm²)     |
| `OZ`       | Weight        | Ounce (oz)                  |
| `LB`       | Weight        | Pound (lb)                  |
| `BOTTLE`   | Container     | Bottle                      |

**Legacy inputs:** older data or clients may send `LITER` or `METER`; the MFE normalizes these to `L` and `M` before calling GraphQL.

## Overview

This MFE handles all inventory-related functionality:
- **Products Management** - Create, read, update, and delete products
- **Product Items** - Manage individual product items with detailed tracking
- **Categories** - Organize products with hierarchical category structure

## Architecture

This package is configured as a **Module Federation Remote**, exposing its components to the Container application via `@originjs/vite-plugin-federation`.

- **Port**: 5174 (development)
- **Exposed Module**: `./inventoryManagement`
- **Scope**: `productAndCategoryMFE`

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Access to `@kivunova/kivufrontendcommon` package (see authentication setup below)

### Authentication Setup

The project depends on `@kivunova/kivufrontendcommon` from GitHub Packages. Set up authentication:

1. Modify your `.npmrc`:
```
@kivunova:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_FE_COMMON_TOKEN}
```

2. Export your GitHub Personal Access Token:
```bash
export GH_FE_COMMON_TOKEN=YOUR_PAT_TOKEN
```

### Installation

```bash
npm install
```

### Development

#### Standalone Development

Run the MFE independently for development/testing:

```bash
npm run dev
```

The MFE will be available at `http://localhost:5174`.

**Note**: When running standalone, the MFE provides its own providers and routing. For full integration testing, run it alongside the Container.

#### Integrated Development (Recommended)

For full integration testing with Module Federation, **MFEs must be built and served with `vite preview`** because `@originjs/vite-plugin-federation` doesn't serve `remoteEntry.js` in dev mode.

**Terminal 1 - Container:**
```bash
cd ../KivuIMSUIContainerApp
npm run dev
# Runs on http://localhost:5173
```

**Terminal 2 - ProductAndCategoryMFE (Build & Preview):**
```bash
cd ../KivuIMSProductAndCategoryMFE
npm run build
npm run preview -- --port 5174
# Serves built assets on http://localhost:5174
```

**Important**: Use `vite preview` instead of `vite dev` for Module Federation integration. The Container will automatically load this MFE when navigating to `/portal/inventory/*` routes.

### Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory, with the remote entry point at `dist/assets/remoteEntry.js`.

## Module Federation Configuration

### Exposed Components

The MFE exposes the following routes via `app/remoteEntry.tsx`:

- `/products` - Product list
- `/products/:productId` - Product detail page
- `/products/:productId/items/:itemId` - Product item detail
- `/categories` - Category list

### Shared Dependencies

The following dependencies are shared with the Container:

- `react` (singleton)
- `react-dom` (singleton)
- `react-router-dom` (singleton)
- `@reduxjs/toolkit` (singleton)
- `react-redux` (singleton)
- `@tanstack/react-query` (singleton)
- `@kivunova/kivufrontendcommon` (singleton)

## Project Structure

```
app/
├── components/
│   ├── Products/          # Product management components
│   ├── Category/          # Category management components
│   └── common/            # Shared UI components (AlertBanner, CommonLoader, etc.)
├── hooks/
│   └── api/
│       ├── useProduct.ts
│       ├── useProductItem.ts
│       └── useCategory.ts
├── store/
│   └── slices/
│       ├── productSlice.ts
│       ├── productItemSlice.ts
│       └── categorySlice.ts
├── Graphql/
│   └── querries/
│       ├── productQuery.ts
│       ├── productItemQuery.ts
│       └── categoryQuery.ts
└── remoteEntry.tsx        # Module Federation entry point
```

## Dependencies

### Core Dependencies

- **React 18.3.1** - UI library
- **TypeScript** - Type safety
- **Vite 6** - Build tool
- **Material-UI v6** - UI components
- **Redux Toolkit** - State management
- **React Router v7** - Routing
- **@tanstack/react-query** - Data fetching

### Shared Package

- **@kivunova/kivufrontendcommon** - Shared utilities, constants, types, and GraphQL utilities

## Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Linting and Formatting

```bash
# Check linting
npm run lint

# Fix linting issues
npm run lint:fix

# Check formatting
npm run format:check

# Format code
npm run format
```

## Deployment

### Environment Variables

For production deployment, configure the following:

- `VITE_MFE_PORT_5174_URL` - Production URL for this MFE (used by Container)
- `VITE_SENTRY_AUTH_TOKEN` - Sentry authentication token
- `VITE_SENTRY_APP_NAME` - Sentry project name

### Build Output

The production build generates:
- `dist/assets/remoteEntry.js` - Module Federation entry point
- `dist/assets/*.js` - Application chunks
- `dist/assets/*.css` - Stylesheets

### Deployment Steps

1. Build the MFE:
   ```bash
   npm run build
   ```

2. Deploy the `dist/` directory to your hosting platform

3. Update the Container's environment variable `VITE_MFE_PORT_5174_URL` to point to the deployed MFE URL

4. The Container will automatically load the MFE from the configured URL

## Integration with Container

The Container application loads this MFE dynamically when users navigate to inventory routes:

- `/portal/inventory/products`
- `/portal/inventory/products/:productId`
- `/portal/inventory/products/:productId/items/:itemId`
- `/portal/inventory/categories`

The Container handles:
- Authentication and authorization
- Global navigation and layout
- Shared Redux store (in production)
- Common providers (Auth, i18n, AlertBanner)

## Development Notes

- **Standalone Mode**: The MFE can run independently for development, but some features (like authentication) are simplified
- **Shared State**: In production, the Container provides the Redux store. For standalone development, the MFE uses its own minimal store
- **Common Components**: Some common components (AlertBanner, CommonLoader) are duplicated in the MFE for simplicity
- **GraphQL**: The MFE uses `@kivunova/kivufrontendcommon` for GraphQL utilities, with Sentry error handling added locally

## Troubleshooting

### Module Federation Issues

If the Container can't load this MFE:

1. Verify the MFE is running on port 5174
2. Check that `remoteEntry.js` is accessible at `http://localhost:5174/assets/remoteEntry.js`
3. Verify the Container's `vite.config.ts` has the correct remote configuration
4. Check browser console for Module Federation errors

### Build Issues

If the build fails:

1. Ensure all dependencies are installed: `npm install`
2. Verify `@kivunova/kivufrontendcommon` is accessible
3. Check that all imports use the common package (not local utilities)
4. Run `npm run lint` to check for code issues

## Related Packages

- **KivuIMSUIContainerApp** - Main container application
- **KivuIMSOrderManagementMFE** - Orders, Invoices, Payments, Receipts MFE
- **@kivunova/kivufrontendcommon** - Shared common package

## License

[Your License Here]

---

Built with ❤️ as part of the Kivu IMS micro-frontend architecture.
