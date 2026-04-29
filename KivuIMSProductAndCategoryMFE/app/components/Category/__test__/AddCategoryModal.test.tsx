// Mock @kivunova/kivufrontendcommon before any imports
import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import AddCategoryModal from "../AddCategoryModal";
import categoriesReducer from "../../../store/slices/categorySlice";

// ✅ Mock the useCreateCategory hook (so no API call)
jest.mock("../../../hooks/api/useCategory", () => ({
  useCreateCategory: () => ({
    mutateAsync: jest.fn(),
    isPending: false
  })
}));

const createTestStore = () =>
  configureStore({
    reducer: { categories: categoriesReducer },
    preloadedState: {
      categories: { categoryList: [] }
    }
  });

const renderWithProviders = (open = true, onClose = jest.fn()) => {
  const store = createTestStore();
  const theme = createTheme();
  return render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <AddCategoryModal open={open} onClose={onClose} />
      </ThemeProvider>
    </Provider>
  );
};

describe("AddCategoryModal (simplified)", () => {
  const setup = (open = true, onClose = jest.fn()) =>
    renderWithProviders(open, onClose);

  it("renders correctly when open", () => {
    setup();
    expect(screen.getByText(/Add New Category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category Name/i)).toBeInTheDocument();
  });

  it("shows validation error when submitting empty form", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: /Add Category/i }));
    expect(
      await screen.findByText(/Category name is required/i)
    ).toBeInTheDocument();
  });

  it("calls onClose when clicking close icon", () => {
    const onClose = jest.fn();
    setup(true, onClose);

    // The CloseIcon is inside a button
    const closeButton = screen.getByRole("button", { name: "" }); // only button without label
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });
});
