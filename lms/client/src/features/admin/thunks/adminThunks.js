import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getAllUsers,
  suspendOrganizationAdmin,
} from "../services/adminService.js";
import {
  approveAdminRequest,
  getPendingAdminRequests,
  rejectAdminRequest,
  verifyAdminRequest,
  unsuspendOrganizationAdmin,
} from "../services/adminRequestService.js";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const requireSuccessfulResponse = (response, fallback) => {
  if (response?.success === false) {
    throw new Error(response.message || fallback);
  }

  return response;
};

export const fetchAdminUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = requireSuccessfulResponse(
        await getAllUsers(),
        "Failed to fetch organization admins",
      );
      const users = response?.data?.users;

      if (!Array.isArray(users)) {
        throw new Error("Invalid organization admins response");
      }

      return users;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load organization admins"),
      );
    }
  },
);

export const suspendAdminUser = createAsyncThunk(
  "admin/suspendUser",
  async (userId, { rejectWithValue }) => {
    try {
      return requireSuccessfulResponse(
        await suspendOrganizationAdmin(userId),
        "Unable to suspend organization",
      );
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to suspend organization admin"),
      );
    }
  },
);

export const fetchAdminRequests = createAsyncThunk(
  "admin/fetchRequests",
  async ({ silent = false } = {}, { rejectWithValue }) => {
    try {
      const response = requireSuccessfulResponse(
        await getPendingAdminRequests(),
        "Failed to fetch organization requests",
      );
      const requests = response?.data?.requests;

      if (!Array.isArray(requests)) {
        throw new Error("Invalid organization requests response");
      }

      return { requests, silent };
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Unable to load organization requests"),
        silent,
      });
    }
  },
);

const createAdminRequestAction = (type, action, requestMethod) =>
  createAsyncThunk(`admin/${type}`, async (payload, { rejectWithValue }) => {
    try {
      const { requestId } =
        typeof payload === "string" ? { requestId: payload } : payload;
      const response =
        action === "REJECT"
          ? await requestMethod(requestId, payload.rejectionReason)
          : await requestMethod(requestId);

      return {
        requestId,
        action,
        response: requireSuccessfulResponse(
          response,
          "Unable to process request",
        ),
      };
    } catch (error) {
      return rejectWithValue({
        requestId:
          typeof payload === "string" ? payload : payload?.requestId,
        action,
        message: getErrorMessage(
          error,
          "Unable to process organization request",
        ),
      });
    }
  });

export const verifyAdminOrganizationRequest = createAdminRequestAction(
  "verifyRequest",
  "VERIFY",
  verifyAdminRequest,
);
export const approveAdminOrganizationRequest = createAdminRequestAction(
  "approveRequest",
  "APPROVE",
  approveAdminRequest,
);
export const rejectAdminOrganizationRequest = createAdminRequestAction(
  "rejectRequest",
  "REJECT",
  rejectAdminRequest,
);

export const unsuspendAdminUser = createAsyncThunk(
  "admin/unsuspendUser",
  async(userId, { rejectWithValue}) =>{
    try{
      return unsuspendOrganizationAdmin(userId)
    }
    catch (error){
      return rejectWithValue(
         getErrorMessage(error, "Unable to unsuspend organization admin"),
      )
    }
  }
)
