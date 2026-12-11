import userModel from "../../../models/user.models.js";
import {
  generateAccessToken,
} from "../../../utils/auth.utils.js";

export const refreshTokenService = async (
  decoded,
  refreshToken
) => {
  const { id, email } = decoded;
  const existingUser = await userModel
    .findById(id)
    .select("+refreshToken");

  if (!existingUser || existingUser.email !== email) {
    throw new Error("Invalid refresh token");
  }

  if (existingUser.refreshToken !== refreshToken) {
    throw new Error("Invalid refresh token");
  }

  return generateAccessToken(existingUser);
};

export const LogoutUser = async ({
  refreshToken,
  userId,
} = {}) => {
  const filter = refreshToken
    ? { refreshToken, ...(userId ? { _id: userId } : {}) }
    : userId
      ? { _id: userId }
      : null;

  if (!filter) return null;

  return userModel.findOneAndUpdate(
    filter,
    { $set: { refreshToken: null } },
    { new: true }
  );
};
