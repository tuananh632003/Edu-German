const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 10, role, search, isActive } = req.query;

        // Build query
        const query = {};
        if (role) query.role = role;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { bio: { $regex: search, $options: 'i' } }
            ];
        }

        // Execute query with pagination
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        // Get total count
        const total = await User.countDocuments(query);

        res.status(200).json({
            status: 'success',
            data: {
                users,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                    itemsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Get users error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Check if user is requesting their own profile or is admin
        if (req.user.id !== req.params.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền xem thông tin người dùng này'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                user
            }
        });

    } catch (error) {
        console.error('❌ Get user error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Update user (admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Tên phải có từ 2-50 ký tự'),
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Email không hợp lệ'),
    body('role')
        .optional()
        .isIn(['user', 'teacher', 'admin'])
        .withMessage('Vai trò không hợp lệ'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('Trạng thái hoạt động không hợp lệ')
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

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Update fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                user[key] = req.body[key];
            }
        });

        await user.save();

        res.status(200).json({
            status: 'success',
            message: 'Cập nhật người dùng thành công',
            data: {
                user: user.fullProfile
            }
        });

    } catch (error) {
        console.error('❌ Update user error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Prevent admin from deleting themselves
        if (user.id === req.user.id) {
            return res.status(400).json({
                status: 'error',
                message: 'Không thể xóa tài khoản của chính mình'
            });
        }

        await user.remove();

        res.status(200).json({
            status: 'success',
            message: 'Xóa người dùng thành công'
        });

    } catch (error) {
        console.error('❌ Delete user error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get user statistics
// @route   GET /api/users/stats/overview
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin'), async (req, res) => {
    try {
        const stats = await User.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    active: {
                        $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
                    },
                    inactive: {
                        $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
                    },
                    users: {
                        $sum: { $cond: [{ $eq: ['$role', 'user'] }, 1, 0] }
                    },
                    teachers: {
                        $sum: { $cond: [{ $eq: ['$role', 'teacher'] }, 1, 0] }
                    },
                    admins: {
                        $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
                    }
                }
            }
        ]);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayStats = await User.aggregate([
            {
                $match: {
                    createdAt: { $gte: today }
                }
            },
            {
                $group: {
                    _id: null,
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                overview: stats[0] || {
                    total: 0,
                    active: 0,
                    inactive: 0,
                    users: 0,
                    teachers: 0,
                    admins: 0
                },
                todayCount: todayStats[0]?.count || 0
            }
        });

    } catch (error) {
        console.error('❌ Get user stats error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get user's courses (if teacher)
// @route   GET /api/users/:id/courses
// @access  Private
router.get('/:id/courses', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Check if user is requesting their own courses or is admin
        if (req.user.id !== req.params.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền xem khóa học của người dùng này'
            });
        }

        // Only teachers can have courses
        if (user.role !== 'teacher') {
            return res.status(400).json({
                status: 'error',
                message: 'Chỉ giáo viên mới có khóa học'
            });
        }

        const Course = require('../models/Course');
        const courses = await Course.find({ instructor: req.params.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: 'success',
            data: {
                courses
            }
        });

    } catch (error) {
        console.error('❌ Get user courses error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get user's blogs (if teacher/admin)
// @route   GET /api/users/:id/blogs
// @access  Private
router.get('/:id/blogs', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Check if user is requesting their own blogs or is admin
        if (req.user.id !== req.params.id && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                message: 'Không có quyền xem bài viết của người dùng này'
            });
        }

        // Only teachers and admins can have blogs
        if (!['teacher', 'admin'].includes(user.role)) {
            return res.status(400).json({
                status: 'error',
                message: 'Chỉ giáo viên và admin mới có bài viết'
            });
        }

        const Blog = require('../models/Blog');
        const blogs = await Blog.find({ author: req.params.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: 'success',
            data: {
                blogs
            }
        });

    } catch (error) {
        console.error('❌ Get user blogs error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

module.exports = router; 