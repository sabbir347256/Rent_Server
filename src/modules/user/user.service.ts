import appError from "../../errorHelpers/appError";
import httpStatus from 'http-status-codes';
import { IsAuthProvider, IUser, Role } from "./user.interface";
import { User } from "./user.model";
import bycript from 'bcryptjs'
import { sanitizeUser } from "../utils/sanitizeUser";
import { createUserToken } from "../utils/createUserToken";

const createUser = async (payload: Partial<IUser>, file?: Express.Multer.File) => {
  const { fullName, email, password, confirmPassword, contactNo, nidNo, role, ...rest } =
    payload;
  const isUserExists = await User.findOne({ email: email as string });
  const isNidExists = await User.findOne({ nidNo: nidNo as string });
  const isContactExists = await User.findOne({ contactNo: contactNo as string });

  if (isUserExists) {
    throw new appError(httpStatus.BAD_REQUEST, "User Already Exist");
  }
  if (isNidExists) {
    throw new appError(httpStatus.BAD_REQUEST, "NidNo Already Exist");
  }
  if (isContactExists) {
    throw new appError(httpStatus.BAD_REQUEST, "ContactNo Already Exist");
  }

  if (password !== confirmPassword) {
    throw new appError(httpStatus.BAD_REQUEST, "Password Do not match");
  }

  const profileImage = file ? file.path : "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg";

  const hashPassword = await bycript.hash(password as string, 10);

  const authProvider: IsAuthProvider = {
    provider: "credentials",
    providerID: email as string,
  };

  let isApproved = true;

  if (role === Role.MANAGER) {
    isApproved = false;
  }

  const user = await User.create({
    fullName: fullName as string,
    email: email as string,
    password: hashPassword,
    contactNo: contactNo as string,
    nidNo: nidNo as string,
    role: role ?? Role.USER,
    isApproved,
    profileImage,
    auths: [authProvider],
    ...rest,
  });

  const userTokens = await createUserToken(user)

  const sanitizedUser = sanitizeUser(user);

  return {
    user: sanitizedUser,
    accessToken: userTokens.accessToken,
    refreshToken: userTokens.refreshToken,
  };
};


const updateUser = async (
  id: string,
  payload: Partial<IUser>,
  file?: Express.Multer.File
) => {
  const isUserExists = await User.findById(id);

  if (!isUserExists) {
    throw new appError(httpStatus.NOT_FOUND, "User not found");
  }

  const { fullName, contactNo, address } = payload;
  const updateData: Partial<IUser> = {};

  if (fullName) updateData.fullName = fullName;
  if (address) updateData.address = address;

  if (contactNo) {
    const bdPhoneRegex = /^(?:\+88|88)?(01[3-9]\d{8})$/;

    if (!bdPhoneRegex.test(contactNo)) {
      throw new appError(
        httpStatus.BAD_REQUEST,
        "Invalid Bangladeshi contact number. It must be 11 digits and start with 01"
      );
    }

    const isContactExists = await User.findOne({
      contactNo,
      _id: { $ne: id }
    });

    if (isContactExists) {
      throw new appError(httpStatus.BAD_REQUEST, "Contact number already in use");
    }

    updateData.contactNo = contactNo;
  }

  if (file) {
    updateData.profileImage = file.path;
  }

  const result = await User.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  return sanitizeUser(result!);
};

export const userService = {
  createUser,
  updateUser
}