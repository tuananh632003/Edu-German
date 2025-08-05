// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}));

// Smooth scrolling for navigation links
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Video Modal Functions
function openVideoModal() {
    const modal = document.getElementById('videoModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Image Modal Functions
function openImageModal(element) {
    const modal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    const img = element.querySelector('img');
    
    modalImage.src = img.src;
    modalImage.alt = img.alt;
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeImageModal() {
    const modal = document.getElementById('imageModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Method Details Modal
const methodDetails = {
    active: {
        title: 'Dạy học tích cực (Active Learning)',
        content: `
            <h3>Dạy học tích cực là gì?</h3>
            <p>Dạy học tích cực là phương pháp giáo dục trong đó học sinh chủ động tham gia vào quá trình học tập thay vì chỉ nghe giảng thụ động.</p>
            
            <h4>Đặc điểm chính:</h4>
            <ul>
                <li>Học sinh là trung tâm của quá trình học tập</li>
                <li>Giáo viên đóng vai trò là người hướng dẫn</li>
                <li>Khuyến khích tư duy phản biện và sáng tạo</li>
                <li>Sử dụng các hoạt động tương tác</li>
            </ul>
            
            <h4>Lợi ích:</h4>
            <ul>
                <li>Tăng khả năng ghi nhớ và hiểu sâu</li>
                <li>Phát triển kỹ năng tư duy độc lập</li>
                <li>Tăng sự tự tin và động lực học tập</li>
                <li>Chuẩn bị tốt hơn cho cuộc sống thực tế</li>
            </ul>
        `
    },
    project: {
        title: 'Học qua dự án (Project-based Learning)',
        content: `
            <h3>Học qua dự án là gì?</h3>
            <p>Học qua dự án là phương pháp học tập trong đó học sinh học thông qua việc thực hiện các dự án thực tế, giải quyết vấn đề cụ thể.</p>
            
            <h4>Đặc điểm chính:</h4>
            <ul>
                <li>Dự án có tính thực tế và có ý nghĩa</li>
                <li>Học sinh làm việc theo nhóm</li>
                <li>Tích hợp nhiều môn học</li>
                <li>Có sản phẩm cụ thể</li>
            </ul>
            
            <h4>Lợi ích:</h4>
            <ul>
                <li>Phát triển kỹ năng giải quyết vấn đề</li>
                <li>Tăng khả năng làm việc nhóm</li>
                <li>Áp dụng kiến thức vào thực tế</li>
                <li>Phát triển tư duy sáng tạo</li>
            </ul>
        `
    },
    online: {
        title: 'Học trực tuyến (E-learning)',
        content: `
            <h3>Học trực tuyến là gì?</h3>
            <p>Học trực tuyến là phương pháp sử dụng công nghệ để tạo môi trường học tập linh hoạt và tiện lợi.</p>
            
            <h4>Đặc điểm chính:</h4>
            <ul>
                <li>Học mọi lúc, mọi nơi</li>
                <li>Sử dụng công nghệ hiện đại</li>
                <li>Nội dung đa dạng và tương tác</li>
                <li>Theo dõi tiến độ học tập</li>
            </ul>
            
            <h4>Lợi ích:</h4>
            <ul>
                <li>Tiết kiệm thời gian và chi phí</li>
                <li>Linh hoạt trong lịch học</li>
                <li>Tiếp cận nguồn tài liệu phong phú</li>
                <li>Phù hợp với nhiều đối tượng</li>
            </ul>
        `
    },
    collaborative: {
        title: 'Học hợp tác (Collaborative Learning)',
        content: `
            <h3>Học hợp tác là gì?</h3>
            <p>Học hợp tác là phương pháp học tập trong đó học sinh làm việc nhóm để chia sẻ kiến thức và phát triển kỹ năng xã hội.</p>
            
            <h4>Đặc điểm chính:</h4>
            <ul>
                <li>Làm việc theo nhóm nhỏ</li>
                <li>Chia sẻ trách nhiệm</li>
                <li>Hỗ trợ lẫn nhau</li>
                <li>Đánh giá đồng đẳng</li>
            </ul>
            
            <h4>Lợi ích:</h4>
            <ul>
                <li>Phát triển kỹ năng giao tiếp</li>
                <li>Tăng khả năng lãnh đạo</li>
                <li>Học hỏi từ bạn bè</li>
                <li>Xây dựng tinh thần đồng đội</li>
            </ul>
        `
    }
};

function showMethodDetails(method) {
    const modal = document.getElementById('methodModal');
    const content = document.getElementById('methodContent');
    const methodData = methodDetails[method];
    
    content.innerHTML = `
        <h2>${methodData.title}</h2>
        <div class="method-details">
            ${methodData.content}
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeMethodModal() {
    const modal = document.getElementById('methodModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Form Submission
async function submitForm(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        subject: formData.get('subject'),
        message: formData.get('message')
    };

    // Validate form
    if (!data.name || !data.email || !data.subject || !data.message) {
        showNotification('Vui lòng điền đầy đủ thông tin bắt buộc', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        showNotification('Email không hợp lệ', 'error');
        return;
    }

    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang gửi...';
    submitBtn.disabled = true;

    try {
        // Send to backend API
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            showNotification(result.message || 'Gửi tin nhắn thành công! Chúng tôi sẽ phản hồi sớm nhất có thể.', 'success');
            event.target.reset();
        } else {
            showNotification(result.message || 'Có lỗi xảy ra, vui lòng thử lại sau.', 'error');
        }
    } catch (error) {
        console.error('Form submission error:', error);
        showNotification('Có lỗi xảy ra, vui lòng thử lại sau.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button onclick="this.parentElement.remove()" class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 15px;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature, .method-card, .gallery-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1rem;
        padding: 0;
        margin-left: 10px;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .method-details h3 {
        color: #2d6cdf;
        margin-bottom: 15px;
        font-size: 1.3rem;
    }
    
    .method-details h4 {
        color: #333;
        margin: 20px 0 10px 0;
        font-size: 1.1rem;
    }
    
    .method-details p {
        margin-bottom: 15px;
        line-height: 1.6;
        color: #666;
    }
    
    .method-details ul {
        margin-left: 20px;
        margin-bottom: 15px;
    }
    
    .method-details li {
        margin-bottom: 8px;
        color: #666;
    }
`;

document.head.appendChild(notificationStyles); 