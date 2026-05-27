import { Request, Response } from "express";
import { Property } from "./property.model";
import { JwtPayload } from "jsonwebtoken";
import appError from "../../errorHelpers/appError";
import httpStatus from "http-status-codes";
import QueryBuilder from "../utils/queryBuilder";

const createProperty = async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    const user = req.user as JwtPayload;

    if (!user) {
      throw new appError(httpStatus.NOT_FOUND, "User not found");
    }

    const imageUrls = files.map((file: any) => file.path);

    const {
      propertyTitle,
      description,
      propertyType,
      monthlyRent,
      address,
      city,
      area,
      bedroom,
      bathroom,
      squareArea,
      features,
      amenities,
      availableDate
    } = req.body;

    const property = await Property.create({
      propertyTitle,
      description,
      propertyType,
      monthlyRent,
      address,
      city,
      area,
      bedroom,
      bathroom,
      squareArea,
      availableDate,
      features: features ? JSON.parse(features) : [],
      amenities: amenities ? JSON.parse(amenities) : [],
      images: imageUrls,
      user: user.userId,
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: property,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllProperties = async (req: Request, res: Response) => {
  try {
    const propertySearchableFields = ["propertyTitle", "address", "city", "propertyType"];

    const propertyQuery = new QueryBuilder(
      Property.find({ isApproved: true, isBooking: false }),
      req.query
    )
      .search(propertySearchableFields)
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await propertyQuery.modelQuery.populate("user", "name email");

    const meta = await propertyQuery.countTotal();

    res.status(200).json({
      success: true,
      message: "Properties retrieved successfully",
      meta,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error,
    });
  }
};

const getPropertyByName = async (req: Request, res: Response) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Property name is required in query parameters",
      });
    }

    const result = await Property.findOne({
      propertyTitle: { $regex: name as string, $options: "i" },
      isApproved: true,
    }).populate("user", "name email");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "No property found with this name",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Property retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error,
    });
  }
};

const getAllPropertiesforAdmin = async (req: Request, res: Response) => {
  try {
    const searchableFields = [
      "propertyTitle",
      "address",
      "city",
      "description",
    ];

    const propertyQuery = new QueryBuilder(
      Property.find({ isApproved: false }).populate("user", "fullName email contactNo"),
      req.query,
    )
      .search(searchableFields)
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await propertyQuery.modelQuery;

    const meta = await propertyQuery.countTotal();

    res.status(200).json({
      success: true,
      message: "Properties retrieved successfully",
      meta,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
      error,
    });
  }
};

const getSingleProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await Property.findById(id).populate("user");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Property not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Property retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error,
    });
  }
};

const getAllPropertiesByUser = async (req: Request, res: Response) => {
  try {
    const queryObj = { ...req.query };

    const excludeFields = ["searchTerm", "sort", "limit", "page", "fields"];
    excludeFields.forEach((el) => delete queryObj[el]);

    let searchTerm = "";
    if (req.query.searchTerm) {
      searchTerm = req.query.searchTerm as string;
    }

    const userEmail = (req as any).user?.email;

    const searchQuery = Property.find({
      $or: [
        { propertyTitle: { $regex: searchTerm, $options: "i" } },
        { address: { $regex: searchTerm, $options: "i" } },
        { city: { $regex: searchTerm, $options: "i" } },
      ],
    });

    let filterQuery = searchQuery.find(queryObj);

    filterQuery = filterQuery.populate({
      path: "user",
      match: { email: userEmail },
      select: "name email",
    });

    const sort = (req.query.sort as string) || "-createdAt";
    filterQuery = filterQuery.sort(sort);

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    filterQuery = filterQuery.skip(skip).limit(limit);

    let result = await filterQuery;

    result = result.filter((property) => property.user !== null);

    const total = result.length;

    res.status(200).json({
      success: true,
      message: "Properties retrieved successfully",
      meta: {
        page,
        limit,
        total,
        totalPage: Math.ceil(total / limit),
      },
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error,
    });
  }
};

const deleteProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userEmail = (req as any).user?.email;

    const property = await Property.findById(id).populate("user");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if ((property.user as any).email !== userEmail) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this property",
      });
    }

    await Property.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Property deleted successfully",
      data: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error,
    });
  }
};
const updatePropertyStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isApproved field is required and must be a boolean",
      });
    }

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      { isApproved },
      { new: true, runValidators: true },
    );

    if (!updatedProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: `Property status updated to ${isApproved ? "Approved" : "Pending"}`,
      data: updatedProperty,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};


const getOwnAllPropertyCount = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params;

    if (!managerId) {
      return res.status(400).json({
        success: false,
        message: "Manager ID is required",
      });
    }

    const propertyCount = await Property.countDocuments({ user: managerId });

    res.status(200).json({
      success: true,
      message: "Property count retrieved successfully",
      data: {
        totalProperties: propertyCount,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const propertyController = {
  getAllPropertiesByUser,
  createProperty,
  getAllProperties,
  getSingleProperty,
  deleteProperty,
  getAllPropertiesforAdmin,
  updatePropertyStatus,
  getOwnAllPropertyCount,
  getPropertyByName
};
