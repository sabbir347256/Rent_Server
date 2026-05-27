import { NextFunction, Request, Response } from "express";
import { Booking } from "./booking.model";
import QueryBuilder from "../utils/queryBuilder";
import { Property } from "../property/property.model";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { propertyId } = req.body;
    const userID = (req as any).user?.userId;

    const existingBooking = await Booking.findOne({
      propertyId,
      userID,
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "Already you are booked here",
      });
    }

    const bookingData = {
      ...req.body,
      userID,
    };

    const result = await Booking.create(bookingData);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not create booking",
      error,
    });
  }
};

const getAllBookings = async (req: Request, res: Response) => {
  try {
    const searchableFields = ["userName", "userEmail", "userPhone", "status"];

    const bookingQuery = new QueryBuilder(
      Booking.find().populate([
        {
          path: "propertyId",
          populate: {
            path: "user"
          },
        },
        {
          path: "userID"
        },
      ]),
      req.query,
    )
      .search(searchableFields)
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await bookingQuery.modelQuery;
    const meta = await bookingQuery.countTotal();

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      meta,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

const getManagerBookings = async (req: Request, res: Response) => {
  try {
    const managerId = (req as any).user?.userId;

    const bookingQuery = new QueryBuilder(
      Booking.find().populate({
        path: "propertyId",
        match: { user: managerId },
      }),
      req.query,
    )
      .search(["userName", "userEmail", "userPhone"])
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await bookingQuery.modelQuery.exec();

    const filteredBookings = result.filter(
      (booking) => booking.propertyId !== null,
    );

    res.status(200).json({
      success: true,
      message: "Manager's bookings retrieved successfully",
      meta: await bookingQuery.countTotal(),
      data: filteredBookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching bookings",
      error,
    });
  }
};

const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "confirmed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const isBookingActive = status === "confirmed";
    const serviceFeeValue = isBookingActive ? 500 : 0;

    const result = await Booking.findByIdAndUpdate(
      id,
      {
        status,
        isBooking: isBookingActive,
        serviceFee: serviceFeeValue
      },
      { new: true, runValidators: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (result.propertyId) {
      await Property.findByIdAndUpdate(
        result.propertyId,
        { isBooking: isBookingActive }
      );
    }

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not update booking status",
      error,
    });
  }
};

export const bookingController = {
  createBooking,
  getManagerBookings,
  updateBookingStatus,
  getAllBookings,
};
