let userSchema = require('../schemas/user')
let roleSchema = require('../schemas/role')
let bcrypt = require('bcrypt')
const createError = require("http-errors");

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

  GetUserByToken: async function (token) {
    return await userSchema.findOne({
      resetPasswordToken: token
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
  }
}