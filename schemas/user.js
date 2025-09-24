let mongoose = require('mongoose')
let bcrypt = require('bcrypt')
let userSchema = new mongoose.Schema({
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    fullname: {
        type: String,
        default: ""
    },
    status: {
        type: Boolean,
        default: false
    }, role: {
        type: mongoose.Types.ObjectId,
        ref: 'role',
        required: true
    },
    bankCards: [{ type: mongoose.Types.ObjectId, ref: 'bank_card' }],
  
    fcm_token: {
        type: String 
    },
    resetPasswordToken: String,
    resetPasswordTokenExp: Date
}, {
    timestamps: true
})
userSchema.pre('save', function (next) {
    if (this.isModified('password')) {
        let salt = bcrypt.genSaltSync(10);
        let encrypted = bcrypt.hashSync(this.password, salt);
        this.password = encrypted;
    }
    next();
})

module.exports = mongoose.model('users', userSchema)
