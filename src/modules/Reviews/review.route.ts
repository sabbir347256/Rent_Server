import { Router } from "express";
import { checkAuth } from "../middleware/auth.middleware";
import { Role } from "../user/user.interface";
import { ReviewController } from "./Review.controller";

const router = Router();

router.patch("/rating", checkAuth(Role.USER), ReviewController.createOrUpdateReview);
router.get("/user-rating", checkAuth(Role.USER), ReviewController.getUserSpecificReview);
router.get("/average-rating/:managerId", ReviewController.getManagerAverageRating);
router.get('/my-reviews', checkAuth(Role.MANAGER), ReviewController.getMyReviews);
router.delete('/:id', checkAuth(Role.MANAGER), ReviewController.deleteReview);


export const ReviewRouter = router;
