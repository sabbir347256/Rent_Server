import { Types } from "mongoose";

export interface IBooking {
  userName: string;
  userEmail: string;
  userPhone: string;
  propertyId: Types.ObjectId;
  userID: Types.ObjectId;
  isBooking : boolean;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  serviceFee: number
}