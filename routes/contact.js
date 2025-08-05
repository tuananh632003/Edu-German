const express = require('express');
const { body, validationResult } = require('express-validator');
const Contact = require('../models/Contact');
const { protect, authorize } = require('../middleware/auth');
const { sendContactEmail } = require('../utils/email');

const router = express.Router();

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
router.post('/', [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Tên phải có từ 2-50 ký tự'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Email không hợp lệ'),
    body('subject')
        .trim()
        .isLength({ min: 5, max: 100 })
        .withMessage('Chủ đề phải có từ 5-100 ký tự'),
    body('message')
        .trim()
        .isLength({ min: 10, max: 1000 })
        .withMessage('Nội dung phải có từ 10-1000 ký tự'),
    body('phone')
        .optional()
        .matches(/^[0-9+\-\s()]+$/)
        .withMessage('Số điện thoại không hợp lệ')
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

        const { name, email, phone, subject, message } = req.body;

        // Create contact
        const contact = await Contact.create({
            name,
            email,
            phone,
            subject,
            message,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
        });

        // Send email notification (if configured)
        try {
            await sendContactEmail(contact);
        } catch (emailError) {
            console.error('❌ Email sending failed:', emailError);
            // Don't fail the request if email fails
        }

        res.status(201).json({
            status: 'success',
            message: 'Gửi tin nhắn thành công! Chúng tôi sẽ phản hồi sớm nhất có thể.',
            data: {
                contact: contact.summary
            }
        });

    } catch (error) {
        console.error('❌ Contact submission error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get all contacts (admin only)
// @route   GET /api/contact
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 10, status, priority, search } = req.query;

        // Build query
        const query = {};
        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { subject: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } }
            ];
        }

        // Execute query with pagination
        const contacts = await Contact.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        // Get total count
        const total = await Contact.countDocuments(query);

        res.status(200).json({
            status: 'success',
            data: {
                contacts,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                    itemsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Get contacts error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get single contact
// @route   GET /api/contact/:id
// @access  Private/Admin
router.get('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        
        if (!contact) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy tin nhắn'
            });
        }

        // Mark as read if status is pending
        if (contact.status === 'pending') {
            await contact.markAsRead();
        }

        res.status(200).json({
            status: 'success',
            data: {
                contact
            }
        });

    } catch (error) {
        console.error('❌ Get contact error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Update contact status
// @route   PUT /api/contact/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), [
    body('status')
        .isIn(['pending', 'read', 'replied', 'archived'])
        .withMessage('Trạng thái không hợp lệ'),
    body('notes')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Ghi chú không được quá 500 ký tự')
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

        const { status, notes } = req.body;

        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy tin nhắn'
            });
        }

        // Update status
        contact.status = status;
        if (notes) contact.notes = notes;

        await contact.save();

        res.status(200).json({
            status: 'success',
            message: 'Cập nhật trạng thái thành công',
            data: {
                contact
            }
        });

    } catch (error) {
        console.error('❌ Update contact status error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Add tags to contact
// @route   PUT /api/contact/:id/tags
// @access  Private/Admin
router.put('/:id/tags', protect, authorize('admin'), [
    body('tags')
        .isArray()
        .withMessage('Tags phải là một mảng'),
    body('tags.*')
        .trim()
        .isLength({ min: 1, max: 20 })
        .withMessage('Mỗi tag phải có từ 1-20 ký tự')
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

        const { tags } = req.body;

        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy tin nhắn'
            });
        }

        // Add tags (avoid duplicates)
        tags.forEach(tag => {
            if (!contact.tags.includes(tag)) {
                contact.tags.push(tag);
            }
        });

        await contact.save();

        res.status(200).json({
            status: 'success',
            message: 'Thêm tags thành công',
            data: {
                contact
            }
        });

    } catch (error) {
        console.error('❌ Add tags error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Delete contact
// @route   DELETE /api/contact/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        
        if (!contact) {
            return res.status(404).json({
                status: 'error',
                message: 'Không tìm thấy tin nhắn'
            });
        }

        await contact.remove();

        res.status(200).json({
            status: 'success',
            message: 'Xóa tin nhắn thành công'
        });

    } catch (error) {
        console.error('❌ Delete contact error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

// @desc    Get contact statistics
// @route   GET /api/contact/stats/overview
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin'), async (req, res) => {
    try {
        const stats = await Contact.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    read: {
                        $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] }
                    },
                    replied: {
                        $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] }
                    },
                    archived: {
                        $sum: { $cond: [{ $eq: ['$status', 'archived'] }, 1, 0] }
                    }
                }
            }
        ]);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayStats = await Contact.aggregate([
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
                    pending: 0,
                    read: 0,
                    replied: 0,
                    archived: 0
                },
                todayCount: todayStats[0]?.count || 0
            }
        });

    } catch (error) {
        console.error('❌ Get contact stats error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Lỗi server'
        });
    }
});

module.exports = router; 