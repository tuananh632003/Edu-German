const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Tên phải có từ 2-50 ký tự'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Email không hợp lệ'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Mật khẩu phải có ít nhất 6 ký tự')
        .matches(/\d/)
        .withMessage('Mật khẩu phải chứa ít nhất 1 số'),
    body('role')
        .optional()
        .isIn(['user', 'teacher', 'admin'])
        .withMessage('Vai trò không hợp lệ')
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

        const { name, email, password, role = 'user', phone, bio } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                status: 'error',
                message: 'Email đã được sử dụng'
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            role,
            phone,
            bio
        });

        // Generate token
        const token = user.getSignedJwtToken();

        res.status(201).json({
            status: 'success',
            message: 'Đăng ký thành công',
            data: {
                user: user.fullProfile,
                token
            }
        });

    } catch (error) {
        console.error('❌ Register error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Email không hợp lệ'),
    body('password')
        .notEmpty()
        .withMessage('Vui lòng nhập mật khẩu')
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

        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                status: 'error',
                message: 'Tài khoản đã bị khóa'
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Update last login
        await user.updateLastLogin();

        // Generate token
        const token = user.getSignedJwtToken();

        res.status(200).json({
            status: 'success',
            message: 'Đăng nhập thành công',
            data: {
                user: user.fullProfile,
                token
            }
        });

    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        res.status(200).json({
            status: 'success',
            data: {
                user: user.fullProfile
            }
        });

    } catch (error) {
        console.error('❌ Get current user error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Tên phải có từ 2-50 ký tự'),
    body('phone')
        .optional()
        .matches(/^[0-9+\-\s()]+$/)
        .withMessage('Số điện thoại không hợp lệ'),
    body('bio')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Giới thiệu không được quá 500 ký tự')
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

        const { name, phone, bio } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Update fields
        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (bio) user.bio = bio;

        await user.save();

        res.status(200).json({
            status: 'success',
            message: 'Cập nhật thông tin thành công',
            data: {
                user: user.fullProfile
            }
        });

    } catch (error) {
        console.error('❌ Update profile error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
router.put('/password', protect, [
    body('currentPassword')
        .notEmpty()
        .withMessage('Vui lòng nhập mật khẩu hiện tại'),
    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('Mật khẩu mới phải có ít nhất 6 ký tự')
        .matches(/\d/)
        .withMessage('Mật khẩu mới phải chứa ít nhất 1 số')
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

        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy người dùng'
            });
        }

        // Check current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({
                status: 'error',
                message: 'Mật khẩu hiện tại không đúng'
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.status(200).json({
            status: 'success',
            message: 'Đổi mật khẩu thành công'
        });

    } catch (error) {
        console.error('❌ Change password error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, async (req, res) => {
    try {
        // In a real application, you might want to blacklist the token
        // For now, we'll just return a success message
        res.status(200).json({
            status: 'success',
            message: 'Đăng xuất thành công'
        });

    } catch (error) {
        console.error('❌ Logout error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

module.exports = router; 