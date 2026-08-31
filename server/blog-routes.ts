import { Router } from 'express';
import { db } from './db';
import { blogPosts, users } from '@shared/schema';
import { eq, desc } from 'drizzle-orm';
import { requireAuth } from './auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = uuidv4();
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // limit to 5MB
  },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed!"));
  }
});

const router = Router();

// Helper function to create slug from title
function createSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Get all published blog posts
router.get('/blog', async (req, res) => {
  try {
    const posts = await db.select({
      id: blogPosts.id,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      imageUrl: blogPosts.imageUrl,
      category: blogPosts.category,
      createdAt: blogPosts.createdAt,
      slug: blogPosts.slug,
      authorName: users.name,
      authorId: users.id
    })
    .from(blogPosts)
    .leftJoin(users, eq(blogPosts.authorId, users.id))
    .where(eq(blogPosts.isPublished, true))
    .orderBy(desc(blogPosts.createdAt));
    
    res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    res.status(500).json({ message: 'Failed to fetch blog posts' });
  }
});

// Get a single blog post by slug
router.get('/blog/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const post = await db.select({
      id: blogPosts.id,
      title: blogPosts.title,
      content: blogPosts.content,
      excerpt: blogPosts.excerpt,
      imageUrl: blogPosts.imageUrl,
      category: blogPosts.category,
      tags: blogPosts.tags,
      createdAt: blogPosts.createdAt,
      updatedAt: blogPosts.updatedAt,
      slug: blogPosts.slug,
      authorName: users.name,
      authorId: users.id
    })
    .from(blogPosts)
    .leftJoin(users, eq(blogPosts.authorId, users.id))
    .where(eq(blogPosts.slug, slug))
    .limit(1);
    
    if (post.length === 0) {
      return res.status(404).json({ message: 'Blog post not found' });
    }
    
    // Get the current view count
    const currentPost = await db.select({ viewCount: blogPosts.viewCount })
      .from(blogPosts)
      .where(eq(blogPosts.id, post[0].id))
      .limit(1);
    
    // Increment view count
    await db.update(blogPosts)
      .set({ viewCount: (currentPost[0]?.viewCount || 0) + 1 })
      .where(eq(blogPosts.id, post[0].id));
    
    res.status(200).json(post[0]);
  } catch (error) {
    console.error('Error fetching blog post:', error);
    res.status(500).json({ message: 'Failed to fetch blog post' });
  }
});

// Admin Routes - require authentication
// Get all blog posts (for admin)
router.get('/admin/blog', requireAuth, async (req: any, res) => {
  // Check if user is admin
  if (req.user?.user_type !== 'admin') {
    return res.status(403).json({ message: 'Unauthorized - Admin access required' });
  }
  
  try {
    const posts = await db.select()
      .from(blogPosts)
      .leftJoin(users, eq(blogPosts.authorId, users.id))
      .orderBy(desc(blogPosts.createdAt));
    
    res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching admin blog posts:', error);
    res.status(500).json({ message: 'Failed to fetch blog posts' });
  }
});

// Create a new blog post
router.post('/admin/blog', requireAuth, upload.single('image'), async (req: any, res) => {
  // Check if user is admin
  if (req.user?.user_type !== 'admin') {
    return res.status(403).json({ message: 'Unauthorized - Admin access required' });
  }
  
  try {
    const { title, content, category, excerpt, tags } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    
    // Create a slug from the title
    const slug = createSlug(title);
    
    // Handle image upload
    let imageUrl = null;
    if (req.file) {
      // Create relative URL for the image
      imageUrl = `/uploads/${req.file.filename}`;
    }
    
    // Parse tags if provided
    let parsedTags = null;
    if (tags) {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        console.error('Error parsing tags:', e);
      }
    }
    
    // Insert new post
    const newPost = await db.insert(blogPosts).values({
      title,
      content,
      slug,
      excerpt: excerpt || content.substring(0, 150) + '...',
      imageUrl,
      category: category || null,
      tags: parsedTags,
      authorId: req.user?.id || 0,
      isPublished: true,
      createdAt: new Date(),
    }).returning();
    
    res.status(201).json(newPost[0]);
  } catch (error) {
    console.error('Error creating blog post:', error);
    res.status(500).json({ message: 'Failed to create blog post' });
  }
});

