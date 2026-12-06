import { createSlice } from "@reduxjs/toolkit";

import {
  approveAdminOrganizationRequest,
  fetchAdminRequests,
  fetchAdminUsers,
  rejectAdminOrganizationRequest,
  suspendAdminUser,
  verifyAdminOrganizationRequest,
  unsuspendAdminUser,
} from "../thunks/adminThunks.js";

const initialState = {
  users: [],
  usersLoading: true,
  usersError: "",
  suspendingUserId: null,
  suspendError: "",

  unsuspendingUserId: null,
  unsuspendError: "",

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

      if (!area || area === "users") {
        state.suspendError = "";
        state.unsuspendError = "";
      }
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH ADMIN USERS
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
        state.usersError =
          action.payload || "Unable to load organization admins";
      })

      // SUSPEND ADMIN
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

      // UNSUSPEND ADMIN
      .addCase(unsuspendAdminUser.pending, (state, action) => {
        state.unsuspendingUserId = action.meta.arg;
        state.unsuspendError = "";
      })

      .addCase(unsuspendAdminUser.fulfilled, (state) => {
        state.unsuspendingUserId = null;
      })

      .addCase(unsuspendAdminUser.rejected, (state, action) => {
        state.unsuspendingUserId = null;
        state.unsuspendError =
          action.payload || "Unable to unsuspend organization admin";
      })

      // FETCH ORGANIZATION REQUESTS
      .addCase(fetchAdminRequests.pending, (state, action) => {
        if (!action.meta.arg?.silent) {
          state.requestsLoading = true;
        }

        state.requestsError = "";
      })

      .addCase(fetchAdminRequests.fulfilled, (state, action) => {
        state.requests = action.payload.requests;

        if (!action.payload.silent) {
          state.requestsLoading = false;
        }
      })

      .addCase(fetchAdminRequests.rejected, (state, action) => {
        const payload = action.payload || {};

        if (!payload.silent) {
          state.requestsLoading = false;
        }

        state.requestsError =
          payload.message ||
          action.error.message ||
          "Unable to load organization requests";
      })

      // VERIFY REQUEST - PENDING
      .addCase(verifyAdminOrganizationRequest.pending, (state, action) => {
        state.activeRequestId = action.meta.arg;
        state.activeRequestAction = "VERIFY";
        state.requestsError = "";
        state.requestSuccess = "";
      })

      // VERIFY REQUEST - FULFILLED
      .addCase(verifyAdminOrganizationRequest.fulfilled, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestSuccess =
          action.payload.response?.message || "Request updated successfully";
      })

      // VERIFY REQUEST - REJECTED
      .addCase(verifyAdminOrganizationRequest.rejected, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestsError =
          action.payload?.message ||
          action.error.message ||
          "Unable to process organization request";
      })

      // APPROVE REQUEST - PENDING
      .addCase(approveAdminOrganizationRequest.pending, (state, action) => {
        state.activeRequestId = action.meta.arg.requestId;
        state.activeRequestAction = "APPROVE";
        state.requestsError = "";
        state.requestSuccess = "";
      })

      // APPROVE REQUEST - FULFILLED
      .addCase(approveAdminOrganizationRequest.fulfilled, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestSuccess =
          action.payload.response?.message || "Request updated successfully";
      })

      // APPROVE REQUEST - REJECTED
      .addCase(approveAdminOrganizationRequest.rejected, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestsError =
          action.payload?.message ||
          action.error.message ||
          "Unable to process organization request";
      })

      // REJECT REQUEST - PENDING
      .addCase(rejectAdminOrganizationRequest.pending, (state, action) => {
        state.activeRequestId = action.meta.arg.requestId;
        state.activeRequestAction = "REJECT";
        state.requestsError = "";
        state.requestSuccess = "";
      })

      // REJECT REQUEST - FULFILLED
      .addCase(rejectAdminOrganizationRequest.fulfilled, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestSuccess =
          action.payload.response?.message || "Request updated successfully";
      })

      // REJECT REQUEST - REJECTED
      .addCase(rejectAdminOrganizationRequest.rejected, (state, action) => {
        state.activeRequestId = null;
        state.activeRequestAction = "";
        state.requestsError =
          action.payload?.message ||
          action.error.message ||
          "Unable to process organization request";
      });
  },
});

export const { clearAdminFeedback } = adminSlice.actions;

export default adminSlice.reducer;
