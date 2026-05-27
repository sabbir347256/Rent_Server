import mongoose, { Model, Schema } from "mongoose";
import { IsActive, IsAuthProvider, IUser, Role } from "./user.interface";

const authProviderSchema = new Schema<IsAuthProvider>(
  {
    provider: { type: String, required: true },
    providerID: { type: String, required: true },
  },
  {
    versionKey: false,
    _id: false,
  },
);

const UserSchema: Schema<IUser> = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    contactNo: { type: String, required: true, unique: true, trim: true },
    nidNo: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    address : {type : String},
    confirmPassword: { type: String },
    profileImage: { type: String, default: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" },
    isVerified: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.USER,
      required: true,
    },
    isActive: {
      type: String,
      enum: Object.values(IsActive),
      default: IsActive.ACTIVE,
    },
    auths: [authProviderSchema],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema);
