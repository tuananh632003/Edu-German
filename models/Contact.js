const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Vui lòng nhập tên'],
        trim: true,
        maxlength: [50, 'Tên không được quá 50 ký tự']
    },
    email: {
        type: String,
        required: [true, 'Vui lòng nhập email'],
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Vui lòng nhập email hợp lệ'
        ]
    },
    phone: {
        type: String,
        match: [/^[0-9+\-\s()]+$/, 'Số điện thoại không hợp lệ']
    },
    subject: {
        type: String,
        required: [true, 'Vui lòng nhập chủ đề'],
        trim: true,
        maxlength: [100, 'Chủ đề không được quá 100 ký tự']
    },
    message: {
        type: String,
        required: [true, 'Vui lòng nhập nội dung tin nhắn'],
        trim: true,
        maxlength: [1000, 'Nội dung không được quá 1000 ký tự']
    },
    status: {
        type: String,
        enum: ['pending', 'read', 'replied', 'archived'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    ipAddress: {
        type: String
    },
    userAgent: {
        type: String
    },
    tags: [{
        type: String,
        trim: true
    }],
    notes: {
        type: String,
        maxlength: [500, 'Ghi chú không được quá 500 ký tự']
    }
}, {
    timestamps: true
});

// Index for better query performance
ContactSchema.index({ email: 1, createdAt: -1 });
ContactSchema.index({ status: 1, createdAt: -1 });

// Virtual for contact summary
ContactSchema.virtual('summary').get(function() {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        subject: this.subject,
        status: this.status,
        priority: this.priority,
        createdAt: this.createdAt
    };
});

// Method to mark as read
ContactSchema.methods.markAsRead = function() {
    this.status = 'read';
    return this.save();
};

// Method to mark as replied
ContactSchema.methods.markAsReplied = function() {
    this.status = 'replied';
    return this.save();
};

// Method to archive
ContactSchema.methods.archive = function() {
    this.status = 'archived';
    return this.save();
};

module.exports = mongoose.model('Contact', ContactSchema); 