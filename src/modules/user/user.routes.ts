import { Router } from "express";
import { userController } from "./user.controller";
import { validateRequest } from "../middleware/validation";
import { createUserZodSchema } from "./user.validation";
import { upload } from "../../config/multer";
import { checkAuth } from "../middleware/auth.middleware";
import { Role } from "./user.interface";



const router = Router();

router.post('/register',upload.single('profileImage'),validateRequest(createUserZodSchema), userController.createUser);
router.get('/pending-manager',checkAuth(Role.ADMIN), userController.getPendingManagers);
router.patch('/update-status/:id',checkAuth(Role.ADMIN), userController.updateManagerStatus);
router.patch("/update-profile/:id",checkAuth(Role.ADMIN,Role.USER,Role.MANAGER),upload.single("profileImage"),userController.updateUser);
router.get('/all-users',checkAuth(Role.ADMIN), userController.getAllUsers);
router.get('/all-manager',checkAuth(Role.ADMIN), userController.getallmanager);
router.get('/get-profile',checkAuth(Role.ADMIN,Role.USER,Role.MANAGER), userController.getMyProfile);


export const userRoutes = router;