// Update a blog post
router.put('/admin/blog/:id', requireAuth, upload.single('image'), async (req: any, res) => {
  // Check if user is admin
  if (req.user?.user_type !== 'admin') {
    return res.status(403).json({ message: 'Unauthorized - Admin access required' });
  }
  
  try {
    const { id } = req.params;
    const { title, content, category, excerpt, tags, isPublished } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    
    // Find existing post
    const existingPost = await db.select()
      .from(blogPosts)
      .where(eq(blogPosts.id, parseInt(id)))
      .limit(1);
    
    if (existingPost.length === 0) {
      return res.status(404).json({ message: 'Blog post not found' });
    }
    
    // Update slug only if title has changed
    let slug = existingPost[0].slug;
    if (title !== existingPost[0].title) {
      slug = createSlug(title);
    }
    
    // Handle image upload
    let imageUrl = existingPost[0].imageUrl;
    if (req.file) {
      // Create relative URL for the image
      imageUrl = `/uploads/${req.file.filename}`;
      
      // Delete old image if it exists
      if (existingPost[0].imageUrl) {
        const oldImagePath = path.join(process.cwd(), existingPost[0].imageUrl.slice(1));
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }
    
    // Parse tags if provided
    let parsedTags = existingPost[0].tags;
    if (tags) {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        console.error('Error parsing tags:', e);
      }
    }
    
    // Update post
    const updatedPost = await db.update(blogPosts)
      .set({
        title,
        content,
        slug,
        excerpt: excerpt || content.substring(0, 150) + '...',
        imageUrl,
        category: category || null,
        tags: parsedTags,
        isPublished: isPublished === 'true',
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, parseInt(id)))
      .returning();
    
    res.status(200).json(updatedPost[0]);
  } catch (error) {
    console.error('Error updating blog post:', error);
    res.status(500).json({ message: 'Failed to update blog post' });
  }
});

// Delete a blog post
router.delete('/admin/blog/:id', requireAuth, async (req: any, res) => {
  // Check if user is admin
  if (req.user?.user_type !== 'admin') {
    return res.status(403).json({ message: 'Unauthorized - Admin access required' });
  }
  
  try {
    const { id } = req.params;
    
    // Validate ID parameter
    const postId = parseInt(id);
    
    if (isNaN(postId)) {
      console.error('Error deleting blog post: Invalid ID', id);
      return res.status(400).json({ message: 'Invalid blog post ID' });
    }
    
    console.log('Attempting to delete blog post with ID:', postId);
    
    // Find existing post to get image URL
    const existingPost = await db.select()
      .from(blogPosts)
      .where(eq(blogPosts.id, postId))
      .limit(1);
    
    if (existingPost.length === 0) {
      return res.status(404).json({ message: 'Blog post not found' });
    }
    
    // Delete image file if it exists
    if (existingPost[0].imageUrl) {
      const imagePath = path.join(process.cwd(), existingPost[0].imageUrl.slice(1));
      if (fs.existsSync(imagePath)) {
        try {
          fs.unlinkSync(imagePath);
          console.log('Deleted image file:', existingPost[0].imageUrl);
        } catch (err) {
          console.error('Error deleting image file:', err);
          // Continue with post deletion even if image deletion fails
        }
      }
    }
    
    // Delete the post
    const result = await db.delete(blogPosts)
      .where(eq(blogPosts.id, postId))
      .returning({ id: blogPosts.id });
    
    console.log('Blog post deletion result:', result);
    
    res.status(200).json({ 
      message: 'Blog post deleted successfully',
      id: postId 
    });
  } catch (error) {
    console.error('Error deleting blog post:', error);
    res.status(500).json({ message: 'Failed to delete blog post' });
  }
});

export default router;