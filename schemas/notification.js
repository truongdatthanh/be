let mongoose = require("mongoose")

let notificationSchema = new mongoose.Schema({
    title: {
        type: String
    },
    type: {
        type: String
    },
    content: {
        type: String
    },
    transactionId: {
        type: mongoose.Types.ObjectId,
        ref: "transaction",
        default: null
    },
    status: {
        type: String,
        enum: ["unread", "read"],
        default: "unread"
    },
    user_id: {
        type: mongoose.Types.ObjectId
    },
    date: {
        type: Date
    }
}, { timestamps: true })

module.exports = mongoose.model("notification", notificationSchema)