import { Request, Response, NextFunction } from 'express';
import { Post, IPost } from '../models/Post';
import { Category } from '../models/Category';
import { slugify } from '../utils/slugify';
import { isUsingLocalDB } from '../config/db';

/**
 * @desc    Create a new blog post
 * @route   POST /api/posts
 * @access  Private/Admin
 */
export async function createPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, slug, content, thumbnail, category, tags } = req.body;

    // 1. Validations
    if (!title || !content || !thumbnail || !category) {
      res.status(400);
      throw new Error('Please fill out all required fields: title, content, thumbnail, and category.');
    }

    // 2. Validate Category exists
    const categoryDoc = await Category.findById(category) || await Category.findOne({ slug: category });
    if (!categoryDoc) {
      res.status(400);
      throw new Error(`Invalid category ID or slug: "${category}" does not exist.`);
    }

    // 3. Generate SEO-friendly slug
    const postSlug = slugify(slug || title);

    // 4. Check if post slug is already taken
    const existingPost = await Post.findOne({ slug: postSlug });
    if (existingPost) {
      res.status(400);
      throw new Error(`A post with this title or slug "${postSlug}" already exists.`);
    }

    // 5. Parse Tags
    let parsedTags: string[] = [];
    if (tags) {
      parsedTags = Array.isArray(tags) 
        ? tags.map(t => t.trim()) 
        : tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0);
    }

    // 6. Create post
    const post = await Post.create({
      title: title.trim(),
      slug: postSlug,
      content,
      thumbnail,
      category: categoryDoc._id,
      tags: parsedTags,
      views: 0
    });

    res.status(201).json({
      success: true,
      message: 'Blog post published successfully.',
      post
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get all blog posts with sorting, filtering, searching and pagination
 * @route   GET /api/posts
 * @access  Public
 */
export async function getPosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 6;
    const skip = (page - 1) * limit;

    const categoryParam = req.query.category as string;
    const searchParam = req.query.search as string;
    const tagParam = req.query.tag as string;

    let filter: any = {};

    // 1. Resolve category filter if specified
    if (categoryParam) {
      const categoryDoc = await Category.findOne({ slug: categoryParam }) || await Category.findById(categoryParam);
      if (categoryDoc) {
        filter.category = categoryDoc._id;
      } else {
        // If query category isn't valid, return empty result gracefully
        res.status(200).json({
          success: true,
          count: 0,
          pagination: { total: 0, page, limit, pages: 0 },
          posts: []
        });
        return;
      }
    }

    // 2. Handle simple text search (Mongoose regex mode / Mock DB adapter)
    if (searchParam) {
      if (isUsingLocalDB()) {
        // Handled below in postfiltering logic to secure identical regex support
      } else {
        filter.$or = [
          { title: { $regex: searchParam, $options: 'i' } },
          { content: { $regex: searchParam, $options: 'i' } }
        ];
      }
    }

    // 3. Handle tag filter
    if (tagParam) {
      filter.tags = tagParam;
    }

    // Fetch total and results
    let postsQuery = Post.find(filter).populate('category').sort({ createdAt: -1 });

    let total = 0;
    let posts: any[] = [];

    if (isUsingLocalDB()) {
      // Local Database operations
      let rawPosts = await postsQuery.exec();

      // Apply in-memory text search if local fallback is active
      if (searchParam) {
        const queryLower = searchParam.toLowerCase();
        rawPosts = rawPosts.filter((p: any) => 
          (p.title && p.title.toLowerCase().includes(queryLower)) || 
          (p.content && p.content.toLowerCase().includes(queryLower))
        );
      }

      total = rawPosts.length;
      posts = rawPosts.slice(skip, skip + limit);
    } else {
      // Direct high-performance Mongoose database queries
      total = await Post.countDocuments(filter);
      posts = await postsQuery.skip(skip).limit(limit).exec();
    }

    const pages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        total,
        page,
        limit,
        pages,
        hasNextPage: page < pages,
        hasPrevPage: page > 1
      },
      posts
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get blog post details by SEO slug (increments view count)
 * @route   GET /api/posts/:slug
 * @access  Public
 */
export async function getPostBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { slug } = req.params;

    // 1. Look up post and populate category
    const post = await Post.findOne({ slug }).populate('category');

    if (!post) {
      res.status(404);
      throw new Error(`Blog article with slug "${slug}" was not found.`);
    }

    // 2. Increment view count (run asynchronously without waiting to optimize load speed)
    const currentViews = typeof post.views === 'number' ? post.views : 0;
    await Post.findByIdAndUpdate(post._id!, { $set: { views: currentViews + 1 } });
    
    // Increment local property for response
    post.views = currentViews + 1;

    res.status(200).json({
      success: true,
      post
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update an existing blog post
 * @route   PUT /api/posts/:id
 * @access  Private/Admin
 */
export async function updatePost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { title, slug, content, thumbnail, category, tags } = req.body;

    // 1. Fetch post
    let post = await Post.findById(id);
    if (!post) {
      res.status(404);
      throw new Error(`Blog article with ID "${id}" was not found.`);
    }

    const updates: any = {};

    // 2. Resolve parameters
    if (title !== undefined) {
      updates.title = title.trim();
      // Auto-update slug if custom slug is not provided
      if (!slug) {
        updates.slug = slugify(title);
      }
    }

    if (slug !== undefined) {
      updates.slug = slugify(slug);
    }

    // Ensure updated slug is unique
    if (updates.slug && updates.slug !== post.slug) {
      const existingSlug = await Post.findOne({ slug: updates.slug });
      if (existingSlug) {
        res.status(400);
        throw new Error(`Cannot update slug. A post with slug "${updates.slug}" already exists.`);
      }
    }

    if (content !== undefined) updates.content = content;
    if (thumbnail !== undefined) updates.thumbnail = thumbnail;

    if (category !== undefined) {
      const categoryDoc = await Category.findById(category) || await Category.findOne({ slug: category });
      if (!categoryDoc) {
        res.status(400);
        throw new Error(`Invalid category reference: "${category}" does not exist.`);
      }
      updates.category = categoryDoc._id;
    }

    if (tags !== undefined) {
      updates.tags = Array.isArray(tags) 
        ? tags.map(t => t.trim()) 
        : tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0);
    }

    // 3. Update the database record
    const updatedPost = await Post.findByIdAndUpdate(id, { $set: updates }, { new: true }).populate('category');

    res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      post: updatedPost
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete a blog post
 * @route   DELETE /api/posts/:id
 * @access  Private/Admin
 */
export async function deletePost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404);
      throw new Error(`Blog article with ID "${id}" was not found.`);
    }

    await Post.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
}
