const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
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
  sendMailForgotPassword: async function (to, otp) {
    try {
      const result = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: to,
        subject: `Mã OTP dùng để đặt lại mật khẩu - ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin-bottom: 15px; color: #555;">Xin chào,</p>
              <p style="margin-bottom: 15px; color: #555;">
                Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
              </p>
            </div>

            <div style="text-align: center; margin-bottom: 30px;">
              <h2 style="color: #333; margin-bottom: 10px;">Mã OTP đặt lại mật khẩu của bạn là:</h2>
              <div style="width: 50px; height: 3px; background: #007bff; margin: 0 auto;"></div>
            </div>

               <p style="margin: 20px 0; color: #333; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 4px;">
                ${otp}
              </p>
            
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Lưu ý:</strong> Link này chỉ có hiệu lực trong <strong>5 phút</strong>.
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
  },

  sendMailVerifyOTP: async function (to, otp) {
    try {
      const result = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: to,
        subject: `Mã xác thực OTP - ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h2 style="color: #333; margin-bottom: 10px;">Mã xác thực OTP</h2>
              <div style="width: 50px; height: 3px; background: #007bff; margin: 0 auto;"></div>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin-bottom: 15px; color: #555;">
                Vui lòng không cung cấp mã OTP này cho bất kỳ cá nhân nào khác.
              </p>
              <p style="margin-bottom: 20px; color: #555;">
                Mã OTP của bạn là:
              </p>
             <p style="margin: 20px 0; color: #333; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 4px;">
                ${otp}
              </p>
            </div>
            
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Lưu ý:</strong> Mã OTP này chỉ có hiệu lực trong <strong>5 phút</strong>.
              </p>
            </div>
            
            <div style="font-size: 14px; color: #666; border-top: 1px solid #eee; padding-top: 20px;">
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