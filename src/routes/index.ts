import { Router } from "express";
import { userRoutes } from "../modules/user/user.routes";
import { AuthRouter } from "../modules/auth/auth.routes";
import { propertyRouter } from "../modules/property/property.route";
import { bookingRouter } from "../modules/Booking/booking.route";
import { ReviewRouter } from "../modules/Reviews/review.route";
import { favouriteRouter } from "../modules/favourites/favourite.route";
import { MessageRoutes } from "../modules/message/message.route";

export const router = Router();

const moduleRoutes = [
  {
    path: "/user",
    router: userRoutes,
  },
  {
    path: "/auth",
    router: AuthRouter,
  }
  ,
  {
    path : '/property',
    router : propertyRouter
  }
  ,
  {
    path : '/booking',
    router : bookingRouter
  }
  ,
  {
    path : '/review',
    router : ReviewRouter
  }
  ,
  {
    path : '/favourite',
    router : favouriteRouter
  },
  {
    path : '/messages',
    router : MessageRoutes
  },

];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.router);
});
