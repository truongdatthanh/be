let userSchema = require('../schemas/user')
let roleSchema = require('../schemas/role')
let bcrypt = require('bcrypt')
const createError = require("http-errors");
const redis = require('../config/redis');
const generateOTP = require('../utils/generate_otp');
const mailer = require('../utils/mailer');
let crypto = require('crypto');


module.exports = {
  GetAllUser: async function () {
    return await userSchema.find({}).populate('role').populate("bankCards")
  },

  GetUserByID: async function (id) {
    return await userSchema.findById(id).populate('role', "name")
  },

  GetUserByEmail: async function (email) {
    return await userSchema.findOne({
      email: email
    }).populate('role')
  },

  CreateAnUser: async function (fullname, password, email, role) {
    try {
      let roleObj = await roleSchema.findOne({ name: role });
      let user = await userSchema.findOne({ email });
      if (user) throw createError(400, "Email này đã được sử dụng");
      if (!roleObj) throw createError(404, "Không tìm thấy tên quyền này");
      let newUser = new userSchema({
        fullname: fullname,
        password: password,
        email: email,
        role: roleObj._id
      })
      return await newUser.save();
    } catch (e) {
      throw (e)
    }
  },

  UpdateAnUser: async function (id, body) {
    let getUser = await userSchema.findById(id);
    for (const key of Object.keys(body)) {
      getUser[key] = body[key]
    }
    return await getUser.save();
  },

  DeleteAnUser: async function (id) {
    return await userSchema.findByIdAndUpdate(id, { status: false }
      , {
        new: true
      });
  },

  CheckLogin: async function (email, password) {
    try {
      let user = await userSchema.findOne({ email });
      if (!user) throw createError(404, "Email hoặc mật khẩu không chính xác");
      const isMatch = bcrypt.compareSync(password, user.password);
      if (!isMatch) throw createError(404, "Email hoặc mật khẩu không chính xác");
      if (user.status) throw createError(403, "Tài khoản đã bị khóa");



      return user;
    } catch (e) {
      throw e;
    }
  },

  Change_Password: async function (user, oldpassword, newpassword) {
    if (bcrypt.compareSync(oldpassword, user.password)) {
      user.password = newpassword;
      await user.save();
    }
    else {
      throw new Error("oldpassword khong dung")
    }
  },

  SendOtp: async function (email, type) {
    try {
      const ALLOWED_TYPES = ["register", "forgot_password"];
      if (!ALLOWED_TYPES.includes(type)) {
        console.log("Không có case này:", type);
        throw createError(400, "Có lỗi xảy ra trong quá trình gửi OTP");
      }

      let otp = generateOTP(6);
      console.log("OTP:", otp);
      const redis_key = `otp:${type}:${email}`;
      const lastResendKey = `otp:last:${type}:${email}`;
      switch (type) {
        case "register": {
          // ✅ Kiểm tra email đã tồn tại chưa
          const existingUser = await userSchema.findOne({ email });
          if (existingUser)
            throw createError(409, "Email này đã được đăng ký");

          // ✅ Chống spam gửi lại liên tục
          // const lastResendKey = `otp:last:${email}`;
          const lastResend = await redis.get(lastResendKey);
          if (lastResend)
            throw createError(429, "Vui lòng chờ trước khi gửi lại OTP");

          // ✅ Lưu OTP vào Redis với TTL 5 phút
          await redis.set(redis_key, otp, "EX", 300);
          mailer.sendMailVerifyOTP(email, otp);
          return otp;
        }

        case "forgot_password": {
          // ✅ Kiểm tra user tồn tại
          const userExist = await userSchema.findOne({ email });
          if (!userExist)
            throw createError(404, "Email này chưa được đăng ký");

          const lastResend = await redis.get(lastResendKey);
          if (lastResend)
            throw createError(429, "Vui lòng chờ trước khi gửi lại OTP");

          // ✅ Lưu OTP riêng biệt cho forgot password
          await redis.set(redis_key, otp, "EX", 300);
          mailer.sendMailForgotPassword(email, otp);
          return otp;
        }

        default:
          // Tránh lỗi silent nếu có case chưa handle
          throw createError(400, "Loại OTP không hợp lệ");
      }
    } catch (error) {
      // console.error("Lỗi trong SendOtp:", error);
      throw error; // ném ra để middleware xử lý
    }
  },


  VerifyOtp: async function (email, otp, type) {
    try {
      const ALLOWED_TYPES = ["register", "forgot_password"];
      if (!ALLOWED_TYPES.includes(type)) {
        console.log("Không có case này:", type);
        throw createError(400, "Có lỗi xảy ra trong quá trình gửi OTP");
      }
      const key = `otp:${type}:${email}`;
      switch (type) {
        case "register": {
          const redisOtp = await redis.get(key);
          if (!redisOtp || redisOtp !== otp) {
            throw createError(400, "OTP không hợp lệ hoặc đã hết hạn");
          }
          await redis.del(key);
          break;
        }

        case "forgot_password": {
          const redisOtp = await redis.get(key);
          if (!redisOtp || redisOtp !== otp) {
            throw createError(400, "OTP không hợp lệ hoặc đã hết hạn");
          }
          await redis.del(key);
          let resetPasswordToken = crypto.randomBytes(32).toString('hex');
          await redis.set(`otp:resetpasswordtoken:${email}`, resetPasswordToken, "EX", 600)
          return resetPasswordToken;
        }

        default:
          throw createError(400, "Loại OTP không hợp lệ");
      }
    } catch (err) {
      throw err;
    }
  },

  ResendOTP: async function (email, type) {
    try {
      const ALLOWED_TYPES = ["register", "forgot_password"];
      if (!ALLOWED_TYPES.includes(type)) {
        console.log("Không có case này:", type);
        throw createError(400, "Có lỗi xảy ra trong quá trình gửi OTP");
      }

      const lastResendKey = `otp:last:${type}:${email}`
      const lastResend = await redis.get(lastResendKey);
      if (lastResend) throw createError(429, "Vui lòng đợi 60 giây trước khi gửi lại OTP");

      const otp = generateOTP(6);
      await redis.set(lastResendKey, "1", "EX", 60);
      await redis.set(`otp:${type}:${email}`, otp, "EX", 300);
      const ttl = await redis.ttl(lastResendKey);
      mailer.sendMailVerifyOTP(email, otp);
      return ttl;
    } catch (err) {
      throw err;
    }
  },



  ChangeForgotPassword: async function (token, password, email) {
    const resetPasswordToken = await redis.get(`otp:resetpasswordtoken:${email}`);
    if (resetPasswordToken !== token)
      throw createError(401, "Mã OTP không chính xác");
    if (!resetPasswordToken)
      throw createError(400, "Đã có lỗi xảy ra trong quá trình gửi. Vui lòng thử lại");

    let userExist = await userSchema.findOne({ email: email });
    userExist.password = password;
    await userExist.save();
    await redis.del(`otp:resetpasswordtoken:${email}`);
    return userExist;
  }
}