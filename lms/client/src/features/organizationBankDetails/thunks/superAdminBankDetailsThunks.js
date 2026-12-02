import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getAllOrganizationBankDetails,
  getOrganizationBankDetailsById,
  rejectOrganizationBankDetails,
  verifyOrganizationBankDetails,
} from "../services/organizationBankDetailsService.js";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchSuperAdminBankDetails = createAsyncThunk(
  "superAdminBankDetails/fetchAll",
  async ({ silent = false } = {}, { rejectWithValue }) => {
    try {
      const details = await getAllOrganizationBankDetails();
      return { details: Array.isArray(details) ? details : [], silent };
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Unable to load bank details."),
        silent,
      });
    }
  },
);

export const fetchSuperAdminBankDetailsByOrganization = createAsyncThunk(
  "superAdminBankDetails/fetchByOrganization",
  async (organizationId, { rejectWithValue }) => {
    try {
      return {
        organizationId,
        details: await getOrganizationBankDetailsById(organizationId),
      };
    } catch (error) {
      return rejectWithValue({
        organizationId,
        message: getErrorMessage(error, "Unable to load bank details."),
      });
    }
  },
);

export const verifySuperAdminBankDetails = createAsyncThunk(
  "superAdminBankDetails/verify",
  async (organizationId, { rejectWithValue }) => {
    try {
      return {
        organizationId,
        details: await verifyOrganizationBankDetails(organizationId),
      };
    } catch (error) {
      return rejectWithValue({
        organizationId,
        message: getErrorMessage(error, "Unable to verify bank details."),
      });
    }
  },
);

export const rejectSuperAdminBankDetails = createAsyncThunk(
  "superAdminBankDetails/reject",
  async ({ organizationId, rejectionReason }, { rejectWithValue }) => {
    try {
      return {
        organizationId,
        details: await rejectOrganizationBankDetails(
          organizationId,
          rejectionReason,
        ),
      };
    } catch (error) {
      return rejectWithValue({
        organizationId,
        message: getErrorMessage(error, "Unable to reject bank details."),
      });
    }
  },
);
