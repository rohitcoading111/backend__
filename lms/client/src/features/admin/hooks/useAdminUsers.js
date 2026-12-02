import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminUsers } from "../thunks/adminThunks.js";

function useAdminUsers() {
  const dispatch = useDispatch();
  const { users, usersLoading, usersError } = useSelector((state) => state.admin);

  const fetchUsers = useCallback(async () => {
    return dispatch(fetchAdminUsers());
  }, [dispatch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    isLoadingUsers: usersLoading,
    usersError,
    fetchUsers,
  };
}

export default useAdminUsers;