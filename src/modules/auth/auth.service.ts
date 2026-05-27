import appError from "../../errorHelpers/appError";
import bcryptjs from 'bcryptjs';
import httpStatus from 'http-status-codes';
import { IUser } from "../user/user.interface";
import { User } from "../user/user.model";
import { createUserToken } from "../utils/createUserToken";

const credentialLogin = async (payload: Partial<IUser>) => {
  const { email, password } = payload;
  const isUserExists = await User.findOne({ email: email as string });

  if (!isUserExists) {
    throw new appError(httpStatus.BAD_REQUEST, "Email Does not Exits");
  }

  const isPasswordMatch = await bcryptjs.compare(
    password as string,
    isUserExists.password as string,
  );

  if (!isPasswordMatch) {
    throw new appError(httpStatus.BAD_REQUEST, "InCorrect Password");
  }

 const userTokens =await createUserToken(isUserExists);

  const { password: pass, ...rest } = isUserExists.toObject();

  return {
    email: isUserExists.email as string,
    accessToken: userTokens.accessToken,
    refreshToken: userTokens.refreshToken,
    user: rest,
  };
};

export const authServices ={
    credentialLogin
}