import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  createSoftwarePackageRequest,
  getAllSoftwarePackageRequests,
} from "../services/softwareService.js";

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