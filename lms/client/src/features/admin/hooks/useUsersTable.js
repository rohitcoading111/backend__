import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { suspendAdminUser,unsuspendAdminUser } from "../thunks/adminThunks.js";
import { clearAdminFeedback } from "../store/adminSlice.js";

const useUsersTable = (users, onAdminSuspended) => {
  const dispatch = useDispatch();

  const {
  suspendingUserId,
  suspendError,
  unsuspendingUserId,
  unsuspendError,
} = useSelector((state) => state.admin);

  const [search, setSearch] = useState("");

  // Filter users
  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase().trim();
    const organization = user.organizationId;

    if (!query) return true;

    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.mobile?.toLowerCase().includes(query) ||
      organization?.name?.toLowerCase().includes(query) ||
      organization?.organizationType?.toLowerCase().includes(query)
    );
  });

  // Suspend admin
  const handleSuspend = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to suspend ${user.name || user.email || "this admin"} and their organization?`
    );

    if (!confirmed) return;

    dispatch(clearAdminFeedback("users"));

    const result = await dispatch(suspendAdminUser(user._id));

    if (suspendAdminUser.fulfilled.match(result)) {
      await onAdminSuspended?.();
    }
  };
  const handleUnsuspend = async (user) => {
  const confirmed = window.confirm(
    `Are you sure you want to unsuspend ${user.name || user.email || "this admin"} and their organization?`
  );

  if (!confirmed) return;

  dispatch(clearAdminFeedback("users"));

  const result = await dispatch(unsuspendAdminUser(user._id));

  if (unsuspendAdminUser.fulfilled.match(result)) {
    await onAdminSuspended?.();
  }
};

  return {
    search,
    setSearch,
    filteredUsers,
    suspendingUserId,
    suspendError,
    handleSuspend,
    unsuspendingUserId,
    unsuspendError,
    handleUnsuspend,
  };
};

export default useUsersTable;
