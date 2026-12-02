import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  approveAdminOrganizationRequest,
  fetchAdminRequests as fetchAdminRequestsThunk,
  rejectAdminOrganizationRequest,
  verifyAdminOrganizationRequest,
} from "../thunks/adminThunks.js";
import { clearAdminFeedback } from "../store/adminSlice.js";

function useAdminRequests() {
  const dispatch = useDispatch();
  const {
    requests,
    requestsLoading,
    requestsError,
    requestSuccess,
    activeRequestId,
    activeRequestAction,
  } = useSelector((state) => state.admin);

  // Initial fetch and background refresh
  const fetchRequests = useCallback(
    ({ silent = false } = {}) => dispatch(fetchAdminRequestsThunk({ silent })),
    [dispatch],
  );

  // Common action handler
  const executeAction = async (requestId, requestThunk, payload = {}) => {
    if (activeRequestId) return false;

    dispatch(clearAdminFeedback("requests"));
    const result = await dispatch(requestThunk({ requestId, ...payload }));
    if (requestThunk.fulfilled.match(result)) {
      await fetchRequests({ silent: true });
      return true;
    }
    return false;
  };

  const handleVerify = (requestId) =>
    executeAction(requestId, verifyAdminOrganizationRequest);

  const handleApprove = (requestId) =>
    executeAction(requestId, approveAdminOrganizationRequest);

  const handleReject = (requestId, rejectionReason) =>
    executeAction(requestId, rejectAdminOrganizationRequest, {
      rejectionReason,
    });

  // Fetch when dashboard opens.
  // Poll every 30 seconds while dashboard remains open.
  // Refresh immediately when user returns to the tab.
  useEffect(() => {
    fetchRequests();

    const intervalId = window.setInterval(() => {
      fetchRequests({ silent: true });
    }, 30000);

    const handleWindowFocus = () => {
      fetchRequests({ silent: true });
    };

    window.addEventListener("focus", handleWindowFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [fetchRequests]);

  return {
    requests,
    isLoading: requestsLoading,
    activeRequestId,
    activeAction: activeRequestAction,
    error: requestsError,
    success: requestSuccess,
    fetchRequests,
    handleVerify,
    handleApprove,
    handleReject,
  };
}

export default useAdminRequests;