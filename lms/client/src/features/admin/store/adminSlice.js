import { createSlice } from "@reduxjs/toolkit";

import {
  approveAdminOrganizationRequest,
  fetchAdminRequests,
  fetchAdminUsers,
  rejectAdminOrganizationRequest,
  suspendAdminUser,
  verifyAdminOrganizationRequest,
} from "../thunks/adminThunks.js";

const initialState = {
  users: [],
  usersLoading: true,
  usersError: "",
  suspendingUserId: null,
  suspendError: "",
  requests: [],
  requestsLoading: true,
  requestsError: "",
  requestSuccess: "",
  activeRequestId: null,
  activeRequestAction: "",
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminFeedback: (state, action) => {
      const area = action.payload;
      if (!area || area === "requests") {
        state.requestsError = "";
        state.requestSuccess = "";
      }
      if (!area || area === "users") state.suspendError = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.usersLoading = true;
        state.usersError = "";
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.usersLoading = false;
        state.users = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.usersLoading = false;
        state.usersError = action.payload || "Unable to load organization admins";
      })
      .addCase(suspendAdminUser.pending, (state, action) => {
        state.suspendingUserId = action.meta.arg;
        state.suspendError = "";
      })
      .addCase(suspendAdminUser.fulfilled, (state) => {
        state.suspendingUserId = null;
      })
      .addCase(suspendAdminUser.rejected, (state, action) => {
        state.suspendingUserId = null;
        state.suspendError =
          action.payload || "Unable to suspend organization admin";
      })
      .addCase(fetchAdminRequests.pending, (state, action) => {
        if (!action.meta.arg?.silent) state.requestsLoading = true;
        state.requestsError = "";
      })
      .addCase(fetchAdminRequests.fulfilled, (state, action) => {
        if (!action.payload.silent) state.requestsLoading = false;
        state.requests = action.payload.requests;
      })
      .addCase(fetchAdminRequests.rejected, (state, action) => {
        const payload = action.payload || {};
        if (!payload.silent) state.requestsLoading = false;
        state.requestsError =
          payload.message ||
          action.error.message ||
          "Unable to load organization requests";
      })
      .addMatcher(
        (action) =>
          [
            verifyAdminOrganizationRequest.pending.type,
            approveAdminOrganizationRequest.pending.type,
            rejectAdminOrganizationRequest.pending.type,
          ].includes(action.type),
        (state, action) => {
          state.activeRequestId =
            typeof action.meta.arg === "string"
              ? action.meta.arg
              : action.meta.arg.requestId;
          state.activeRequestAction = action.type.includes("verify")
            ? "VERIFY"
            : action.type.includes("approve")
              ? "APPROVE"
              : "REJECT";
          state.requestsError = "";
          state.requestSuccess = "";
        },
      )
      .addMatcher(
        (action) =>
          [
            verifyAdminOrganizationRequest.fulfilled.type,
            approveAdminOrganizationRequest.fulfilled.type,
            rejectAdminOrganizationRequest.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.activeRequestId = null;
          state.activeRequestAction = "";
          state.requestSuccess =
            action.payload.response?.message || "Request updated successfully";
        },
      )
      .addMatcher(
        (action) =>
          [
            verifyAdminOrganizationRequest.rejected.type,
            approveAdminOrganizationRequest.rejected.type,
            rejectAdminOrganizationRequest.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.activeRequestId = null;
          state.activeRequestAction = "";
          state.requestsError =
            action.payload?.message ||
            action.error.message ||
            "Unable to process organization request";
        },
      );
  },
});

export const { clearAdminFeedback } = adminSlice.actions;
export default adminSlice.reducer;
