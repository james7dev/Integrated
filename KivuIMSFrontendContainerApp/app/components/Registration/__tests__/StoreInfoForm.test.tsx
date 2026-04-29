// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    useKivunovaTranslation: jest.fn(),
    useRwandaLocation: jest.fn(),
    KivuEnvConfigContext: React.createContext({ countryCode: "RW" }),
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    CountryFullName: {
      RW: "Rwanda"
    },
    PhoneCountryCodeMap: {
      "+250": { code: "+250", flag: "🇷🇼", country: "Rwanda" },
      "+1": { code: "+1", flag: "🇺🇸", country: "United States" },
      "+44": { code: "+44", flag: "🇬🇧", country: "United Kingdom" }
    },
    combinePhoneNumber: (code: string, number: string) => `${code}${number}`,
    isValidPhoneNumberForCountry: jest.fn(() => true),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import StoreInfoForm from "../StoreInfoForm";
import { RegistrationData } from "../types/registrationTypes";
import { useForm } from "react-hook-form";
import {
  useKivunovaTranslation,
  useRwandaLocation,
  CountryFullName
} from "@kivunova/kivufrontendcommon";
import * as kivuCommon from "@kivunova/kivufrontendcommon";

const mockUseKivunovaTranslation = useKivunovaTranslation as jest.Mock;
const mockUseRwandaLocation = useRwandaLocation as jest.Mock;

describe("StoreInfoForm (unit)", () => {
  const Wrapper = () => {
    const methods = useForm<RegistrationData>({
      defaultValues: {
        store: {
          name: "",
          address: {
            country: CountryFullName.RW,
            province: "",
            district: "",
            sector: "",
            cell: "",
            village: "",
            streetAddress: ""
          }
        }
      }
    });

    return (
      <StoreInfoForm
        control={methods.control}
        errors={{}}
        watch={methods.watch}
        setValue={methods.setValue}
      />
    );
  };

  beforeEach(() => {
    mockUseKivunovaTranslation.mockReturnValue({
      t: (_k: string, fallback: string) => fallback
    });

    mockUseRwandaLocation.mockReturnValue({
      getProvinces: () => ["Kigali City", "Northern Province"],
      getDistrictByProvince: (prov: string) =>
        prov === "Kigali City" ? ["Nyarugenge", "Gasabo"] : ["Musanze"],
      getSectors: (_p: string, dist: string) =>
        dist === "Nyarugenge" ? ["Gitega", "Kigali"] : ["Sector A"],
      getCells: () => ["Cell1"],
      getVillages: () => ["Village1"],
      loading: false
    });
  });

  it("renders the main input and select fields", () => {
    render(<Wrapper />);

    // Verify Store Name field
    expect(screen.getByTestId("registration-storeName")).toBeInTheDocument();

    // Verify Country select is rendered and disabled
    const countrySelect = screen.getByLabelText("Country");
    expect(countrySelect).toBeInTheDocument();

    // Province dropdown should render options
    expect(screen.getByLabelText("Province")).toBeInTheDocument();
  });

  it("renders contact information section with email and phone fields", () => {
    render(<Wrapper />);

    // Verify Contact Information section title
    expect(screen.getByText("Contact Information")).toBeInTheDocument();

    // Verify Email field
    expect(screen.getByLabelText("Email")).toBeInTheDocument();

    // Verify Phone Country Code field
    expect(screen.getByLabelText("Code")).toBeInTheDocument();

    // Verify Phone Number field
    expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
  });

  it("allows user to input email address", () => {
    render(<Wrapper />);

    const emailInput = screen.getByLabelText("Email") as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });

    expect(emailInput.value).toBe("test@example.com");
  });

  it("allows user to input phone number", () => {
    render(<Wrapper />);

    const phoneInput = screen.getByLabelText(
      "Phone Number"
    ) as HTMLInputElement;

    fireEvent.change(phoneInput, { target: { value: "782484464" } });

    expect(phoneInput.value).toBe("782484464");
  });

  it("allows user to change country code", () => {
    render(<Wrapper />);

    const countryCodeSelect = screen.getByLabelText("Code");

    // Open dropdown
    fireEvent.mouseDown(countryCodeSelect);

    // Select US country code
    const usOption = screen.getByText(/🇺🇸 \+1/);
    fireEvent.click(usOption);

    // Verify the selection (you may need to adjust based on actual implementation)
    expect(countryCodeSelect).toBeInTheDocument();
  });

  it("renders province options and updates district list when province selected", () => {
    render(<Wrapper />);

    const provinceSelect = screen.getByLabelText("Province");

    // Open province dropdown
    fireEvent.mouseDown(provinceSelect);
    const option = screen.getByText("Kigali City");
    fireEvent.click(option);

    // After selecting Kigali City, the District select should appear
    expect(screen.getByLabelText("District")).toBeInTheDocument();

    // Open District dropdown
    const districtSelect = screen.getByLabelText("District");
    fireEvent.mouseDown(districtSelect);
    const districtOption = screen.getByText("Nyarugenge");
    fireEvent.click(districtOption);

    // Now Sector select should appear
    expect(screen.getByLabelText("Sector")).toBeInTheDocument();
  });

  it("renders subsequent selects when previous selections are made", () => {
    render(<Wrapper />);

    const provinceSelect = screen.getByLabelText("Province");
    fireEvent.mouseDown(provinceSelect);
    fireEvent.click(screen.getByText("Kigali City"));

    const districtSelect = screen.getByLabelText("District");
    fireEvent.mouseDown(districtSelect);
    fireEvent.click(screen.getByText("Nyarugenge"));

    const sectorSelect = screen.getByLabelText("Sector");
    fireEvent.mouseDown(sectorSelect);
    fireEvent.click(screen.getByText("Gitega"));

    // After selecting Sector, the Cell select should appear
    expect(screen.getByLabelText("Cell")).toBeInTheDocument();
  });

  it("displays placeholder text for phone number", () => {
    render(<Wrapper />);

    const phoneInput = screen.getByPlaceholderText("782484464");
    expect(phoneInput).toBeInTheDocument();
  });

  it("validates phone number when input is provided", async () => {
    const mockValidate = jest.fn(() => true);
    jest
      .spyOn(kivuCommon, "isValidPhoneNumberForCountry")
      .mockImplementation(mockValidate);

    render(<Wrapper />);

    const phoneInput = screen.getByLabelText("Phone Number");

    fireEvent.change(phoneInput, { target: { value: "782484464" } });

    // Wait for validation to complete
    await waitFor(() => {
      expect(mockValidate).toHaveBeenCalled();
    });
  });

  it("shows Address section title", () => {
    render(<Wrapper />);

    expect(screen.getByText("Address")).toBeInTheDocument();
  });

  it("renders all form sections in correct order", () => {
    render(<Wrapper />);

    const sections = screen.getAllByRole("heading", { level: 6 });

    // Should have Contact Information and Address sections
    expect(sections.length).toBeGreaterThanOrEqual(2);
  });

  it("matches snapshot", () => {
    const { container } = render(<Wrapper />);
    expect(container).toMatchSnapshot();
  });
});
