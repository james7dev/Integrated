import userReducer, {
  setUserDetails,
  resetUserDetails,
  initialUserState
} from "../userSlice";
import { User } from "../../../types/user";

describe("userSlice", () => {
  it("should return the initial state", () => {
    expect(userReducer(undefined, { type: "unknown" })).toEqual(
      initialUserState
    );
  });

  it("should handle setUserDetails", () => {
    const mockUser = {
      id: "user-1",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com"
    } as unknown as User;

    const nextState = userReducer(initialUserState, setUserDetails(mockUser));
    expect(nextState.userDetails).toEqual(mockUser);
  });

  it("should handle resetUserDetails", () => {
    const mockUser = {
      id: "user-1",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com"
    } as unknown as User;

    const nextState = userReducer(
      { userDetails: mockUser },
      resetUserDetails()
    );
    expect(nextState.userDetails).toEqual(initialUserState.userDetails);
  });
});
