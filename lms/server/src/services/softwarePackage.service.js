import SoftwarePackage from "../models/softwarePackage.model.js";


// get all software packages
export const getAllSoftwarePackages = async () => {
  const packages = await SoftwarePackage.find({ isActive: true })
    .sort({ createdAt: 1 });

  return packages;
};


