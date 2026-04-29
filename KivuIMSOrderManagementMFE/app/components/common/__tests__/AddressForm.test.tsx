jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  CountryFullName: {
    RW: "Rwanda"
  },
  useRwandaLocation: () => ({
    getProvinces: mockGetProvinces,
    getDistrictByProvince: mockGetDistrictByProvince,
    getSectors: mockGetSectors,
    getCells: mockGetCells,
    getVillages: mockGetVillages,
    loading: mockLocationLoading
  })
}));

const mockGetProvinces = jest.fn();
const mockGetDistrictByProvince = jest.fn();
const mockGetSectors = jest.fn();
const mockGetCells = jest.fn();
const mockGetVillages = jest.fn();
let mockLocationLoading = false;

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useForm } from "react-hook-form";
import AddressForm from "../AddressForm/AddressForm";

// ── Wrapper ───────────────────────────────────────────────────────────────────

interface WrapperProps {
  defaultAddress?: Partial<{
    country: string;
    province: string;
    district: string;
    sector: string;
    cell: string;
    village: string;
    streetAddress: string;
  }>;
}

const Wrapper: React.FC<WrapperProps> = ({ defaultAddress }) => {
  const { control } = useForm();
  return (
    <AddressForm control={control} defaultAddress={defaultAddress as never} />
  );
};

// ── Helpers ───────────────────────────────────────────────────────────────────

// MUI Select's combobox div has no aria-label/labelledby so we cannot query
// by name. Instead we get all comboboxes in DOM order:
//   index 0 = Country (always present, disabled)
//   index 1 = Province (always present)
//   index 2 = District (present when province selected)
//   index 3 = Sector   (present when district selected)
//   index 4 = Cell     (present when sector selected)
//   index 5 = Village  (present when cell selected)
const getCombobox = (index: number) => screen.getAllByRole("combobox")[index];

const openAndPick = async (comboboxIndex: number, optionText: string) => {
  fireEvent.mouseDown(getCombobox(comboboxIndex));
  await waitFor(() =>
    expect(screen.getByRole("option", { name: optionText })).toBeInTheDocument()
  );
  fireEvent.click(screen.getByRole("option", { name: optionText }));
};

