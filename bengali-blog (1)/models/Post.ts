import mongoose, { Schema } from 'mongoose';
import { isUsingLocalDB } from '../config/db';
import { MiniMongooseModel } from './MiniMongoose';

export interface IPost {
  _id?: string;
  title: string;
  slug: string;
  content: string; // supports HTML or Markdown text
  thumbnail: string; // image link (Cloudinary or public CDN)
  category: any; // Mongoose ObjectId or Category slug/id
  tags?: string[];
  views: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// 1. Mongoose Schema definition (Production Standard)
const PostSchema = new Schema<IPost>({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  content: { type: String, required: true },
  thumbnail: { type: String, required: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  tags: { type: [String], default: [] },
  views: { type: Number, default: 0 }
}, { timestamps: true });

const MongoosePost: any = mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);

// 2. Offline Fallback Local DB Model
const LocalPost = new MiniMongooseModel<IPost>('posts');

// 3. Universal DB Wrapper Layer to abstract Mongoose and FileDB
export const Post = {
  find: (query?: any): any => {
    return isUsingLocalDB() ? LocalPost.find(query) : MongoosePost.find(query);
  },
  findOne: (query?: any): any => {
    return isUsingLocalDB() ? LocalPost.findOne(query) : MongoosePost.findOne(query);
  },
  findById: (id: string): any => {
    return isUsingLocalDB() ? LocalPost.findById(id) : MongoosePost.findById(id);
  },
  create: (data: Partial<IPost>): any => {
    return isUsingLocalDB() ? LocalPost.create(data) : MongoosePost.create(data);
  },
  findByIdAndUpdate: (id: string, update: any, options: any = { new: true }): any => {
    return isUsingLocalDB() ? LocalPost.findByIdAndUpdate(id, update, options) : MongoosePost.findByIdAndUpdate(id, update, options);
  },
  findByIdAndDelete: (id: string): any => {
    return isUsingLocalDB() ? LocalPost.findByIdAndDelete(id) : MongoosePost.findByIdAndDelete(id);
  },
  countDocuments: (query?: any): any => {
    return isUsingLocalDB() ? LocalPost.countDocuments(query) : MongoosePost.countDocuments(query);
  },
  construct: (data: Partial<IPost>): any => {
    if (isUsingLocalDB()) {
      return LocalPost.construct(data);
    } else {
      return new MongoosePost(data);
    }
  },
  getRawModel: (): any => MongoosePost
};
