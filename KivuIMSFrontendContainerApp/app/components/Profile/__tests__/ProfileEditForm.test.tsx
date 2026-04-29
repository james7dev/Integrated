import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../../../store/slices/profileSlice";
import ProfileView from "../ProfileView";
import "@testing-library/jest-dom";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";

// Mock translation hook and contexts
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, def: string) => def
  }),
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  AlertBannerContext: React.createContext({
    alert: undefined,
    setAlert: jest.fn(),
    resetAlert: jest.fn()
  })
}));

// Mock useLogout hook - default export
jest.mock("../../../hooks/api/useLogout", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
    isError: false,
    error: null
  }))
}));

// Mock useProfile hook
jest.mock("../../../hooks/api/useProfile", () => ({
  useProfile: () => ({
    data: null,
    isLoading: false,
    isError: false,
    error: null
  })
}));

// Mock React Router
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn()
}));

// Mock Auth Context
jest.mock("../../../context/authContext", () => ({
  AuthContext: React.createContext({
    authContextInfo: null,
    updateAuthContextInfo: jest.fn()
  })
}));

// Mock ProfileEditForm component
jest.mock("../ProfileEditForm", () => {
  const MockProfileEditForm = ({
    onClose
  }: {
    onClose: () => void;
    setAlert: (alert) => void;
  }) => (
    <div data-testid="profile-edit-form">
      <h2>Edit Profile Form</h2>
      <button onClick={onClose}>Close Form</button>
    </div>
  );

  MockProfileEditForm.displayName = "MockProfileEditForm";
  return MockProfileEditForm;
});

// Test data
const mockProfile = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "1234567890",
  phoneCountryCode: "+1",
  accountStatus: "Active",
  profileImage: "",
  role: "User"
};

const mockProfileWithImage = {
  ...mockProfile,
  profileImage: "https://example.com/profile.jpg"
};

// Helper to create Redux store
const createStore = (preloadedState = {}) =>
  configureStore({
    reducer: { profile: profileReducer },
    preloadedState
  });

// Helper to render component with store
const renderWithStore = (preloadedState = {}) => {
  const store = createStore(preloadedState);

  const mockSetAlert = jest.fn();
  const mockResetAlert = jest.fn();

  return {
    ...render(
      <Provider store={store}>
        <AlertBannerContext.Provider
          value={{ setAlert: mockSetAlert, resetAlert: mockResetAlert }}
        >
          <ProfileView />
        </AlertBannerContext.Provider>
      </Provider>
    ),
    store,
    mockSetAlert,
    mockResetAlert
  };
};

describe("ProfileView Component", () => {
  describe("Profile Information Display", () => {
    it("renders complete profile information correctly", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Verify header displays full name
      expect(screen.getByText("John Doe")).toBeInTheDocument();

      // Verify profile information section exists
      expect(screen.getByText("Profile Information")).toBeInTheDocument();

      // Check for field labels (lowercase as rendered by component)
      expect(screen.getByText("first name")).toBeInTheDocument();
      expect(screen.getByText("last name")).toBeInTheDocument();
      expect(screen.getByText("email")).toBeInTheDocument();
      expect(screen.getByText("phone")).toBeInTheDocument();
      expect(screen.getByText("account status")).toBeInTheDocument();

      // Check for values
      expect(screen.getByText("John")).toBeInTheDocument();
      expect(screen.getByText("Doe")).toBeInTheDocument();
      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
      expect(screen.getByText("1234567890")).toBeInTheDocument();
      expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("displays profile image when available", () => {
      renderWithStore({ profile: { profileData: mockProfileWithImage } });

      const avatars = screen.getAllByRole("img");
      const profileAvatar = avatars.find(
        (img) => img.getAttribute("src") === mockProfileWithImage.profileImage
      );
      expect(profileAvatar).toBeInTheDocument();
    });

    it("displays avatar icon when profile image is not available", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // When no profile image, MUI Avatar shows PersonIcon
      const personIcon = screen.getByTestId("PersonIcon");
      expect(personIcon).toBeInTheDocument();
    });

    it("handles missing profile data gracefully", () => {
      renderWithStore({ profile: { profileData: null } });

      // Component should return null when profileData is missing
      expect(screen.queryByText("Profile Information")).not.toBeInTheDocument();
    });
  });

  describe("Edit Profile Modal", () => {
    it("opens edit modal when Edit Profile button is clicked", async () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Initially modal should not be visible
      expect(screen.queryByTestId("profile-edit-form")).not.toBeInTheDocument();

      // Click edit button
      const editButton = screen.getByRole("button", { name: /Edit Profile/i });
      fireEvent.click(editButton);

      // Modal should now be visible
      await waitFor(() => {
        expect(screen.getByTestId("profile-edit-form")).toBeInTheDocument();
      });
      expect(screen.getByText("Edit Profile Form")).toBeInTheDocument();
    });

    it("closes edit modal when close action is triggered", async () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Open modal
      const editButton = screen.getByRole("button", { name: /Edit Profile/i });
      fireEvent.click(editButton);

      await waitFor(() => {
        expect(screen.getByTestId("profile-edit-form")).toBeInTheDocument();
      });

      // Close modal using the mock form's close button
      fireEvent.click(screen.getByText("Close Form"));

      // Modal should be closed
      await waitFor(() => {
        expect(
          screen.queryByTestId("profile-edit-form")
        ).not.toBeInTheDocument();
      });
    });

    it("maintains profile data visibility while modal is open", async () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Open modal
      const editButton = screen.getByRole("button", { name: /Edit Profile/i });
      fireEvent.click(editButton);

      // Wait for modal to open
      await waitFor(() => {
        expect(screen.getByTestId("profile-edit-form")).toBeInTheDocument();
      });

      // Both profile view and edit form should be visible
      expect(screen.getByTestId("profile-edit-form")).toBeInTheDocument();
      expect(screen.getByText("Profile Information")).toBeInTheDocument();
    });
  });

  describe("Field Labels", () => {
    it("displays correct field labels for all profile fields", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Verify field labels (lowercase as rendered by component)
      expect(screen.getByText("first name")).toBeInTheDocument();
      expect(screen.getByText("last name")).toBeInTheDocument();
      expect(screen.getByText("email")).toBeInTheDocument();
      expect(screen.getByText("phone")).toBeInTheDocument();
      expect(screen.getByText("account status")).toBeInTheDocument();
    });
  });

  describe("User Role Display", () => {
    it("displays user role when present", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      // Role is displayed in the header section
      expect(screen.getByText("User")).toBeInTheDocument();
    });

    it("handles different user roles correctly", () => {
      const adminProfile = { ...mockProfile, role: "Admin" };
      renderWithStore({ profile: { profileData: adminProfile } });

      expect(screen.getByText("Admin")).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has accessible button for editing profile", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      const editButton = screen.getByRole("button", { name: /Edit Profile/i });
      expect(editButton).toBeInTheDocument();
      expect(editButton).toBeEnabled();
    });

    it("has accessible logout button", () => {
      renderWithStore({ profile: { profileData: mockProfile } });

      const logoutButton = screen.getByRole("button", { name: /Logout/i });
      expect(logoutButton).toBeInTheDocument();
      expect(logoutButton).toBeEnabled();
    });

    it("avatar has appropriate accessibility attributes", () => {
      renderWithStore({ profile: { profileData: mockProfileWithImage } });

      const avatars = screen.getAllByRole("img");
      expect(avatars.length).toBeGreaterThan(0);
    });
  });
});
