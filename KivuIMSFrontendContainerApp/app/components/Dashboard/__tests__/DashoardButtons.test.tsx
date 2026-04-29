// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { render } from "@testing-library/react";
import { AddMetricButton, FilterButton } from "../DashboardButton";

describe("Dashboard Buttons", () => {
  it("renders FilterButton and AddMetricButton correctly", () => {
    const { asFragment } = render(
      <>
        <FilterButton />
        <AddMetricButton />
      </>
    );
    expect(asFragment()).toMatchSnapshot();
  });
});
