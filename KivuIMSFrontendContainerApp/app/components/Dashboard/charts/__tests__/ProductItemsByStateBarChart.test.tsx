import React from "react";
import { render } from "@testing-library/react";
import ProductItemsByStateBarChart from "../ProductItemsByStateBarChart";

const sample = [
  { label: "Created", value: 0 },
  { label: "In Stock", value: 50 },
  { label: "Sold", value: 3 }
];

const stripDynamicClasses = (html: string): string =>
  html.replace(/css-[a-z0-9]+-Mui[A-Za-z-]+/g, "css-MUI_CLASS");

describe("ProductItemsByStateBarChart", () => {
  it("renders chart surface", () => {
    const { container } = render(<ProductItemsByStateBarChart data={sample} />);
    expect(
      container.querySelector(".MuiChartsSurface-root")
    ).toBeInTheDocument();
  });

  it("returns null when data is empty", () => {
    const { container } = render(<ProductItemsByStateBarChart data={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("matches snapshot", () => {
    const { container } = render(<ProductItemsByStateBarChart data={sample} />);
    expect(stripDynamicClasses(container.innerHTML)).toMatchSnapshot();
  });
});
