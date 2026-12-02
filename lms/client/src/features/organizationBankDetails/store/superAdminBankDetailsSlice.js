import { createSlice } from "@reduxjs/toolkit";

import {
  fetchSuperAdminBankDetails,
  fetchSuperAdminBankDetailsByOrganization,
  rejectSuperAdminBankDetails,
  verifySuperAdminBankDetails,
} from "../thunks/superAdminBankDetailsThunks.js";

const initialState = {
  bankDetailsList: [],
  isLoadingList: true,
  listError: "",
  details: null,
  detailsOrganizationId: null,
  isLoadingDetails: false,
  detailsError: "",
  isUpdating: false,
  actionError: "",
  actionSuccess: "",
};

const superAdminBankDetailsSlice = createSlice({
  name: "superAdminBankDetails",
  initialState,
  reducers: {
    clearBankDetailsFeedback: (state) => {
      state.detailsError = "";
      state.actionError = "";
      state.actionSuccess = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuperAdminBankDetails.pending, (state, action) => {
        if (!action.meta.arg?.silent) state.isLoadingList = true;
        state.listError = "";
      })
      .addCase(fetchSuperAdminBankDetails.fulfilled, (state, action) => {
        if (!action.payload.silent) state.isLoadingList = false;
        state.bankDetailsList = action.payload.details;
      })
      .addCase(fetchSuperAdminBankDetails.rejected, (state, action) => {
        if (!action.payload?.silent) state.isLoadingList = false;
        state.listError =
          action.payload?.message || "Unable to load bank details.";
      })
      .addCase(fetchSuperAdminBankDetailsByOrganization.pending, (state, action) => {
        state.detailsOrganizationId = action.meta.arg;
        state.details = null;
        state.isLoadingDetails = true;
        state.detailsError = "";
        state.actionError = "";
        state.actionSuccess = "";
      })
      .addCase(
        fetchSuperAdminBankDetailsByOrganization.fulfilled,
        (state, action) => {
          state.isLoadingDetails = false;
          state.detailsOrganizationId = action.payload.organizationId;
          state.details = action.payload.details;
        },
      )
      .addCase(
        fetchSuperAdminBankDetailsByOrganization.rejected,
        (state, action) => {
          state.isLoadingDetails = false;
          state.detailsOrganizationId = action.payload?.organizationId ?? null;
          state.detailsError =
            action.payload?.message ||
            action.error.message ||
            "Unable to load bank details.";
        },
      )
      .addMatcher(
        (action) =>
          [
            verifySuperAdminBankDetails.pending.type,
            rejectSuperAdminBankDetails.pending.type,
          ].includes(action.type),
        (state) => {
          state.isUpdating = true;
          state.actionError = "";
          state.actionSuccess = "";
        },
      )
      .addMatcher(
        (action) =>
          [
            verifySuperAdminBankDetails.fulfilled.type,
            rejectSuperAdminBankDetails.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.isUpdating = false;
          state.detailsOrganizationId = action.payload.organizationId;
          state.details = action.payload.details;
          state.actionSuccess = action.type.includes("verify")
            ? "Bank details verified successfully."
            : "Bank details rejected successfully.";
        },
      )
      .addMatcher(
        (action) =>
          [
            verifySuperAdminBankDetails.rejected.type,
            rejectSuperAdminBankDetails.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.isUpdating = false;
          state.actionError =
            action.payload?.message ||
            action.error.message ||
            "Unable to update bank details.";
        },
      );
  },
});

export const { clearBankDetailsFeedback } =
  superAdminBankDetailsSlice.actions;
export default superAdminBankDetailsSlice.reducer;
