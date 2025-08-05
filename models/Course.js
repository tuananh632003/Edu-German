const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Vui lòng nhập tiêu đề bài học'],
        trim: true,
        maxlength: [100, 'Tiêu đề không được quá 100 ký tự']
    },
    description: {
        type: String,
        maxlength: [500, 'Mô tả không được quá 500 ký tự']
    },
    content: {
        type: String,
        required: [true, 'Vui lòng nhập nội dung bài học']
    },
    videoUrl: {
        type: String
    },
    duration: {
        type: Number, // in minutes
        default: 0
    },
    order: {
        type: Number,
        required: true
    },
    isFree: {
        type: Boolean,
        default: false
    },
    attachments: [{
        name: String,
        url: String,
        size: Number,
        type: String
    }],
    quiz: {
        questions: [{
            question: String,
            options: [String],
            correctAnswer: Number,
            explanation: String
        }],
        timeLimit: Number // in minutes
    }
}, {
    timestamps: true
});

const CourseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Vui lòng nhập tiêu đề khóa học'],
        trim: true,
        maxlength: [200, 'Tiêu đề không được quá 200 ký tự']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        required: [true, 'Vui lòng nhập mô tả khóa học'],
        maxlength: [1000, 'Mô tả không được quá 1000 ký tự']
    },
    shortDescription: {
        type: String,
        maxlength: [300, 'Mô tả ngắn không được quá 300 ký tự']
    },
    featuredImage: {
        type: String,
        default: 'default-course.jpg'
    },
    instructor: {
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
            'ky-nang-giang-day',
            'quan-ly-lop-hoc',
            'tai-lieu-giao-an',
            'khac'
        ]
    },
    level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },
    price: {
        type: Number,
        default: 0,
        min: [0, 'Giá không được âm']
    },
    originalPrice: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: [0, 'Giảm giá không được âm'],
        max: [100, 'Giảm giá không được quá 100%']
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isFree: {
        type: Boolean,
        default: false
    },
    lessons: [LessonSchema],
    totalLessons: {
        type: Number,
        default: 0
    },
    totalDuration: {
        type: Number, // in minutes
        default: 0
    },
    enrolledStudents: {
        type: Number,
        default: 0
    },
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        }
    },
    requirements: [{
        type: String,
        trim: true
    }],
    learningOutcomes: [{
        type: String,
        trim: true
    }],
    tags: [{
        type: String,
        trim: true
    }],
    certificate: {
        type: Boolean,
        default: false
    },
    certificateTemplate: {
        type: String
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
CourseSchema.index({ slug: 1 });
CourseSchema.index({ status: 1, publishedAt: -1 });
CourseSchema.index({ category: 1, status: 1 });
CourseSchema.index({ instructor: 1, status: 1 });
CourseSchema.index({ isFeatured: 1, status: 1 });

// Virtual for course summary
CourseSchema.virtual('summary').get(function() {
    return {
        id: this._id,
        title: this.title,
        slug: this.slug,
        shortDescription: this.shortDescription,
        featuredImage: this.featuredImage,
        instructor: this.instructor,
        category: this.category,
        level: this.level,
        price: this.price,
        originalPrice: this.originalPrice,
        discount: this.discount,
        status: this.status,
        isFeatured: this.isFeatured,
        isFree: this.isFree,
        totalLessons: this.totalLessons,
        totalDuration: this.totalDuration,
        enrolledStudents: this.enrolledStudents,
        rating: this.rating,
        publishedAt: this.publishedAt,
        createdAt: this.createdAt
    };
});

// Virtual for current price
CourseSchema.virtual('currentPrice').get(function() {
    if (this.isFree) return 0;
    if (this.discount > 0) {
        return this.price * (1 - this.discount / 100);
    }
    return this.price;
});

// Pre-save middleware
CourseSchema.pre('save', function(next) {
    if (!this.isModified('title')) {
        return next();
    }

    // Generate slug from title
    this.slug = this.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

    // Calculate total lessons and duration
    this.totalLessons = this.lessons.length;
    this.totalDuration = this.lessons.reduce((total, lesson) => total + lesson.duration, 0);

    // Set publishedAt when status changes to published
    if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
        this.publishedAt = new Date();
    }

    next();
});

// Method to increment enrolled students
CourseSchema.methods.incrementEnrolledStudents = function() {
    this.enrolledStudents += 1;
    return this.save();
};

// Method to add rating
CourseSchema.methods.addRating = function(newRating) {
    const totalRating = this.rating.average * this.rating.count + newRating;
    this.rating.count += 1;
    this.rating.average = totalRating / this.rating.count;
    return this.save();
};

// Method to publish
CourseSchema.methods.publish = function() {
    this.status = 'published';
    this.publishedAt = new Date();
    return this.save();
};

// Method to archive
CourseSchema.methods.archive = function() {
    this.status = 'archived';
    return this.save();
};

// Method to add lesson
CourseSchema.methods.addLesson = function(lessonData) {
    lessonData.order = this.lessons.length + 1;
    this.lessons.push(lessonData);
    this.totalLessons = this.lessons.length;
    this.totalDuration = this.lessons.reduce((total, lesson) => total + lesson.duration, 0);
    return this.save();
};

module.exports = mongoose.model('Course', CourseSchema); 