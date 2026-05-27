import { Document, Types } from 'mongoose';

export interface IFavorite{
  propertyId: Types.ObjectId;
  userId: Types.ObjectId;
  ownerId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}