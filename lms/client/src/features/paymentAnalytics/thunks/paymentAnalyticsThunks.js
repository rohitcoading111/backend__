import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getOrganizationAdminPaymentAnalytics,
  getOrganizationPaymentAnalytics,
  getSuperAdminPaymentAnalytics,
} from "../services/paymentAnalyticsService.js";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchSuperAdminPaymentAnalytics = createAsyncThunk(
  "paymentAnalytics/fetchSuperAdmin",
  async (_, { rejectWithValue }) => {
    try {
      return await getSuperAdminPaymentAnalytics();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load payment analytics."),
      );
    }
  },
);

export const fetchOrganizationPaymentAnalytics = createAsyncThunk(
  "paymentAnalytics/fetchOrganization",
  async (organizationId, { rejectWithValue }) => {
    try {
      return await getOrganizationPaymentAnalytics(organizationId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load organization analytics."),
      );
    }
  },
);

export const fetchOrganizationAdminPaymentAnalytics = createAsyncThunk(
  "paymentAnalytics/fetchOrganizationAdmin",
  async (_, { rejectWithValue }) => {
    try {
      return await getOrganizationAdminPaymentAnalytics();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load organization analytics."),
      );
    }
  },
);
