import ProjectInquiry from "../models/projectInquiry.model.js";

export const createProjectInquiry = async (inquiryData) => {
  const inquiry = await ProjectInquiry.create(inquiryData);

  return inquiry;
};