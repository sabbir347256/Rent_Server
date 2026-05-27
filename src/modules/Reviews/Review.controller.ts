import { Request, Response } from "express";
import { User } from "../user/user.model";
import { Review } from "./review.model";
import mongoose from "mongoose";

const createOrUpdateReview = async (req: Request, res: Response) => {
  try {
    const { managerId, userId, rating, comment } = req.body;

    if (!managerId || !userId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }


    const result = await Review.findOneAndUpdate(
      { managerId, userId },
      { rating, comment },
      {
        new: true,
        upsert: true,
        includeResultMetadata: true
      }
    );

    const isUpdated = result.lastErrorObject?.updatedExisting;
    const review = result.value;

    const allReviews = await Review.find({ managerId });
    const totalRatings = allReviews.length;
    const sumRatings = allReviews.reduce((acc, curr) => acc + curr.rating, 0);
    const averageRating = (sumRatings / totalRatings).toFixed(1);

    await User.findByIdAndUpdate(managerId, {
      rating: Number(averageRating),
      totalProperties: totalRatings,
    });

    res.status(200).json({
      success: true,
      message: isUpdated
        ? "Rating updated successfully"
        : "Rating submitted successfully",
      data: review,
      averageRating
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const getUserSpecificReview = async (req: Request, res: Response) => {
  try {
    const { userId, managerId } = req.query;

    if (!userId || !managerId) {
      return res.status(400).json({
        success: false,
        message: "userId and managerId are required in query params",
      });
    }

    const review = await Review.findOne({
      userId: userId as string,
      managerId: managerId as string
    });

    res.status(200).json({
      success: true,
      message: "User rating fetched successfully",
      data: review || { rating: 0 },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getManagerAverageRating = async (req: Request, res: Response) => {
  try {
    const managerID = req.params.managerId as string;

    const stats = await Review.aggregate([
      {
        $match: { managerId: new mongoose.Types.ObjectId(managerID) }
      },
      {
        $group: {
          _id: "$managerId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    if (stats.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          averageRating: 0,
          totalReviews: 0
        }
      });
    }

    const { averageRating, totalReviews } = stats[0];
    const finalRating = parseFloat(averageRating.toFixed(1));

    await User.findByIdAndUpdate(managerID, {
      rating: finalRating,
    });

    res.status(200).json({
      success: true,
      data: {
        managerID,
        averageRating: finalRating,
        totalReviews
      }
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMyReviews = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }
    const managerId = (req.user as any).userId;

    const reviews = await Review.find({ managerId })
      .populate('userId',)
      .populate('managerId');

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const deleteReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      data: null,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const ReviewController = {
  createOrUpdateReview,
  getUserSpecificReview,
  getManagerAverageRating,
  getMyReviews,
  deleteReview
}