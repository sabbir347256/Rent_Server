import { NextFunction, Request, Response } from "express";
import { ZodObject } from "zod";
import { envVars } from "../../config/env";
import { User } from "../user/user.model";
import jwt, { JwtPayload } from "jsonwebtoken";

export const validateRequest =
  (zodSchema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await zodSchema.parseAsync(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };

export const tokenVerification = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader)
      return res.status(401).json({ message: "No token provided" });

    const token = authHeader.split(" ")[1];

    if (!envVars.JWT_ACCESS_SECRET) {
      throw new Error("JWT secret is not defined");
    }
    if (!token) {
      throw new Error("token is required");
    }

    const decoded = jwt.verify(token, envVars.JWT_ACCESS_SECRET) as JwtPayload;

    const user = await User.findById(decoded.userId);
    

    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
