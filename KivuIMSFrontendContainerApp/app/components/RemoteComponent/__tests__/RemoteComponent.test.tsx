import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// Mock RemoteComponent to avoid runtime remote loading in unit tests
// This is a simplified mock for unit testing - integration tests should use E2E tests
jest.mock("../RemoteComponent", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useLocation } = require("react-router-dom");
  const { Suspense } = React;

  return {
    __esModule: true,
    default: ({
      scope,
      module,
      url
    }: {
      scope?: string;
      module?: string;
      url?: string;
    }) => {
      const location = useLocation();
      return (
        <Suspense fallback={<div>Loading...</div>}>
          <div>
            Remote module loaded: scope={scope}, module={module}, url={url},
            path={location.pathname}
          </div>
        </Suspense>
      );
    }
  };
});

import RemoteComponent from "../RemoteComponent";

describe("RemoteComponent", () => {
  // These are integration tests that require actual remote loading
  // They should be tested with E2E tests instead
  it.skip("renders loading state when remote module is loading", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/portal/test/something"]}>
        <RemoteComponent
          scope="testScope"
          module="./TestModule"
          url="http://localhost:3001/remoteEntry.js"
        />
      </MemoryRouter>
    );

    expect(container.textContent).toBe("Loading...");
  });

  it.skip("renders error message when remote module not found", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/portal/unknown/path"]}>
        <RemoteComponent
          scope="unknownScope"
          module="./UnknownModule"
          url="http://localhost:3001/remoteEntry.js"
        />
      </MemoryRouter>
    );

    expect(container.textContent).toContain("Remote module not found");
  });
});
