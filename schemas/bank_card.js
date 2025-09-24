let mongoose = require("mongoose")
let bankCardSchema = new mongoose.Schema({
    card_number: {
        type: String,
        required: [true, "Số tài khoản không được để trống"],
    },
    owner_name: {
        type: String
    },
    bank_bin: {
        type: String
    },
    balance: {
        type: Number,
        default: 0
    },
    bank_logo: {
        type: String
    },
    cvv: {
        type: String
    },
    short_name: {
        type: String
    },
    bank_name: {
        type: String
    },
    exp: {
        type: String
    },
    user_id: {
        type: mongoose.Types.ObjectId,
        ref: 'users'
    },
    transactions: [{
        type: mongoose.Schema.ObjectId,
        ref: "transaction",
    }],
    isDelete: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

module.exports = mongoose.model("bank_card", bankCardSchema)