import { createSlice } from "@reduxjs/toolkit";

import {
  fetchOrganizationAdminPaymentAnalytics,
  fetchOrganizationPaymentAnalytics,
  fetchSuperAdminPaymentAnalytics,
} from "../thunks/paymentAnalyticsThunks.js";

const initialState = {
  summary: {
    totalOrganizations: 0,
    totalStudents: 0,
    totalRevenue: 0,
    grossRevenue: 0,
    gstDeduction: 0,
    razorpayFee: 0,
    platformFee: 0,
    totalDeductions: 0,
    payableAmount: 0,
    totalTransactions: 0,
  },
  organizations: [],
  isLoading: true,
  error: "",
  organizationAnalytics: null,
  isLoadingOrganization: true,
  organizationError: "",
};

const normalizeSummary = (summary = {}) => ({
  totalOrganizations: summary.totalOrganizations || 0,
  totalStudents: summary.totalStudents || 0,
  totalRevenue: summary.totalRevenue || 0,
  grossRevenue: summary.grossRevenue ?? summary.totalRevenue ?? 0,
  gstDeduction: summary.gstDeduction ?? 0,
  razorpayFee: summary.razorpayFee ?? 0,
  platformFee: summary.platformFee ?? 0,
  totalDeductions: summary.totalDeductions ?? 0,
  payableAmount: summary.payableAmount ?? 0,
  totalTransactions: summary.totalTransactions || 0,
});

const paymentAnalyticsSlice = createSlice({
  name: "paymentAnalytics",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuperAdminPaymentAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchSuperAdminPaymentAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.summary = normalizeSummary(action.payload?.summary);
        state.organizations = Array.isArray(action.payload?.organizations)
          ? action.payload.organizations
          : [];
      })
      .addCase(fetchSuperAdminPaymentAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Unable to load payment analytics.";
      })
      .addMatcher(
        (action) =>
          [
            fetchOrganizationAdminPaymentAnalytics.pending.type,
            fetchOrganizationPaymentAnalytics.pending.type,
          ].includes(action.type),
        (state) => {
          state.isLoadingOrganization = true;
          state.organizationError = "";
        },
      )
      .addMatcher(
        (action) =>
          [
            fetchOrganizationAdminPaymentAnalytics.fulfilled.type,
            fetchOrganizationPaymentAnalytics.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.isLoadingOrganization = false;
          state.organizationAnalytics = action.payload?.data || action.payload || null;
        },
      )
      .addMatcher(
        (action) =>
          [
            fetchOrganizationAdminPaymentAnalytics.rejected.type,
            fetchOrganizationPaymentAnalytics.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.isLoadingOrganization = false;
          state.organizationError =
            action.payload || "Unable to load organization analytics.";
        },
      );
  },
});

export default paymentAnalyticsSlice.reducer;
