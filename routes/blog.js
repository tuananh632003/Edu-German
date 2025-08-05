const express = require('express');
const { body, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all published blogs
// @route   GET /api/blog
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, category, search, featured } = req.query;

        // Build query
        const query = { status: 'published' };
        if (category) query.category = category;
        if (featured === 'true') query.isFeatured = true;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        // Execute query with pagination
        const blogs = await Blog.find(query)
            .populate('author', 'name avatar')
            .sort({ publishedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        // Get total count
        const total = await Blog.countDocuments(query);

        res.status(200).json({
            status: 'success',
            data: {
                blogs,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                    itemsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Get blogs error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get single blog by slug
// @route   GET /api/blog/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
    try {
        const blog = await Blog.findOne({ 
            slug: req.params.slug, 
            status: 'published' 
        }).populate('author', 'name avatar bio');

        if (!blog) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy bài viết'
            });
        }

        // Increment view count
        await blog.incrementViewCount();

        res.status(200).json({
            status: 'success',
            data: {
                blog
            }
        });

    } catch (error) {
        console.error('❌ Get blog error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Create new blog (admin/teacher only)
// @route   POST /api/blog
// @access  Private
router.post('/', protect, authorize('admin', 'teacher'), [
    body('title')
        .trim()
        .isLength({ min: 10, max: 200 })
        .withMessage('Tiêu đề phải có từ 10-200 ký tự'),
    body('content')
        .trim()
        .isLength({ min: 50 })
        .withMessage('Nội dung phải có ít nhất 50 ký tự'),
    body('category')
        .isIn([
            'phuong-phap-day-hoc',
            'cong-nghe-giao-duc',
            'kinh-nghiem-giang-day',
            'tai-lieu-hoc-tap',
            'tin-tuc-giao-duc',
            'khac'
        ])
        .withMessage('Danh mục không hợp lệ'),
    body('excerpt')
        .optional()
        .isLength({ max: 300 })
        .withMessage('Tóm tắt không được quá 300 ký tự'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags phải là một mảng'),
    body('isFeatured')
        .optional()
        .isBoolean()
        .withMessage('Trạng thái featured không hợp lệ')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: 'error',
                message: 'Dữ liệu không hợp lệ',
                errors: errors.array()
            });
        }

        const { title, content, category, excerpt, tags, isFeatured, seo } = req.body;

        // Create blog
        const blog = await Blog.create({
            title,
            content,
            category,
            excerpt,
            tags,
            isFeatured: isFeatured || false,
            seo,
            author: req.user.id
        });

        res.status(201).json({
            status: 'success',
            message: 'Tạo bài viết thành công',
            data: {
                blog
            }
        });

    } catch (error) {
        console.error('❌ Create blog error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Update blog
// @route   PUT /api/blog/:id
// @access  Private
router.put('/:id', protect, authorize('admin', 'teacher'), [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 10, max: 200 })
        .withMessage('Tiêu đề phải có từ 10-200 ký tự'),
    body('content')
        .optional()
        .trim()
        .isLength({ min: 50 })
        .withMessage('Nội dung phải có ít nhất 50 ký tự'),
    body('category')
        .optional()
        .isIn([
            'phuong-phap-day-hoc',
            'cong-nghe-giao-duc',
            'kinh-nghiem-giang-day',
            'tai-lieu-hoc-tap',
            'tin-tuc-giao-duc',
            'khac'
        ])
        .withMessage('Danh mục không hợp lệ')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: 'error',
                message: 'Dữ liệu không hợp lệ',
                errors: errors.array()
            });
        }

        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy bài viết'
            });
        }

        // Check if user is author or admin
        if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền chỉnh sửa bài viết này'
            });
        }

        // Update fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                blog[key] = req.body[key];
            }
        });

        await blog.save();

        res.status(200).json({
            status: 'success',
            message: 'Cập nhật bài viết thành công',
            data: {
                blog
            }
        });

    } catch (error) {
        console.error('❌ Update blog error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Delete blog
// @route   DELETE /api/blog/:id
// @access  Private
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        
        if (!blog) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy bài viết'
            });
        }

        // Check if user is author or admin
        if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền xóa bài viết này'
            });
        }

        await blog.remove();

        res.status(200).json({
            status: 'success',
            message: 'Xóa bài viết thành công'
        });

    } catch (error) {
        console.error('❌ Delete blog error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Like/Unlike blog
// @route   POST /api/blog/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        
        if (!blog) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy bài viết'
            });
        }

        // Toggle like (simple implementation)
        // In a real app, you'd want to track who liked what
        await blog.incrementLikeCount();

        res.status(200).json({
            status: 'success',
            message: 'Đã thích bài viết',
            data: {
                likeCount: blog.likeCount
            }
        });

    } catch (error) {
        console.error('❌ Like blog error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get blog categories
// @route   GET /api/blog/categories
// @access  Public
router.get('/categories', async (req, res) => {
    try {
        const categories = [
            {
                slug: 'phuong-phap-day-hoc',
                name: 'Phương pháp dạy học',
                description: 'Các phương pháp dạy học hiện đại và hiệu quả'
            },
            {
                slug: 'cong-nghe-giao-duc',
                name: 'Công nghệ giáo dục',
                description: 'Ứng dụng công nghệ trong giáo dục'
            },
            {
                slug: 'kinh-nghiem-giang-day',
                name: 'Kinh nghiệm giảng dạy',
                description: 'Chia sẻ kinh nghiệm từ các giáo viên'
            },
            {
                slug: 'tai-lieu-hoc-tap',
                name: 'Tài liệu học tập',
                description: 'Tài liệu và tài nguyên học tập'
            },
            {
                slug: 'tin-tuc-giao-duc',
                name: 'Tin tức giáo dục',
                description: 'Tin tức và xu hướng giáo dục mới nhất'
            },
            {
                slug: 'khac',
                name: 'Khác',
                description: 'Các chủ đề khác về giáo dục'
            }
        ];

        res.status(200).json({
            status: 'success',
            data: {
                categories
            }
        });

    } catch (error) {
        console.error('❌ Get categories error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

module.exports = router; 