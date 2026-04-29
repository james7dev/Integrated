# Kivu IMS Order Management Micro-Frontend (MFE)

A micro-frontend module for managing Orders, Invoices, Payments, and Receipts in the Kivu IMS system. This MFE is part of the Kivu IMS micro-frontend architecture and is loaded dynamically by the Container application.

## Overview

This MFE handles all order and finance-related functionality:
- **Purchase Orders** - Create and manage purchase orders
- **Sales Orders** - Create and manage sales orders
- **Invoices** - Generate and track invoices
- **Payments** - Process and record payments
- **Receipts** - Generate and manage receipts

## Architecture

This package is configured as a **Module Federation Remote**, exposing its components to the Container application via `@originjs/vite-plugin-federation`.

- **Port**: 5175 (development)
- **Exposed Module**: `./orderManagement`
- **Scope**: `orderManagementMFE`

## Status

⚠️ **Phase 3 - In Progress**: This MFE is currently being implemented. The basic structure is set up, but full functionality will be available after Phase 3 completion.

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

The MFE will be available at `http://localhost:5175`.

**Note**: When running standalone, the MFE provides its own providers and routing. For full integration testing, run it alongside the Container.

#### Integrated Development (Recommended)

For full integration testing, run both the Container and this MFE:

**Terminal 1 - Container:**
```bash
cd ../KivuIMSUIContainerApp
npm run dev
# Runs on http://localhost:5173
```

**Terminal 2 - OrderManagementMFE:**
```bash
cd ../KivuIMSOrderManagementMFE
npm run dev
# Runs on http://localhost:5175
```

The Container will automatically load this MFE when navigating to `/portal/orders/*` or `/portal/finance/*` routes.

### Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory, with the remote entry point at `dist/assets/remoteEntry.js`.

## Module Federation Configuration

### Exposed Components

The MFE will expose the following routes via `app/remoteEntry.tsx` (to be implemented in Phase 3):

- `/orders/purchase` - Purchase order list
- `/orders/purchase/:orderId` - Purchase order detail
- `/orders/sales` - Sales order list
- `/orders/sales/:orderId` - Sales order detail
- `/orders/invoices` - Invoice list
- `/orders/invoices/:invoiceId` - Invoice detail
- `/orders/payments` - Payment list
- `/orders/payments/:paymentId` - Payment detail
- `/finance/receipts` - Receipt list
- `/finance/receipts/:receiptId` - Receipt detail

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
│   ├── Orders/          # Order management components (to be cleaned up in Phase 3)
│   ├── Invoice/         # Invoice components (to be cleaned up in Phase 3)
│   ├── Payment/         # Payment components (to be cleaned up in Phase 3)
│   ├── Receipt/         # Receipt components (to be cleaned up in Phase 3)
│   └── common/          # Shared UI components
├── hooks/
│   └── api/
│       ├── usePurchaseOrder.ts
│       ├── useSalesOrder.ts
│       ├── useInvoice.ts
│       ├── usePayment.ts
│       └── useReceipt.ts
├── store/
│   └── slices/
│       ├── purchaseOrderSlice.ts
│       ├── salesOrderSlice.ts
│       ├── invoiceSlice.ts
│       ├── paymentSlice.ts
│       └── receiptSlice.ts
├── Graphql/
│   └── querries/
│       ├── purchaseOrderQuery.ts
│       ├── salesOrderQuery.ts
│       ├── invoiceQuery.ts
│       ├── paymentQuery.ts
│       └── receiptQuery.ts
└── remoteEntry.tsx      # Module Federation entry point (placeholder)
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

- `VITE_MFE_PORT_5175_URL` - Production URL for this MFE (used by Container)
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

3. Update the Container's environment variable `VITE_MFE_PORT_5175_URL` to point to the deployed MFE URL

4. The Container will automatically load the MFE from the configured URL

## Integration with Container

The Container application loads this MFE dynamically when users navigate to order/finance routes:

- `/portal/orders/purchase`
- `/portal/orders/purchase/:orderId`
- `/portal/orders/sales`
- `/portal/orders/sales/:orderId`
- `/portal/orders/invoices`
- `/portal/orders/invoices/:invoiceId`
- `/portal/orders/payments`
- `/portal/orders/payments/:paymentId`
- `/portal/finance/receipts`
- `/portal/finance/receipts/:receiptId`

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

## Phase 3 Implementation Plan

This MFE will be fully implemented in Phase 3, which includes:

1. Clean up non-Order components
2. Create proper remote entry point with routing
3. Update Container to use RemoteComponent for order routes
4. Copy common components
5. Update all imports to use common package
6. Testing and integration

## Troubleshooting

### Module Federation Issues

If the Container can't load this MFE:

1. Verify the MFE is running on port 5175
2. Check that `remoteEntry.js` is accessible at `http://localhost:5175/assets/remoteEntry.js`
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
- **KivuIMSProductAndCategoryMFE** - Products and Categories MFE
- **@kivunova/kivufrontendcommon** - Shared common package

## License

[Your License Here]

---

Built with ❤️ as part of the Kivu IMS micro-frontend architecture.
