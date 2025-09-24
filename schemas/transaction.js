let mongoose = require("mongoose")
let transactionSchema = new mongoose.Schema({
    amount: {
        type: Number,
    },
    method: {
        type: String,
        enum: ["income", "expense", "withdraw"],
    },
    description: {
        type: String,
        default: ""
    },
    date: {
        type: Date
    },
    bank_card_id: {
        type: mongoose.Schema.ObjectId,
        ref: 'bank_card',
        default: null
    },
    external_owner_name: {
        type: String,
        default: null
    },
    external_card_number: {
        type: String,
        default: null
    },
    external_bank_name: {
        type: String
    },
    external_bank_logo: {
        type: String
    }
}, { timestamps: true })

module.exports = mongoose.model("transaction", transactionSchema);