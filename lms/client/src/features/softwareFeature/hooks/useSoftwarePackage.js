import { useDispatch, useSelector } from "react-redux";

import {
  submitSoftwarePackageRequest,
  fetchSoftwarePackageRequests,
  fetchSoftwarePackages,
} from "../thunk/softwarePackage.thunk.js";

import { clearSoftwarePackageState } from "../slices/softwarePackageSlice.js";

const useSoftwarePackage = () => {
  const dispatch = useDispatch();

  const {
    packages,
    requests,
    loading,
    submitting,
    error,
    success,
  } = useSelector((state) => state.softwarePackage);

  // Fetch public packages
  const fetchPackages = () => {
    return dispatch(fetchSoftwarePackages());
  };

  // Submit package request
  const submitRequest = (payload) => {
    return dispatch(submitSoftwarePackageRequest(payload));
  };

  // Fetch Admin requests
  const fetchRequests = () => {
    return dispatch(fetchSoftwarePackageRequests());
  };

  // Clear success/error
  const clearState = () => {
    dispatch(clearSoftwarePackageState());
  };

  return {
    packages,
    requests,
    loading,
    submitting,
    error,
    success,
    fetchPackages,
    submitRequest,
    fetchRequests,
    clearState,
  };
};

export default useSoftwarePackage;