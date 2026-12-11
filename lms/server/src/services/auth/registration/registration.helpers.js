import imagekit from "../../../config/imagekit.js";

const ACTIVE_SELLER_AGREEMENT_VERSION = "1.0";

export const prepareRegistrationData = ({
  accountType,
  businessName,
  businessType,
  agreementAccepted,
}) => {
  const normalizedAccountType = (
    accountType || "STUDENT"
  ).toUpperCase();

  if (!["STUDENT", "BUSINESS"].includes(normalizedAccountType)) {
    throw new Error("INVALID_ACCOUNT_TYPE");
  }

  if (normalizedAccountType === "STUDENT") {
    return {
      accountType: "STUDENT",
      businessProfile: undefined,
      sellerAgreement: undefined,
    };
  }

  const normalizedBusinessName = businessName?.trim();
  const normalizedBusinessType = businessType?.toUpperCase();

  if (!normalizedBusinessName) {
    throw new Error("BUSINESS_NAME_REQUIRED");
  }

  if (
    !["INDIVIDUAL", "COMPANY", "INSTITUTE"].includes(
      normalizedBusinessType
    )
  ) {
    throw new Error("INVALID_BUSINESS_TYPE");
  }

  if (
    agreementAccepted !== true &&
    agreementAccepted !== "true"
  ) {
    throw new Error("SELLER_AGREEMENT_REQUIRED");
  }

  return {
    accountType: "BUSINESS",
    businessProfile: {
      businessName: normalizedBusinessName,
      businessType: normalizedBusinessType,
    },
    sellerAgreement: {
      version: ACTIVE_SELLER_AGREEMENT_VERSION,
      acceptedAt: new Date(),
    },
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