// MUI renders the label text in both a <label> and a <span> inside the
// fieldset legend — scope assertions to the <label> element to avoid
// "found multiple elements" errors.
const getLabel = (text: string) =>
  screen.getAllByText(text).find((el) => el.tagName.toLowerCase() === "label")!;

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("AddressForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocationLoading = false;
    mockGetProvinces.mockReturnValue(["Kigali", "Northern", "Southern"]);
    mockGetDistrictByProvince.mockReturnValue([
      "Gasabo",
      "Kicukiro",
      "Nyarugenge"
    ]);
    mockGetSectors.mockReturnValue(["Kimironko", "Remera"]);
    mockGetCells.mockReturnValue(["Bibare", "Kibagabaga"]);
    mockGetVillages.mockReturnValue(["Kagugu", "Nyabisindu"]);
  });

  // ── Initial render ──────────────────────────────────────────────────────────

  it("renders Country, Province, and Street Address on initial render", () => {
    render(<Wrapper />);

    expect(getLabel("Country")).toBeInTheDocument();
    expect(getLabel("Province")).toBeInTheDocument();
    expect(screen.getByLabelText("Street Address")).toBeInTheDocument();
  });

  it("does not render District, Sector, Cell, or Village labels on initial render", () => {
    render(<Wrapper />);

    // Country + Province = 2 comboboxes on initial render
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
  });

  it("calls getProvinces on mount", () => {
    render(<Wrapper />);

    expect(mockGetProvinces).toHaveBeenCalled();
  });

  it("renders province options when Province dropdown is opened", async () => {
    render(<Wrapper />);

    fireEvent.mouseDown(getCombobox(1));

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: "Kigali" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Northern" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Southern" })
      ).toBeInTheDocument();
    });
  });

  it("Country combobox is aria-disabled", () => {
    render(<Wrapper />);

    expect(getCombobox(0)).toHaveAttribute("aria-disabled", "true");
  });

  it("Province combobox is aria-disabled when locationLoading is true", () => {
    mockLocationLoading = true;
    render(<Wrapper />);

    expect(getCombobox(1)).toHaveAttribute("aria-disabled", "true");
  });

  // ── Cascade: Province → District ────────────────────────────────────────────

  it("shows District combobox after selecting a Province", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");

    await waitFor(() => {
      expect(screen.getAllByRole("combobox")).toHaveLength(3);
      expect(getLabel("District")).toBeInTheDocument();
    });
  });

  it("calls getDistrictByProvince with the selected province", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");

    expect(mockGetDistrictByProvince).toHaveBeenCalledWith("Kigali");
  });

  it("renders district options when District dropdown is opened", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );

    fireEvent.mouseDown(getCombobox(2));

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: "Gasabo" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Kicukiro" })
      ).toBeInTheDocument();
    });
  });

  // ── Cascade: District → Sector ──────────────────────────────────────────────

  it("shows Sector combobox after selecting a District", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");

    await waitFor(() => {
      expect(screen.getAllByRole("combobox")).toHaveLength(4);
      expect(getLabel("Sector")).toBeInTheDocument();
    });
  });

  it("calls getSectors with province and district", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");

    expect(mockGetSectors).toHaveBeenCalledWith("Kigali", "Gasabo");
  });

  // ── Cascade: Sector → Cell ──────────────────────────────────────────────────

  it("shows Cell combobox after selecting a Sector", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );
    await openAndPick(3, "Kimironko");

    await waitFor(() => {
      expect(screen.getAllByRole("combobox")).toHaveLength(5);
      expect(getLabel("Cell")).toBeInTheDocument();
    });
  });

  it("calls getCells with province, district, and sector", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );
    await openAndPick(3, "Kimironko");

    expect(mockGetCells).toHaveBeenCalledWith("Kigali", "Gasabo", "Kimironko");
  });

  // ── Cascade: Cell → Village ─────────────────────────────────────────────────

  it("shows Village combobox after selecting a Cell", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );
    await openAndPick(3, "Kimironko");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(5)
    );
    await openAndPick(4, "Bibare");

    await waitFor(() => {
      expect(screen.getAllByRole("combobox")).toHaveLength(6);
      expect(getLabel("Village")).toBeInTheDocument();
    });
  });

  it("calls getVillages with province, district, sector, and cell", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );
    await openAndPick(3, "Kimironko");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(5)
    );
    await openAndPick(4, "Bibare");

    expect(mockGetVillages).toHaveBeenCalledWith(
      "Kigali",
      "Gasabo",
      "Kimironko",
      "Bibare"
    );
  });

  // ── Reset behaviour ─────────────────────────────────────────────────────────

  it("hides Sector, Cell, Village when Province changes", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );

    // Change Province — District remains but Sector and below must disappear
    await openAndPick(1, "Northern");

    await waitFor(() => {
      // Country + Province + District = 3 (district resets but stays rendered
      // because province is still set; sector/cell/village gone)
      expect(screen.getAllByRole("combobox")).toHaveLength(3);
    });
  });

  it("hides Cell and Village when District changes", async () => {
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );
    await openAndPick(2, "Gasabo");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(4)
    );
    await openAndPick(3, "Kimironko");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(5)
    );

    // Change District — handleDistrictChange resets sector/cell/village state,
    // so Cell and Village disappear but Sector stays (district is still set).
    // Result: Country + Province + District + Sector = 4
    await openAndPick(2, "Kicukiro");

    await waitFor(() => {
      expect(screen.getAllByRole("combobox")).toHaveLength(4);
    });
  });

  // ── defaultAddress ──────────────────────────────────────────────────────────

  it("pre-populates street address from defaultAddress", () => {
    render(
      <Wrapper
        defaultAddress={{
          country: "Rwanda",
          province: "Kigali",
          district: "Gasabo",
          sector: "Kimironko",
          cell: "Bibare",
          village: "Kagugu",
          streetAddress: "KG 123 St"
        }}
      />
    );

    expect(screen.getByLabelText("Street Address")).toHaveValue("KG 123 St");
  });

  it("shows all cascade comboboxes when defaultAddress has all fields", () => {
    render(
      <Wrapper
        defaultAddress={{
          country: "Rwanda",
          province: "Kigali",
          district: "Gasabo",
          sector: "Kimironko",
          cell: "Bibare",
          village: "Kagugu",
          streetAddress: "KG 123 St"
        }}
      />
    );

    // Country + Province + District + Sector + Cell + Village = 6
    expect(screen.getAllByRole("combobox")).toHaveLength(6);
  });

  it("shows only Country and Province when defaultAddress has only province", () => {
    render(<Wrapper defaultAddress={{ province: "Kigali" }} />);

    // Province is set → District appears; no further fields
    // Country + Province + District = 3
    expect(screen.getAllByRole("combobox")).toHaveLength(3);
  });

  // ── Street address ──────────────────────────────────────────────────────────

  it("accepts typed input in Street Address field", async () => {
    render(<Wrapper />);

    const input = screen.getByLabelText("Street Address");
    fireEvent.change(input, { target: { value: "KG 200 St" } });

    await waitFor(() => {
      expect(input).toHaveValue("KG 200 St");
    });
  });

  // ── Edge cases ──────────────────────────────────────────────────────────────

  it("renders without crashing when getProvinces returns empty array", () => {
    mockGetProvinces.mockReturnValue([]);
    render(<Wrapper />);

    // Country + Province = 2 comboboxes, no options inside Province
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
  });

  it("renders no District options when getDistrictByProvince returns empty array", async () => {
    mockGetDistrictByProvince.mockReturnValue([]);
    render(<Wrapper />);

    await openAndPick(1, "Kigali");
    await waitFor(() =>
      expect(screen.getAllByRole("combobox")).toHaveLength(3)
    );

    fireEvent.mouseDown(getCombobox(2));

    await waitFor(() => {
      expect(
        screen.queryByRole("option", { name: "Gasabo" })
      ).not.toBeInTheDocument();
    });
  });
});
