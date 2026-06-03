import { Router } from 'express';
import { 
  createPost, 
  getPosts, 
  getPostBySlug, 
  updatePost, 
  deletePost 
} from '../controllers/postController';
import { protect } from '../middleware/auth';

const router = Router();

// Route: GET /api/posts -> Get posts (Public, filter, search, paginate)
router.get('/', getPosts);

// Route: GET /api/posts/:slug -> Get single post details (Public)
router.get('/:slug', getPostBySlug);

// Route: POST /api/posts -> Publish new post (Admin Protected)
router.post('/', protect, createPost);

// Route: PUT /api/posts/:id -> Edit post (Admin Protected)
router.put('/:id', protect, updatePost);

// Route: DELETE /api/posts/:id -> Delete post (Admin Protected)
router.delete('/:id', protect, deletePost);

export default router;
