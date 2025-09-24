// const nodemailer = require("nodemailer");
// const transporter = nodemailer.createTransport({
//   host: "sandbox.smtp.mailtrap.io",
//   port: 25,
//   secure: false,
//   auth: {
//     user: "",
//     pass: "",
//   },
// });
// module.exports = {
//   sendMailForgotPassword: async function (to, URL) {
//     return await transporter.sendMail({
//       to: to,
//       subject: "THU MOI DU LICH VIEC NHE VOLT CAO",
//       html: `<a href=${URL}>CLICK VAO DAY DE DANG KI QUA CAM</a>`
//     })
//   }
// }

const nodemailer = require("nodemailer");

// Thay thế config Mailtrap bằng Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail', // Thay vì dùng host Mailtrap
  auth: {
    user: process.env.EMAIL_USER, // Gmail của bạn
    pass: process.env.EMAIL_PASSWORD  // App password Gmail
  },
});

// Test connection (tùy chọn)
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Lỗi kết nối Gmail:', error);
  } else {
    console.log('✅ Gmail server đã sẵn sàng');
  }
});

module.exports = {
  // Giữ nguyên tên function để không phải sửa code gọi
  sendMailForgotPassword: async function (to, URL) {
    try {
      const result = await transporter.sendMail({
        from: process.env.EMAIL_USER, // Thêm from field
        to: to,
        subject: "Yêu cầu đặt lại mật khẩu", // Subject chuyên nghiệp hơn
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h2 style="color: #333; margin-bottom: 10px;">Đặt lại mật khẩu</h2>
              <div style="width: 50px; height: 3px; background: #007bff; margin: 0 auto;"></div>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin-bottom: 15px; color: #555;">Xin chào,</p>
              <p style="margin-bottom: 15px; color: #555;">
                Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
              </p>
              <p style="margin-bottom: 20px; color: #555;">
                Vui lòng click vào nút bên dưới để đặt lại mật khẩu:
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${URL}" 
                   style="display: inline-block; 
                          padding: 12px 30px; 
                          background-color: #007bff; 
                          color: white; 
                          text-decoration: none; 
                          border-radius: 6px;
                          font-weight: 500;">
                  Đặt lại mật khẩu
                </a>
              </div>
            </div>
            
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Lưu ý:</strong> Link này chỉ có hiệu lực trong <strong>10 phút</strong>.
              </p>
            </div>
            
            <div style="font-size: 14px; color: #666; border-top: 1px solid #eee; padding-top: 20px;">
              <p style="margin-bottom: 10px;">
                Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
              </p>
              <p style="margin: 0;">
                Trân trọng,<br>
                <strong>Đội ngũ hỗ trợ</strong>
              </p>
            </div>
          </div>
        `
      });

      console.log('✅ Email sent successfully:', result.messageId);
      return result;

    } catch (error) {
      console.error('❌ Lỗi gửi email:', error);
      throw error;
    }
  }
}