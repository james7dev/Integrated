import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "./store/store";
import { useGetProfile } from "./hooks/api/useCategory";

/**
 * Fills MFE Redux `user` from `getProfile` — required when the remote uses its own
 * Redux store (no host state), whether embedded or standalone.
 */
const MfeUserProfileSync: React.FC = () => {
  const companyId = useSelector(
    (s: RootState) => s.user.userDetails?.companyId
  );
  const getProfile = useGetProfile();
  const mutateAsyncRef = useRef(getProfile.mutateAsync);
  mutateAsyncRef.current = getProfile.mutateAsync;

  useEffect(() => {
    if (companyId) return;
    void mutateAsyncRef.current().catch(() => {
      /* alerts / Sentry via mutation + fetchGraphQL */
    });
  }, [companyId]);

  return null;
};

export default MfeUserProfileSync;
