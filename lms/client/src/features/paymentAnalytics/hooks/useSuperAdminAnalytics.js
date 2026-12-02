import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSuperAdminPaymentAnalytics } from "../thunks/paymentAnalyticsThunks.js";

function useSuperAdminAnalytics() {
  const dispatch = useDispatch();
  const { summary, organizations, isLoading, error } = useSelector(
    (state) => state.paymentAnalytics,
  );

  const fetchAnalytics = useCallback(
    () => dispatch(fetchSuperAdminPaymentAnalytics()),
    [dispatch],
  );

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    summary,
    organizations,
    isLoading,
    error,
    fetchAnalytics,
  };
}

export default useSuperAdminAnalytics;
