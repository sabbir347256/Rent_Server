import { Router } from "express";
import { upload } from "../../config/multer";
import { Role } from "../user/user.interface";
import { checkAuth } from "../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/property",
  checkAuth(Role.USER),
  bookingController.createBooking
);
router.get(
  "/get-manager-booking",
  checkAuth(Role.MANAGER),
  bookingController.getManagerBookings
);

router.get('/',checkAuth(Role.ADMIN), bookingController.getAllBookings);

router.patch('/update-status/:id',checkAuth(Role.MANAGER),bookingController.updateBookingStatus)



export const bookingRouter = router;
