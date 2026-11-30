import SoftwarePackage from "../models/softwarePackage.model.js";
import ProjectInquiry from "../models/projectInquiry.model.js";

// get all software packages
export const getAllSoftwarePackages = async () => {
  const packages = await SoftwarePackage.find({ isActive: true })
    .sort({ createdAt: 1 });

  return packages;
};

// inquiry for any project
export const createProjectInquiry = async (inquiryData) => {
  const inquiry = await ProjectInquiry.create(inquiryData);

  return inquiry;
};

