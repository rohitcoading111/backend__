import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getSoftwarePackages,
  createSoftwarePackageRequest,
  getAllSoftwarePackageRequests,
} from "../services/softwarePackage.service.js";

// Fetch public packages
export const fetchSoftwarePackages = createAsyncThunk(
  "softwarePackage/fetchPackages",
  async (_, { rejectWithValue }) => {
    try {
      return await getSoftwarePackages();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch software packages"
      );
    }
  }
);

// Submit package request
export const submitSoftwarePackageRequest = createAsyncThunk(
  "softwarePackage/submitRequest",
  async (payload, { rejectWithValue }) => {
    try {
      return await createSoftwarePackageRequest(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to submit package request"
      );
    }
  }
);

// Get all package requests (Admin)
export const fetchSoftwarePackageRequests = createAsyncThunk(
  "softwarePackage/fetchRequests",
  async (_, { rejectWithValue }) => {
    try {
      return await getAllSoftwarePackageRequests();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch package requests"
      );
    }
  }
);