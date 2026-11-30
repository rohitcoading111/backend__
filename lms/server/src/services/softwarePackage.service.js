import SoftwarePackage from "../models/softwarePackage.model.js";
import ProjectInquiry from "../models/projectInquiry.model.js";
import {sendSoftwarePackageRequestEmail} from "./softwarePackageEmail.service.js"

// Get all software packages
export const getAllSoftwarePackages = async () => {
  const packages = await SoftwarePackage.find({ isActive: true }).sort({
    createdAt: 1,
  });

  return packages;
};

// Create predefined package request
export const createPackageRequest = async (requestData) => {
  const { name, email, phone, packageSlug, message } = requestData;

  // Validate required fields
  if (!name?.trim() || !email?.trim() || !phone?.trim() || !packageSlug?.trim()) {
    throw new Error("All required fields must be provided");
  }

  // Find package from database
  const softwarePackage = await SoftwarePackage.findOne({
    slug: packageSlug.trim(),
    isActive: true,
  });

  // Validate package existence
  if (!softwarePackage) {
    throw new Error("Selected software package is not available");
  }

  // Create package inquiry
  const inquiry = await ProjectInquiry.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),

    projectType: softwarePackage.name,

    packageId: softwarePackage._id,
    packageName: softwarePackage.name,
    packagePrice: softwarePackage.price,

    description: message?.trim() || `Request for ${softwarePackage.name} package`,
  });
  await sendSoftwarePackageRequestEmail({
  name: inquiry.name,
  email: inquiry.email,
  phone: inquiry.phone,
  packageName: inquiry.packageName,
  packagePrice: inquiry.packagePrice,
  message: inquiry.description,
});

  return inquiry;
};


// Get all predefined package requests
export const getAllPackageRequests = async () => {
  const requests = await ProjectInquiry.find({
    projectType: { $in: ["Basic", "Medium", "Advanced"] },
  }).sort({ createdAt: -1 });

  return requests;
};


// inquiry for any project
export const createProjectInquiry = async (inquiryData) => {
  const inquiry = await ProjectInquiry.create(inquiryData);

  return inquiry;
};

