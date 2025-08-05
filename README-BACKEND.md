# Teaching Project Backend

Backend API cho dự án Teaching Project - Hệ thống giáo dục trực tuyến.

## 🚀 Tính năng

### 🔐 Authentication & Authorization
- Đăng ký/Đăng nhập người dùng
- JWT token authentication
- Role-based access control (User, Teacher, Admin)
- Password reset via email
- Profile management

### 📧 Contact Management
- Form liên hệ với validation
- Email notification
- Admin dashboard để quản lý tin nhắn
- Status tracking (pending, read, replied, archived)

### 📝 Blog System
- CRUD operations cho bài viết
- Categories và tags
- SEO optimization
- View count và like system
- Author management

### 🎓 Course Management
- E-learning platform
- Course creation và management
- Lesson system với video support
- Rating và review system
- Certificate generation

### 👥 User Management
- User profiles và preferences
- Role management
- Statistics và analytics
- Course enrollment tracking

## 🛠 Công nghệ sử dụng

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Express Validator** - Input validation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection

## 📁 Cấu trúc thư mục

```
backend/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── errorHandler.js      # Error handling
├── models/
│   ├── User.js              # User model
│   ├── Contact.js           # Contact model
│   ├── Blog.js              # Blog model
│   └── Course.js            # Course model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── contact.js           # Contact routes
│   ├── blog.js              # Blog routes
│   ├── courses.js           # Course routes
│   └── users.js             # User management routes
├── utils/
│   └── email.js             # Email utilities
├── uploads/                 # File uploads
├── server.js                # Main server file
├── package.json             # Dependencies
└── env.example              # Environment variables template
```

## 🚀 Cài đặt

### 1. Clone repository
```bash
git clone <repository-url>
cd teaching-project
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
```bash
cp env.example .env
```

Chỉnh sửa file `.env` với thông tin của bạn:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/teaching_project

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# CORS Configuration
CORS_ORIGIN=http://localhost:5500
```

### 4. Cài đặt MongoDB
- Cài đặt MongoDB trên máy local
- Hoặc sử dụng MongoDB Atlas (cloud)

### 5. Chạy server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Đăng ký tài khoản mới
```json
{
  "name": "Nguyễn Văn A",
  "email": "user@example.com",
  "password": "password123",
  "role": "user"
}
```

#### POST /api/auth/login
Đăng nhập
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Lấy thông tin user hiện tại (cần token)

#### PUT /api/auth/profile
Cập nhật profile (cần token)

### Contact Endpoints

#### POST /api/contact
Gửi form liên hệ
```json
{
  "name": "Nguyễn Văn A",
  "email": "user@example.com",
  "phone": "0123456789",
  "subject": "Câu hỏi về khóa học",
  "message": "Tôi muốn tìm hiểu thêm về khóa học..."
}
```

#### GET /api/contact
Lấy danh sách tin nhắn (Admin only)

### Blog Endpoints

#### GET /api/blog
Lấy danh sách bài viết đã publish

#### GET /api/blog/:slug
Lấy chi tiết bài viết theo slug

#### POST /api/blog
Tạo bài viết mới (Teacher/Admin only)

### Course Endpoints

#### GET /api/courses
Lấy danh sách khóa học đã publish

#### GET /api/courses/:slug
Lấy chi tiết khóa học theo slug

#### POST /api/courses
Tạo khóa học mới (Teacher/Admin only)

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcryptjs for password security
- **Input Validation** - Express validator for all inputs
- **Rate Limiting** - Protect against brute force attacks
- **CORS Protection** - Configured for specific origins
- **Helmet** - Security headers
- **Error Handling** - Centralized error management

## 📧 Email Features

- **Contact Notifications** - Email khi có tin nhắn mới
- **Welcome Emails** - Email chào mừng khi đăng ký
- **Password Reset** - Email đặt lại mật khẩu
- **HTML Templates** - Email templates đẹp mắt

## 🗄️ Database Models

### User Model
- Thông tin cá nhân
- Role management
- Preferences
- Last login tracking

### Contact Model
- Form submission data
- Status tracking
- IP address logging
- Admin notes

### Blog Model
- Content management
- SEO optimization
- View/like tracking
- Author relationship

### Course Model
- Course information
- Lesson management
- Rating system
- Instructor relationship

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Environment Variables
Đảm bảo cấu hình đúng các biến môi trường:
- `MONGODB_URI` - Database connection
- `JWT_SECRET` - JWT signing key
- `EMAIL_*` - Email configuration
- `CORS_ORIGIN` - Allowed origins

## 📊 Monitoring

- **Health Check** - `/api/health`
- **Error Logging** - Console và file logging
- **Performance** - Response time monitoring
- **Security** - Rate limiting và validation

## 🔧 Development

### Scripts
```bash
npm run dev      # Development với nodemon
npm start        # Production
npm test         # Run tests
```

### Database Seeding
```bash
# Tạo admin user
npm run seed:admin
```

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.

## 📞 Support

Nếu có vấn đề, vui lòng tạo issue trên GitHub hoặc liên hệ qua email.

---

**Lưu ý**: Đây là backend cho dự án Teaching Project. Đảm bảo frontend được cấu hình đúng để kết nối với API endpoints này. 