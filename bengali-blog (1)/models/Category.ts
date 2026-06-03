import mongoose, { Schema } from 'mongoose';
import { isUsingLocalDB } from '../config/db';
import { MiniMongooseModel } from './MiniMongoose';

export interface ICategory {
  _id?: string;
  name: string;
  slug: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// 1. Mongoose Schema definition (Production Standard)
const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true }
}, { timestamps: true });

const MongooseCategory: any = mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

// 2. Offline Fallback Local DB Model
const LocalCategory = new MiniMongooseModel<ICategory>('categories');

// 3. Universal DB Wrapper Layer to abstract Mongoose and FileDB
export const Category = {
  find: (query?: any): any => {
    return isUsingLocalDB() ? LocalCategory.find(query) : MongooseCategory.find(query);
  },
  findOne: (query?: any): any => {
    return isUsingLocalDB() ? LocalCategory.findOne(query) : MongooseCategory.findOne(query);
  },
  findById: (id: string): any => {
    return isUsingLocalDB() ? LocalCategory.findById(id) : MongooseCategory.findById(id);
  },
  create: (data: Partial<ICategory>): any => {
    return isUsingLocalDB() ? LocalCategory.create(data) : MongooseCategory.create(data);
  },
  findByIdAndUpdate: (id: string, update: any, options: any = { new: true }): any => {
    return isUsingLocalDB() ? LocalCategory.findByIdAndUpdate(id, update, options) : MongooseCategory.findByIdAndUpdate(id, update, options);
  },
  findByIdAndDelete: (id: string): any => {
    return isUsingLocalDB() ? LocalCategory.findByIdAndDelete(id) : MongooseCategory.findByIdAndDelete(id);
  },
  countDocuments: (query?: any): any => {
    return isUsingLocalDB() ? LocalCategory.countDocuments(query) : MongooseCategory.countDocuments(query);
  },
  construct: (data: Partial<ICategory>): any => {
    if (isUsingLocalDB()) {
      return LocalCategory.construct(data);
    } else {
      return new MongooseCategory(data);
    }
  },
  // Expose the raw model if required
  getRawModel: (): any => MongooseCategory
};
