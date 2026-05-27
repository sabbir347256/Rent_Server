import { Types } from "mongoose";

export type IMessage = {
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  message: string;
  isRead: boolean;
};