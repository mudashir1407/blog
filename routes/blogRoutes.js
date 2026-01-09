const express = require('express');
const blogController = require('../controllers/blogController');
const { ensureAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Blog = require('../modles/blog');

const router = express.Router();

/* =========================
   BLOG ROUTES
========================= */

// Show all blogs
router.get('/', ensureAuth, blogController.blog_index);

// Create blog
router.get('/create', ensureAuth, blogController.blog_create_get);
router.post('/create', ensureAuth, upload.single('imageFile'), blogController.blog_create_post);

// Live search
router.get('/live-search', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.json([]);

    const blogs = await Blog.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { body: { $regex: q, $options: 'i' } }
      ]
    })
      .limit(6)
      .select('title createdAt');

    res.json(blogs);
  } catch (err) {
    res.status(500).json([]);
  }
});

// Blog details
router.get('/:id', ensureAuth, blogController.blog_details);

// Delete blog
router.delete('/:id', ensureAuth, blogController.blog_delete);

// Like blog
router.post('/:id/like', ensureAuth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    blog.likes += 1;
    await blog.save();

    res.json({ likes: blog.likes });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

/* =========================
   COMMENTS
========================= */

// ADD COMMENT
router.post('/:id/comment', ensureAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    const comment = {
      text,
      user: req.user._id,
      userName: req.user.username || req.user.name
    };

    blog.comments.push(comment);
    await blog.save();

    const saved = blog.comments.at(-1);

    res.json({
      commentsCount: blog.comments.length,
      comment: {
        _id: saved._id,
        text: saved.text,
        user: saved.user.toString(),
        userName: saved.userName,
        createdAt: saved.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Comment failed' });
  }
});


// ✏️ EDIT COMMENT (OWNER ONLY)
router.put('/:blogId/comment/:commentId', ensureAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });

    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    const comment = blog.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not allowed' });
    }

    comment.text = text;
    await blog.save();

    res.json({ success: true, text: comment.text });
  } catch (err) {
    res.status(500).json({ error: 'Edit failed' });
  }
});


// 💬 REPLY TO COMMENT
router.post('/:blogId/comment/:commentId/reply', ensureAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Reply required' });

    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    const comment = blog.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const reply = {
      text,
      user: req.user._id,
      userName: req.user.username || req.user.name
    };

    comment.replies.push(reply);
    await blog.save();

    const savedReply = comment.replies.at(-1);

    res.json({
      reply: {
        _id: savedReply._id,
        text: savedReply.text,
        user: savedReply.user.toString(),
        userName: savedReply.userName,
        createdAt: savedReply.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Reply failed' });
  }
});


// 🗑 DELETE COMMENT
router.delete('/:blogId/comment/:commentId', ensureAuth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    const comment = blog.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not allowed' });
    }

    comment.deleteOne();
    await blog.save();

    res.json({ commentsCount: blog.comments.length });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});


module.exports = router;
