import { Types } from "mongoose";

export enum Role {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  USER = "USER",
}

export type IsAuthProvider = {
  provider: "google" | "credentials";
  providerID: string;
};

export enum IsActive {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  BLOCKED = "BLOCKED",
}

export type IUser = {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  contactNo: string;
  nidNo: string;
  password: string;
  confirmPassword?: string;
  profileImage?: string;
  isVerified: boolean;
  isDeleted: boolean;
  isApproved: boolean;
  address : string;
  role: Role;
  isActive?: IsActive;
  auths: IsAuthProvider[];
}
