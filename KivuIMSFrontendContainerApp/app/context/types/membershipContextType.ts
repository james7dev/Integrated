import { MembershipStatus } from "../../types/membership";

export interface MembershipContextType {
  membershipStatus: MembershipStatus | null;
  updateMembershipStatus: (status: MembershipStatus | null) => void;
}
