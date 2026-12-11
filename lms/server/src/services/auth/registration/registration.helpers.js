import imagekit from "../../../config/imagekit.js";

export const prepareRegistrationData = () => {
  return {
    accountType: "STUDENT",
  };
};

export const uploadAvatar = async (file) => {
  if (!file) {
    return {
      url: null,
      fileId: null,
    };
  }

  const uploadResponse = await imagekit.files.upload({
    file: file.buffer.toString("base64"),
    fileName: `${Date.now()}-${file.originalname}`,
    folder: "/lms/avatars",
  });

  return {
    url: uploadResponse.url,
    fileId: uploadResponse.fileId,
  };
};

export const throwDuplicateRegistrationError = (error) => {
  if (error?.code === 11000) {
    throw new Error("Email or mobile number already exists");
  }

  throw error;
};