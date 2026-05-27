import { Types } from "mongoose";
import { IJwtPayload } from "../utils/jwt";

export interface IProperty {
  propertyTitle: string;
  isApproved: boolean;
  isBooking: boolean;
  description: string;
  propertyType: "apartment" | "house" | "flat" | "office" | "villa";
  monthlyRent: number;
  address: string;
  city: string;
  area: string;
  bedroom: number;
  serviceFee : number;
  availableDate: string;
  bathroom: number;
  squareArea: number;
  features: string[];
  amenities: string[];
  images: string[];
  createdAt: Date;
  updatedAt: Date;
  user : Types.ObjectId
}