import { createSlice } from "@reduxjs/toolkit";
import {
  submitSoftwarePackageRequest,
  fetchSoftwarePackageRequests,
  fetchSoftwarePackages,
} from "../thunk/softwarePackage.thunk.js";

const initialState = {
  packages: [],
  requests: [],
  loading: false,
  submitting: false,
  error: null,
  success: false,
};

const softwarePackageSlice = createSlice({
  name: "softwarePackage",
  initialState,
  reducers: {
    clearSoftwarePackageState: (state) => {
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder

      // Submit package request
      .addCase(submitSoftwarePackageRequest.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.success = false;
      })
      .addCase(submitSoftwarePackageRequest.fulfilled, (state) => {
        state.submitting = false;
        state.success = true;
      })
      .addCase(submitSoftwarePackageRequest.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      // Fetch admin package requests
      .addCase(fetchSoftwarePackageRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSoftwarePackageRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload?.data || action.payload?.requests || [];
      })
      .addCase(fetchSoftwarePackageRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch public software packages
      .addCase(fetchSoftwarePackages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSoftwarePackages.fulfilled, (state, action) => {
        state.loading = false;
        state.packages = action.payload?.data || action.payload?.packages || [];
      })
      .addCase(fetchSoftwarePackages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSoftwarePackageState } = softwarePackageSlice.actions;

export default softwarePackageSlice.reducer;
