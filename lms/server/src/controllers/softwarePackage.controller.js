import {
  getAllSoftwarePackages,
  createPackageRequest,
  getAllPackageRequests,
} from "../services/softwarePackage.service.js";

// Get all active software packages
export const getAllSoftwarePackagesController = async (req, res) => {
  try {
    const packages = await getAllSoftwarePackages();

    return res.status(200).json({
      success: true,
      message: "Software packages fetched successfully",
      data: packages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching software packages",
    });
  }
};

// Create predefined package request
export const createPackageRequestController = async (req, res) => {
  try {
    const inquiry = await createPackageRequest(req.body);

    return res.status(201).json({
      success: true,
      message: "Package request submitted successfully",
      data: inquiry,
    });
  } catch (error) {
    if (error.message === "Selected software package is not available") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while submitting package request",
    });
  }
};

// Get all predefined package requests for admin
export const getAllPackageRequestsController = async (req, res) => {
  try {
    const requests = await getAllPackageRequests();

    return res.status(200).json({
      success: true,
      message: "Package requests fetched successfully",
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching package requests",
    });
  }
};