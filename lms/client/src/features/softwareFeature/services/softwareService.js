import api from "../../../services/api.js";

// POST package request
export const createSoftwarePackageRequest = async (payload) => {
  const { data } = await api.post("/software-packages/request", payload);
  return data;
};

// GET all package requests (Admin only)
export const getAllSoftwarePackageRequests = async () => {
  const { data } = await api.get("/software-packages/requests");
  return data;
};