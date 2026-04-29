/* eslint-disable @typescript-eslint/no-explicit-any */
import userReducer, {
  setUserDetails,
  resetUserDetails,
  UserState
} from "../userSlice";

describe("userSlice", () => {
  const initialState: UserState = {};

  const mockUser = {
    id: "user-1",
    email: "test@example.com",
    firstName: "Test",
    lastName: "User",
    role: "ADMIN" as any,
    status: "ACTIVE" as any
  };

  describe("setUserDetails", () => {
    it("should set user details", () => {
      const nextState = userReducer(
        initialState,
        setUserDetails(mockUser as any)
      );
      expect(nextState.userDetails).toEqual(mockUser);
    });

    it("should replace existing user details", () => {
      const existingUser = { ...mockUser, id: "old-user" };
      const stateWithUser = { userDetails: existingUser as any };
      const nextState = userReducer(
        stateWithUser,
        setUserDetails(mockUser as any)
      );
      expect(nextState.userDetails).toEqual(mockUser);
    });
  });

  describe("resetUserDetails", () => {
    it("should reset user details to undefined", () => {
      const stateWithUser = { userDetails: mockUser as any };
      const nextState = userReducer(stateWithUser, resetUserDetails());
      expect(nextState.userDetails).toBeUndefined();
    });

    it("should handle empty initial state", () => {
      const nextState = userReducer(initialState, resetUserDetails());
      expect(nextState.userDetails).toBeUndefined();
    });
  });
});
