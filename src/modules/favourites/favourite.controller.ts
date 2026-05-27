import { Request, Response } from "express";
import { Favorite } from "./favourite.model";

const toggleFavorite = async (req: Request, res: Response) => {
    try {
        const { propertyId, userId, ownerId }: { propertyId: string; userId: string; ownerId: string } = req.body;
        const existingFavorite = await Favorite.findOne({ userId, propertyId });

        if (existingFavorite) {
            await Favorite.findByIdAndDelete(existingFavorite._id);
            res.status(200).json({
                success: true,
                message: "Removed from favorites",
                isFavorited: false
            });
            return;
        }

        const newFavorite = await Favorite.create({
            propertyId,
            userId,
            ownerId,
        });

        res.status(201).json({
            success: true,
            message: "Added to favorites",
            data: newFavorite,
            isFavorited: true
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

const checkFavoriteStatus = async (req: Request, res: Response)=> {
    try {
        const userId = req.query.userId as string;
        const propertyId = req.query.propertyId as string;

        if (!userId || !propertyId) {
            res.status(400).json({
                success: false,
                message: "userId and propertyId are required"
            });
            return;
        }

        const existingFavorite = await Favorite.findOne({
            userId: userId,
            propertyId: propertyId
        });

        res.status(200).json({
            success: true,
            exists: !!existingFavorite
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

const getUserFavorites = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId as string;

        const favorites = await Favorite.find({ userId })
            .populate({
                path: 'propertyId',
                model: 'Property'
            })
            .populate({
                path: 'userId',
                select: '-password',
                model: 'User'
            })
            .populate({
                path: 'ownerId',
                select: '-password',
                model: 'User'
            });

        res.status(200).json({
            success: true,
            count: favorites.length,
            data: favorites
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

export const favouriteController = {
    toggleFavorite,
    checkFavoriteStatus,
    getUserFavorites
}