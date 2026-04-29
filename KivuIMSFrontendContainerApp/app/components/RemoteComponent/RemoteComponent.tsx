import React, { lazy, Suspense, useMemo } from "react";
import { importRemote } from "@module-federation/utilities";
import { ErrorBoundary } from "react-error-boundary";
import MFEErrorFallback from "./MFEErrorFallback";
import MFESkeleton from "./MFESkeleton";

export interface RemoteComponentProps {
  scope: string;
  module: string;
  url: string;
}

const RemoteComponent: React.FC<RemoteComponentProps> = ({
  scope,
  module,
  url
}) => {
  // Memoize so lazy() isn't recreated on every render
  const LazyComponent = useMemo(
    () => lazy(() => importRemote({ url, scope, module })),
    [url, scope, module]
  );

  return (
    <ErrorBoundary
      FallbackComponent={MFEErrorFallback}
      key={`${url}-${module}`}
    >
      <Suspense fallback={<MFESkeleton />}>
        <LazyComponent />
      </Suspense>
    </ErrorBoundary>
  );
};

export default RemoteComponent;
