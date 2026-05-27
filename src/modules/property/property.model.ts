import mongoose, { Schema } from "mongoose";
import { IProperty } from "./property.interface";

const propertySchema: Schema<IProperty> = new Schema(
  {
    propertyTitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    availableDate : {type : String, required : true},
    isApproved : {
      type : Boolean, default :false
    },
    isBooking : {
      type : Boolean, default :false
    },
    propertyType: {
      type: String,
      enum: ["apartment", "house", "flat", "office", "villa"],
      required: true,
    },
    monthlyRent: {
      type: Number,
      required: true,
    },
    serviceFee : {type : Number, default : 0},
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    area: {
      type: String,
      required: true,
    },
    bedroom: {
      type: Number,
      required: true,
    },
    bathroom: {
      type: Number,
      required: true,
    },
    squareArea: {
      type: Number,
      required: true,
    },
    features: [
      {
        type: String,
      },
    ],
    amenities: [
      {
        type: String,
      },
    ],
    images: [
      {
        type: String,
        required: true,
      },
    ],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Property = mongoose.model<IProperty>("Property", propertySchema);
