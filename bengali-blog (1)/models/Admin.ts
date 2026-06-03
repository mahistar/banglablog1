import mongoose, { Schema } from 'mongoose';
import { isUsingLocalDB } from '../config/db';
import { MiniMongooseModel } from './MiniMongoose';

export interface IAdmin {
  _id?: string;
  username: string;
  password: string; // bcrypt-hashed password
  createdAt?: Date;
  updatedAt?: Date;
}

// 1. Mongoose Schema definition (Production Standard)
const AdminSchema = new Schema<IAdmin>({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
}, { timestamps: true });

const MongooseAdmin: any = mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);

// 2. Offline Fallback Local DB Model
const LocalAdmin = new MiniMongooseModel<IAdmin>('admins');

// 3. Universal DB Wrapper Layer to abstract Mongoose and FileDB
export const Admin = {
  find: (query?: any): any => {
    return isUsingLocalDB() ? LocalAdmin.find(query) : MongooseAdmin.find(query);
  },
  findOne: (query?: any): any => {
    return isUsingLocalDB() ? LocalAdmin.findOne(query) : MongooseAdmin.findOne(query);
  },
  findById: (id: string): any => {
    return isUsingLocalDB() ? LocalAdmin.findById(id) : MongooseAdmin.findById(id);
  },
  create: (data: Partial<IAdmin>): any => {
    return isUsingLocalDB() ? LocalAdmin.create(data) : MongooseAdmin.create(data);
  },
  findByIdAndUpdate: (id: string, update: any, options: any = { new: true }): any => {
    return isUsingLocalDB() ? LocalAdmin.findByIdAndUpdate(id, update, options) : MongooseAdmin.findByIdAndUpdate(id, update, options);
  },
  findByIdAndDelete: (id: string): any => {
    return isUsingLocalDB() ? LocalAdmin.findByIdAndDelete(id) : MongooseAdmin.findByIdAndDelete(id);
  },
  countDocuments: (query?: any): any => {
    return isUsingLocalDB() ? LocalAdmin.countDocuments(query) : MongooseAdmin.countDocuments(query);
  },
  construct: (data: Partial<IAdmin>): any => {
    if (isUsingLocalDB()) {
      return LocalAdmin.construct(data);
    } else {
      return new MongooseAdmin(data);
    }
  },
  getRawModel: (): any => MongooseAdmin
};
