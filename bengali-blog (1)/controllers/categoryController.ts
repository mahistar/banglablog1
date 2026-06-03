import { Request, Response, NextFunction } from 'express';
import { Category } from '../models/Category';
import { slugify } from '../utils/slugify';

/**
 * @desc    Get all categories
 * @route   GET /api/categories
 * @access  Public
 */
export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: categories.length,
      categories
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Create a category
 * @route   POST /api/categories
 * @access  Private/Admin
 */
export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, slug } = req.body;

    if (!name) {
      res.status(400);
      throw new Error('Please provide a category name.');
    }

    // Auto-generate slug if not provided
    const categorySlug = slugify(slug || name);

    // Check if category already exists
    const existingCategory = await Category.findOne({ slug: categorySlug });
    if (existingCategory) {
      res.status(400);
      throw new Error(`A category with this name or slug "${categorySlug}" already exists.`);
    }

    const category = await Category.create({
      name: name.trim(),
      slug: categorySlug
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category
    });
  } catch (error) {
    next(error);
  }
}
