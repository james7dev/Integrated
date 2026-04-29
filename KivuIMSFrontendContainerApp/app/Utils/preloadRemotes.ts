import { importRemote } from "@module-federation/utilities";
import { RemoteTenantConfig } from "@kivunova/kivufrontendcommon";

/**
 * Preload remote entry scripts by injecting modulepreload link tags
 * This is a lightweight approach that downloads remoteEntry.js files
 * without fully initializing the remotes
 */
export const preloadRemoteEntries = () => {
  RemoteTenantConfig.forEach((tenant) => {
    const remoteEntryUrl = `${tenant.remoteUrl}/remoteEntry.js`;

    const link = document.createElement("link");
    link.rel = "modulepreload";
    link.href = remoteEntryUrl;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  });
};

/**
 * Warm up remotes by initializing federation runtime
 * This is more aggressive - actually loads and initializes the remotes
 * for near-instant navigation when routes are accessed
 */
export const warmupRemotes = async () => {
  const warmupPromises = RemoteTenantConfig.map((tenant) =>
    tenant.routes.map(async (route) => {
      try {
        await importRemote({
          url: tenant.remoteUrl,
          scope: route.scope,
          module: route.module
        });
      } catch (error) {
        console.warn(`Failed to warmup ${tenant.appName}:`, error);
      }
    })
  ).flat();

  await Promise.all(warmupPromises);
};
