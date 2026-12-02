import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrganizationAdminPaymentAnalytics,
  fetchOrganizationPaymentAnalytics,
} from "../thunks/paymentAnalyticsThunks.js";

function useOrganizationAnalytics(organizationId) {
  const dispatch = useDispatch();
  const { organizationAnalytics, isLoadingOrganization, organizationError } =
    useSelector((state) => state.paymentAnalytics);

  const fetchAnalytics = useCallback(
    () =>
      dispatch(
        organizationId
          ? fetchOrganizationPaymentAnalytics(organizationId)
          : fetchOrganizationAdminPaymentAnalytics(),
      ),
    [dispatch, organizationId],
  );

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    analytics: organizationAnalytics,
    isLoading: isLoadingOrganization,
    error: organizationError,
    fetchAnalytics,
  };
}

export default useOrganizationAnalytics;
