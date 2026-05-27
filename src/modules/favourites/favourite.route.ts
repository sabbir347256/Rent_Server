import { Router } from "express";
import { checkAuth } from "../middleware/auth.middleware";
import { Role } from "../user/user.interface";
import { favouriteController } from "./favourite.controller";
const router = Router();

router.post('/toggle',checkAuth(Role.USER),favouriteController.toggleFavorite)
router.get('/check', checkAuth(Role.USER), favouriteController.checkFavoriteStatus);
router.get('/user-favorites/:userId', checkAuth(Role.USER), favouriteController.getUserFavorites);


export const favouriteRouter = router;
