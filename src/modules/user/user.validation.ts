import { z } from "zod";
import { Role } from "./user.interface";

export const createUserZodSchema = z
  .object({
    fullName: z
      .string()
      .min(3, "Full name must be at least 3 characters")
      .max(50, "Full name too long"),

    email: z.string().email("Invalid email address"),

    password: z.string().min(5, "Password must be at least 5 characters"),

    confirmPassword: z.string(),

    nidNo: z
      .string()
      .regex(/^(?:\d{10}|\d{13}|\d{17})$/, "NID must be 10, 13, or 17 digits"),

    contactNo: z
      .string()
      .regex(
        /^01[3-9]\d{8}$/,
        "Invalid Bangladeshi phone number (must be 11 digits, start with 01)",
      ),
    role: z
      .enum([Role.USER, Role.MANAGER, Role.ADMIN], {
        message: "Role must be USER, MANAGER or ADMIN",
      })
      .optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and Confirm Password do not match",
    path: ["confirmPassword"],
  });
