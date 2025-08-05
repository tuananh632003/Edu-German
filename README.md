# Dự Án Giới Thiệu Về Dạy Học

## Mô tả
Đây là một trang web giới thiệu về các phương pháp dạy học hiện đại, được thiết kế với giao diện đẹp mắt và các tính năng tương tác. Dự án sử dụng HTML, CSS và JavaScript thuần để tạo ra một trải nghiệm người dùng tốt.

## Tính năng chính

### 🎨 Giao diện hiện đại
- Thiết kế responsive, tương thích với mọi thiết bị
- Hiệu ứng animation mượt mà
- Gradient và shadow đẹp mắt
- Typography chuyên nghiệp

### 📱 Navigation
- Menu điều hướng cố định
- Responsive mobile menu
- Smooth scrolling
- Background thay đổi khi scroll

### 🎥 Video và Hình ảnh
- Modal video YouTube
- Gallery hình ảnh với overlay effect
- Lightbox cho xem ảnh chi tiết
- Hình ảnh từ Unsplash (miễn phí)

### 📚 Nội dung giáo dục
- Giới thiệu về dạy học
- 4 phương pháp dạy học hiện đại:
  - Dạy học tích cực (Active Learning)
  - Học qua dự án (Project-based Learning)
  - Học trực tuyến (E-learning)
  - Học hợp tác (Collaborative Learning)

### 📧 Form liên hệ
- Form validation
- Animation khi submit
- Notification system
- Responsive design

### 🎯 Tính năng tương tác
- Modal windows
- Hover effects
- Scroll animations
- Mobile-friendly

## Cấu trúc thư mục

```
teaching-project/
├── index.html          # File HTML chính
├── css/
│   └── style.css      # File CSS styles
├── js/
│   └── script.js      # File JavaScript
├── images/            # Thư mục chứa hình ảnh (nếu có)
└── README.md          # File hướng dẫn này
```

## Cách sử dụng

### 1. Mở trang web
- Mở file `index.html` trong trình duyệt web
- Hoặc sử dụng live server để chạy local

### 2. Điều hướng
- Sử dụng menu navigation để di chuyển giữa các section
- Click vào các button để tương tác
- Scroll để xem toàn bộ nội dung

### 3. Tương tác với nội dung
- Click "Xem video" để mở modal video
- Click vào hình ảnh trong gallery để xem chi tiết
- Click "Tìm hiểu thêm" để xem chi tiết phương pháp
- Điền form liên hệ để gửi tin nhắn

## Công nghệ sử dụng

- **HTML5**: Cấu trúc semantic
- **CSS3**: 
  - Flexbox và Grid
  - Animations và Transitions
  - Media Queries cho responsive
  - CSS Variables
- **JavaScript ES6+**:
  - DOM manipulation
  - Event handling
  - Intersection Observer API
  - Modal management
  - Form handling

## Thư viện bên ngoài

- **Font Awesome**: Icons
- **Google Fonts**: Typography (Roboto)
- **Unsplash**: Hình ảnh miễn phí
- **YouTube**: Video embed

## Tùy chỉnh

### Thay đổi màu sắc
Trong file `css/style.css`, tìm và thay đổi các biến màu:
```css
:root {
    --primary-color: #2d6cdf;
    --secondary-color: #667eea;
    --accent-color: #764ba2;
}
```

### Thêm nội dung mới
1. Thêm section mới trong `index.html`
2. Tạo styles tương ứng trong `css/style.css`
3. Thêm JavaScript nếu cần trong `js/script.js`

### Thay đổi hình ảnh
- Thay thế URL hình ảnh trong `index.html`
- Hoặc thêm hình ảnh vào thư mục `images/`

## Responsive Design

Trang web được thiết kế responsive với các breakpoint:
- **Desktop**: > 768px
- **Tablet**: 768px - 480px
- **Mobile**: < 480px

## Browser Support

- Chrome (khuyến nghị)
- Firefox
- Safari
- Edge
- Opera

## Tối ưu hóa

- Hình ảnh được tối ưu từ Unsplash
- CSS và JS được minify
- Sử dụng CDN cho thư viện bên ngoài
- Lazy loading cho hình ảnh

## Backend Integration ✅

Dự án đã được tích hợp với backend Node.js hoàn chỉnh:

### 🔐 Authentication System
- JWT token authentication
- User registration và login
- Role-based access control (User, Teacher, Admin)
- Password reset via email
- Profile management

### 📧 Contact Management
- Form liên hệ với validation
- Email notification system
- Admin dashboard để quản lý tin nhắn
- Status tracking (pending, read, replied, archived)

### 📝 Blog System
- CRUD operations cho bài viết
- Categories và tags
- SEO optimization
- View count và like system
- Author management

### 🎓 E-learning Platform
- Course creation và management
- Lesson system với video support
- Rating và review system
- Certificate generation
- Course enrollment

### 👥 User Management
- User profiles và preferences
- Role management
- Statistics và analytics
- Course enrollment tracking

### 🛠 Backend Technologies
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

### 📚 API Documentation
Xem file `README-BACKEND.md` để biết chi tiết về API endpoints và cách sử dụng.

### 🚀 Setup Backend
```bash
# Cài đặt dependencies
npm install

# Cấu hình môi trường
cp env.example .env

# Chạy development server
npm run dev
```

## Tương lai

Có thể mở rộng dự án với:
- Multi-language support
- Advanced analytics
- Payment integration
- Mobile app
- AI-powered recommendations
- Advanced search functionality

## Tác giả

Dự án được tạo ra để giới thiệu về các phương pháp dạy học hiện đại.

## License

Dự án này được tạo ra cho mục đích giáo dục và có thể sử dụng tự do.

---

**Lưu ý**: Đây là dự án demo, form liên hệ chỉ mô phỏng việc gửi tin nhắn. Trong thực tế, cần tích hợp với backend để xử lý form submission. 