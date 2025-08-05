const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Send contact form email
const sendContactEmail = async (contact) => {
    try {
        // Only send if email is configured
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log('📧 Email not configured, skipping contact email');
            return;
        }

        const transporter = createTransporter();

        const mailOptions = {
            from: `"Teaching Project" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, // Send to admin
            subject: `Tin nhắn mới từ ${contact.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2d6cdf;">Tin nhắn mới từ website</h2>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Tên:</strong> ${contact.name}</p>
                        <p><strong>Email:</strong> ${contact.email}</p>
                        ${contact.phone ? `<p><strong>Số điện thoại:</strong> ${contact.phone}</p>` : ''}
                        <p><strong>Chủ đề:</strong> ${contact.subject}</p>
                        <p><strong>Nội dung:</strong></p>
                        <div style="background: white; padding: 15px; border-radius: 5px; margin-top: 10px;">
                            ${contact.message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div style="font-size: 12px; color: #666; margin-top: 20px;">
                        <p>Thời gian: ${new Date(contact.createdAt).toLocaleString('vi-VN')}</p>
                        <p>IP: ${contact.ipAddress}</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Contact email sent successfully');

    } catch (error) {
        console.error('❌ Contact email error:', error);
        throw error;
    }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
    try {
        // Only send if email is configured
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log('📧 Email not configured, skipping welcome email');
            return;
        }

        const transporter = createTransporter();

        const mailOptions = {
            from: `"Teaching Project" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Chào mừng bạn đến với Teaching Project!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2d6cdf;">Chào mừng ${user.name}!</h2>
                    <p>Cảm ơn bạn đã đăng ký tài khoản tại Teaching Project.</p>
                    <p>Chúng tôi rất vui mừng được chào đón bạn đến với cộng đồng giáo dục của chúng tôi.</p>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #2d6cdf;">Thông tin tài khoản:</h3>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Vai trò:</strong> ${user.role === 'teacher' ? 'Giáo viên' : user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</p>
                    </div>
                    
                    <p>Bạn có thể bắt đầu khám phá các tính năng của chúng tôi:</p>
                    <ul>
                        <li>📚 Xem các khóa học</li>
                        <li>📝 Đọc blog giáo dục</li>
                        <li>👥 Tham gia cộng đồng</li>
                        <li>💬 Liên hệ với chúng tôi</li>
                    </ul>
                    
                    <p>Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi.</p>
                    
                    <p>Trân trọng,<br>Đội ngũ Teaching Project</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Welcome email sent successfully');

    } catch (error) {
        console.error('❌ Welcome email error:', error);
        throw error;
    }
};

// Send password reset email
const sendPasswordResetEmail = async (user, resetToken) => {
    try {
        // Only send if email is configured
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log('📧 Email not configured, skipping password reset email');
            return;
        }

        const transporter = createTransporter();
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5500'}/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: `"Teaching Project" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Đặt lại mật khẩu - Teaching Project',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2d6cdf;">Đặt lại mật khẩu</h2>
                    <p>Xin chào ${user.name},</p>
                    <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="background: #2d6cdf; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                            Đặt lại mật khẩu
                        </a>
                    </div>
                    
                    <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                    
                    <p>Link này sẽ hết hạn sau 1 giờ.</p>
                    
                    <p>Trân trọng,<br>Đội ngũ Teaching Project</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Password reset email sent successfully');

    } catch (error) {
        console.error('❌ Password reset email error:', error);
        throw error;
    }
};

module.exports = {
    sendContactEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail
}; 