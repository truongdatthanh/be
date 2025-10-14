let mongoose = require("mongoose")
let deviceSchema = new mongoose.Schema({
    deviceId: {
        type: String,
    },
    fcm_token: {
        type: String,
        required: false,
    },
    lastLoginAt: {
        type: Date
    },
    isActive: {
        type: Boolean,
    },
    user_id: {
        type: mongoose.Types.ObjectId,
        ref: 'users'
    },
}, { timestamps: true })

module.exports = mongoose.model("device", deviceSchema)