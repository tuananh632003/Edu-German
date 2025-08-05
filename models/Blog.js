const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Vui lòng nhập tiêu đề bài viết'],
        trim: true,
        maxlength: [200, 'Tiêu đề không được quá 200 ký tự']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    content: {
        type: String,
        required: [true, 'Vui lòng nhập nội dung bài viết'],
        minlength: [50, 'Nội dung phải có ít nhất 50 ký tự']
    },
    excerpt: {
        type: String,
        maxlength: [300, 'Tóm tắt không được quá 300 ký tự']
    },
    featuredImage: {
        type: String,
        default: 'default-blog.jpg'
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: [true, 'Vui lòng chọn danh mục'],
        enum: [
            'phuong-phap-day-hoc',
            'cong-nghe-giao-duc',
            'kinh-nghiem-giang-day',
            'tai-lieu-hoc-tap',
            'tin-tuc-giao-duc',
            'khac'
        ]
    },
    tags: [{
        type: String,
        trim: true
    }],
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    viewCount: {
        type: Number,
        default: 0
    },
    likeCount: {
        type: Number,
        default: 0
    },
    commentCount: {
        type: Number,
        default: 0
    },
    seo: {
        metaTitle: {
            type: String,
            maxlength: [60, 'Meta title không được quá 60 ký tự']
        },
        metaDescription: {
            type: String,
            maxlength: [160, 'Meta description không được quá 160 ký tự']
        },
        keywords: [{
            type: String,
            trim: true
        }]
    },
    publishedAt: {
        type: Date
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Index for better query performance
BlogSchema.index({ slug: 1 });
BlogSchema.index({ status: 1, publishedAt: -1 });
BlogSchema.index({ category: 1, status: 1 });
BlogSchema.index({ author: 1, status: 1 });

// Virtual for reading time
BlogSchema.virtual('readingTime').get(function() {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(' ').length;
    return Math.ceil(wordCount / wordsPerMinute);
});

// Virtual for blog summary
BlogSchema.virtual('summary').get(function() {
    return {
        id: this._id,
        title: this.title,
        slug: this.slug,
        excerpt: this.excerpt,
        featuredImage: this.featuredImage,
        author: this.author,
        category: this.category,
        status: this.status,
        viewCount: this.viewCount,
        likeCount: this.likeCount,
        commentCount: this.commentCount,
        publishedAt: this.publishedAt,
        createdAt: this.createdAt
    };
});

// Pre-save middleware to generate slug
BlogSchema.pre('save', function(next) {
    if (!this.isModified('title')) {
        return next();
    }

    // Generate slug from title
    this.slug = this.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

    // Generate excerpt if not provided
    if (!this.excerpt) {
        this.excerpt = this.content
            .replace(/<[^>]*>/g, '')
            .substring(0, 150)
            .trim() + '...';
    }

    // Set publishedAt when status changes to published
    if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
        this.publishedAt = new Date();
    }

    next();
});

// Method to increment view count
BlogSchema.methods.incrementViewCount = function() {
    this.viewCount += 1;
    return this.save();
};

// Method to increment like count
BlogSchema.methods.incrementLikeCount = function() {
    this.likeCount += 1;
    return this.save();
};

// Method to decrement like count
BlogSchema.methods.decrementLikeCount = function() {
    if (this.likeCount > 0) {
        this.likeCount -= 1;
    }
    return this.save();
};

// Method to publish
BlogSchema.methods.publish = function() {
    this.status = 'published';
    this.publishedAt = new Date();
    return this.save();
};

// Method to archive
BlogSchema.methods.archive = function() {
    this.status = 'archived';
    return this.save();
};

module.exports = mongoose.model('Blog', BlogSchema); 