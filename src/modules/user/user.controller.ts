import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status-codes";
import { utils } from "../utils/utils";
import { userService } from "./user.service";
import { Role } from "./user.interface";
import { User } from "./user.model";
import QueryBuilder from "../utils/queryBuilder";
import { JwtPayload } from "jsonwebtoken";

const createUser = async (req: Request, res: Response, next: NextFunction) => {
  const user = await userService.createUser(req.body, req.file);

  return utils.sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "User Created Successfully",
    success: true,
    data: user,
  });
};


const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  const ID = req.params.id as string;
  const user = await userService.updateUser(ID, req.body, req.file);

  return utils.sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User Updated Successfully",
    success: true,
    data: user,
  });
};

const getMyProfile = async (req: Request, res: Response) => {
  try {
    const userPayload = req.user as JwtPayload;

    if (!userPayload || !userPayload.email) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        success: false,
        message: "Invalid token or user not authenticated",
      });
    }

    const user = await User.findOne({ email: userPayload.email });

    if (!user) {
      return res.status(httpStatus.NOT_FOUND).json({
        success: false,
        message: "User not found in database",
      });
    }

    res.status(httpStatus.OK).json({
      success: true,
      message: "User profile retrieved successfully",
      data: user,
    });
  } catch (error: any) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

const getPendingManagers = async (req: Request, res: Response) => {
  try {
    const managerQuery = new QueryBuilder(
      User.find({
        role: Role.MANAGER,
        isApproved: false,
        isDeleted: false,
      }),
      req.query,
    )
      .search(["fullName", "email", "contactNo"])
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await managerQuery.modelQuery;
    const meta = await managerQuery.countTotal();

    res.status(200).json({
      success: true,
      message: "Pending managers retrieved successfully",
      meta,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
      error: error,
    });
  }
};

const updateManagerStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { isApproved },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: `Manager status updated to ${isApproved ? "Approved" : "Pending"}`,
      data: updatedUser,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  const userSearchableFields = ["fullName", "email", "contactNo"];
  const userQuery = new QueryBuilder(User.find({ role: "USER" }), req.query)
    .search(userSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await userQuery.modelQuery;
  const meta = await userQuery.countTotal();

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    meta,
    data: result,
  });
};

const getallmanager = async (req: Request, res: Response) => {
  const userSearchableFields = ["fullName", "email", "contactNo"];
  const userQuery = new QueryBuilder(User.find({ role: "MANAGER" }), req.query)
    .search(userSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await userQuery.modelQuery;
  const meta = await userQuery.countTotal();

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    meta,
    data: result,
  });
};

const updateUserApprovalStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isApproved } = req.body;

  const result = await User.findByIdAndUpdate(
    id,
    { isApproved },
    { new: true, runValidators: true },
  );

  res.status(200).json({
    success: true,
    message: "User status updated successfully",
    data: result,
  });
};

export const userController = {
  createUser,
  getPendingManagers,
  updateManagerStatus,
  getAllUsers,
  updateUserApprovalStatus,
  getallmanager,
  getMyProfile,
  updateUser
};
