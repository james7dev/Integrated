import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import AddressDisplay from "../AddressDisplay/AddressDisplay";
import { Address } from "@kivunova/kivufrontendcommon";

const theme = createTheme();

describe("AddressDisplay", () => {
  const fullAddress: Address = {
    country: "Rwanda",
    province: "Kigali",
    district: "Nyarugenge",
    sector: "Nyamirambo",
    cell: "Nyamirambo",
    village: "Nyamirambo",
    streetAddress: "101 Main St"
  };

  const partialAddress: Address = {
    country: "Rwanda",
    province: "Kigali",
    district: "Gasabo"
  };

  describe("Rendering", () => {
    it("renders nothing when address is not provided", () => {
      const { container } = render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={undefined} />
        </ThemeProvider>
      );

      expect(container.firstChild).toBeNull();
    });

    it("renders nothing when address has no fields", () => {
      const emptyAddress: Address = {};
      const { container } = render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={emptyAddress} />
        </ThemeProvider>
      );

      expect(container.firstChild).toBeNull();
    });

    it("renders title and divider when showTitle is true (default)", () => {
      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={fullAddress} />
        </ThemeProvider>
      );

      expect(screen.getByText("Address")).toBeInTheDocument();
    });

    it("does not render title when showTitle is false", () => {
      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={fullAddress} showTitle={false} />
        </ThemeProvider>
      );

      expect(screen.queryByText("Address")).not.toBeInTheDocument();
    });

    it("renders all address fields when provided", () => {
      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={fullAddress} />
        </ThemeProvider>
      );

      expect(screen.getByText("Country")).toBeInTheDocument();
      expect(screen.getByText("Rwanda")).toBeInTheDocument();
      expect(screen.getByText("Province")).toBeInTheDocument();
      expect(screen.getByText("Kigali")).toBeInTheDocument();
      expect(screen.getByText("District")).toBeInTheDocument();
      expect(screen.getByText("Nyarugenge")).toBeInTheDocument();
      expect(screen.getByText("Sector")).toBeInTheDocument();
      expect(screen.getAllByText("Nyamirambo").length).toBeGreaterThan(0);
      expect(screen.getByText("Cell")).toBeInTheDocument();
      expect(screen.getByText("Village")).toBeInTheDocument();
      expect(screen.getByText("Street Address")).toBeInTheDocument();
      expect(screen.getByText("101 Main St")).toBeInTheDocument();
    });

    it("renders only provided address fields", () => {
      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={partialAddress} />
        </ThemeProvider>
      );

      expect(screen.getByText("Country")).toBeInTheDocument();
      expect(screen.getByText("Rwanda")).toBeInTheDocument();
      expect(screen.getByText("Province")).toBeInTheDocument();
      expect(screen.getByText("Kigali")).toBeInTheDocument();
      expect(screen.getByText("District")).toBeInTheDocument();
      expect(screen.getByText("Gasabo")).toBeInTheDocument();

      expect(screen.queryByText("Sector")).not.toBeInTheDocument();
      expect(screen.queryByText("Cell")).not.toBeInTheDocument();
      expect(screen.queryByText("Village")).not.toBeInTheDocument();
      expect(screen.queryByText("Street Address")).not.toBeInTheDocument();
    });

    it("renders only street address when only that is provided", () => {
      const streetOnly: Address = {
        streetAddress: "123 Test St"
      };

      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={streetOnly} />
        </ThemeProvider>
      );

      expect(screen.getByText("Street Address")).toBeInTheDocument();
      expect(screen.getByText("123 Test St")).toBeInTheDocument();
      expect(screen.queryByText("Country")).not.toBeInTheDocument();
    });
  });

  describe("Field Labels", () => {
    it("renders correct field labels", () => {
      render(
        <ThemeProvider theme={theme}>
          <AddressDisplay address={fullAddress} />
        </ThemeProvider>
      );

      const labels = [
        "Country",
        "Province",
        "District",
        "Sector",
        "Cell",
        "Village",
        "Street Address"
      ];

      labels.forEach((label) => {
        expect(screen.getByText(label)).toBeInTheDocument();
      });
    });
  });
});
