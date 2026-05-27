import mongoose, { Schema, model, Types } from "mongoose";
import { IMessage } from "./message.type";

const MessageSchema = new Schema<IMessage>(
  {
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const Message = mongoose.model<IMessage>("Message", MessageSchema);