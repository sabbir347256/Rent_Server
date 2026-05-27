import cookieParser from "cookie-parser";
import express, { Request, Response } from "express";
import cors from "cors";
import httpStatus from "http-status-codes";
import { router } from "./routes";
import { globalErrorHandler } from "./errorHelpers/golbalErrorHandle";
import notFound from "./errorHelpers/notFound";
import passport from "passport";
import expressSession from 'express-session';
import './config/passport';

const app = express();

app.use(
  expressSession({
    secret: "Your Secret",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use(passport.initialize());
app.use(passport.session());
app.use(express.json());
app.use(cookieParser());
app.use(cors());

app.use("/api/v1", router);

app.get("/", async (req: Request, res: Response) => {
  res.status(httpStatus.OK).json({
    message: "welcome to our rent-management server............",
  });
});

app.use(globalErrorHandler);
app.use(notFound);

export default app;
