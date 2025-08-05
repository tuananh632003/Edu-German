const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all published courses
// @route   GET /api/courses
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, category, level, search, featured, free } = req.query;

        // Build query
        const query = { status: 'published' };
        if (category) query.category = category;
        if (level) query.level = level;
        if (featured === 'true') query.isFeatured = true;
        if (free === 'true') query.isFree = true;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        // Execute query with pagination
        const courses = await Course.find(query)
            .populate('instructor', 'name avatar bio')
            .sort({ publishedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        // Get total count
        const total = await Course.countDocuments(query);

        res.status(200).json({
            status: 'success',
            data: {
                courses,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                    itemsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Get courses error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get single course by slug
// @route   GET /api/courses/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
    try {
        const course = await Course.findOne({ 
            slug: req.params.slug, 
            status: 'published' 
        }).populate('instructor', 'name avatar bio');

        if (!course) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy khóa học'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                course
            }
        });

    } catch (error) {
        console.error('❌ Get course error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Create new course (teacher/admin only)
// @route   POST /api/courses
// @access  Private
router.post('/', protect, authorize('admin', 'teacher'), [
    body('title')
        .trim()
        .isLength({ min: 10, max: 200 })
        .withMessage('Tiêu đề phải có từ 10-200 ký tự'),
    body('description')
        .trim()
        .isLength({ min: 50, max: 1000 })
        .withMessage('Mô tả phải có từ 50-1000 ký tự'),
    body('category')
        .isIn([
            'phuong-phap-day-hoc',
            'cong-nghe-giao-duc',
            'ky-nang-giang-day',
            'quan-ly-lop-hoc',
            'tai-lieu-giao-an',
            'khac'
        ])
        .withMessage('Danh mục không hợp lệ'),
    body('level')
        .isIn(['beginner', 'intermediate', 'advanced'])
        .withMessage('Cấp độ không hợp lệ'),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Giá phải là số dương'),
    body('isFree')
        .optional()
        .isBoolean()
        .withMessage('Trạng thái miễn phí không hợp lệ')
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

        const { 
            title, 
            description, 
            shortDescription,
            category, 
            level, 
            price = 0, 
            originalPrice = 0,
            discount = 0,
            isFree = false,
            requirements,
            learningOutcomes,
            tags,
            certificate = false,
            seo 
        } = req.body;

        // Create course
        const course = await Course.create({
            title,
            description,
            shortDescription,
            category,
            level,
            price,
            originalPrice,
            discount,
            isFree,
            requirements,
            learningOutcomes,
            tags,
            certificate,
            seo,
            instructor: req.user.id
        });

        res.status(201).json({
            status: 'success',
            message: 'Tạo khóa học thành công',
            data: {
                course
            }
        });

    } catch (error) {
        console.error('❌ Create course error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private
router.put('/:id', protect, authorize('admin', 'teacher'), [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 10, max: 200 })
        .withMessage('Tiêu đề phải có từ 10-200 ký tự'),
    body('description')
        .optional()
        .trim()
        .isLength({ min: 50, max: 1000 })
        .withMessage('Mô tả phải có từ 50-1000 ký tự'),
    body('category')
        .optional()
        .isIn([
            'phuong-phap-day-hoc',
            'cong-nghe-giao-duc',
            'ky-nang-giang-day',
            'quan-ly-lop-hoc',
            'tai-lieu-giao-an',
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

        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy khóa học'
            });
        }

        // Check if user is instructor or admin
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền chỉnh sửa khóa học này'
            });
        }

        // Update fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                course[key] = req.body[key];
            }
        });

        await course.save();

        res.status(200).json({
            status: 'success',
            message: 'Cập nhật khóa học thành công',
            data: {
                course
            }
        });

    } catch (error) {
        console.error('❌ Update course error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        
        if (!course) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy khóa học'
            });
        }

        // Check if user is instructor or admin
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền xóa khóa học này'
            });
        }

        await course.remove();

        res.status(200).json({
            status: 'success',
            message: 'Xóa khóa học thành công'
        });

    } catch (error) {
        console.error('❌ Delete course error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Add lesson to course
// @route   POST /api/courses/:id/lessons
// @access  Private
router.post('/:id/lessons', protect, authorize('admin', 'teacher'), [
    body('title')
        .trim()
        .isLength({ min: 5, max: 100 })
        .withMessage('Tiêu đề bài học phải có từ 5-100 ký tự'),
    body('content')
        .trim()
        .isLength({ min: 10 })
        .withMessage('Nội dung bài học phải có ít nhất 10 ký tự'),
    body('duration')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Thời lượng phải là số nguyên dương'),
    body('isFree')
        .optional()
        .isBoolean()
        .withMessage('Trạng thái miễn phí không hợp lệ')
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

        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy khóa học'
            });
        }

        // Check if user is instructor or admin
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền thêm bài học vào khóa học này'
            });
        }

        const { title, description, content, videoUrl, duration, isFree, attachments, quiz } = req.body;

        // Add lesson
        await course.addLesson({
            title,
            description,
            content,
            videoUrl,
            duration: duration || 0,
            isFree: isFree || false,
            attachments,
            quiz
        });

        res.status(200).json({
            status: 'success',
            message: 'Thêm bài học thành công',
            data: {
                course
            }
        });

    } catch (error) {
        console.error('❌ Add lesson error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Rate course
// @route   POST /api/courses/:id/rate
// @access  Private
router.post('/:id/rate', protect, [
    body('rating')
        .isFloat({ min: 1, max: 5 })
        .withMessage('Đánh giá phải từ 1-5 sao')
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

        const { rating } = req.body;

        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy khóa học'
            });
        }

        // Add rating
        await course.addRating(rating);

        res.status(200).json({
            status: 'success',
            message: 'Đánh giá khóa học thành công',
            data: {
                rating: course.rating
            }
        });

    } catch (error) {
        console.error('❌ Rate course error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get course categories
// @route   GET /api/courses/categories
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
                slug: 'ky-nang-giang-day',
                name: 'Kỹ năng giảng dạy',
                description: 'Phát triển kỹ năng giảng dạy'
            },
            {
                slug: 'quan-ly-lop-hoc',
                name: 'Quản lý lớp học',
                description: 'Kỹ năng quản lý và tổ chức lớp học'
            },
            {
                slug: 'tai-lieu-giao-an',
                name: 'Tài liệu giáo án',
                description: 'Tài liệu và giáo án mẫu'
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
        console.error('❌ Get course categories error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

module.exports = router; 