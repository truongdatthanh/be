let transactionSchema = require("../schemas/transaction");
let bankCardSchema = require("../schemas/bank_card");
let notificationController = require("../controllers/notification");
const createError = require("http-errors");

module.exports = {
    GetAllTransactons: async function () {
        return await transactionSchema.find({});
    },

    CreateTransaction: async function (body, io) {
        try {
            const { card_number, method, amount, description, external_owner_name, external_card_number, external_bank_name, external_bank_logo } = body;

            const bank_card = await bankCardSchema.findOne({ card_number: card_number }).populate("user_id _id");

            if (!bank_card) throw createError(404, "Không tìm thấy thẻ ngân hàng này");

            let newBalance = bank_card.balance;
            if (method === "income") {
                newBalance += amount;
            } else if (method === "withdraw" || method === "expense") {
                if (bank_card.balance < amount) throw createError(400, "Số dư không hợp lệ");
                newBalance -= amount;
            }

            let newTransaction = new transactionSchema({
                amount: amount,
                method: method,
                description: description,
                date: new Date(),
                bank_card_id: bank_card._id,
                external_owner_name: external_owner_name,
                external_card_number: external_card_number,
                external_bank_name: external_bank_name,
                external_bank_logo: external_bank_logo
            });

            await bankCardSchema.findByIdAndUpdate(bank_card._id, {
                $push: { transactions: newTransaction._id },
                $set: { balance: newBalance }
            }, { new: true });

            const saveTransaction = await newTransaction.save();

            if (io) {
                io.emit("transaction:new", saveTransaction);
            }

            await notificationController.CreateNotification({
                userId: bank_card.user_id._id,
                title: "Giao dịch thành công",
                content: `Bạn vừa nhận được ${amount} từ ${external_owner_name}`,
                type: method,
                transactionId: saveTransaction._id,
                io,
            })

            return saveTransaction;
        } catch (e) {
            throw e;
        }
    },

    GetTransationById: async function (id) {
        const transaction = await transactionSchema.findById(id).populate("bank_card_id");
        if (!transaction) throw createError(404, "Khong tim thay giao dich nay")
        return transaction;
    },

    GetRecentTransaction: async function ({ from, to, page = 1, limit = 20, bank_card_id }) {
        try {
            // Giới hạn max limit để tránh query quá nặng
            const safeLimit = Math.min(limit, 50);

            // Build query
            const query = {};

            query.bank_card_id = bank_card_id;

            // Lọc theo ngày (from → to)
            if (from || to) {
                query.date = {};
                if (from) query.date.$gte = new Date(from);
                if (to) query.date.$lte = new Date(to);
            }

            // Lấy danh sách giao dịch với phân trang
            const transactions = await transactionSchema
                .find(query)
                .sort({ date: -1 })  // mới nhất trước
                .skip((page - 1) * safeLimit)
                .limit(safeLimit)
                .populate("bank_card_id", "card_number balance");

            // Đếm tổng số giao dịch thỏa query
            const total = await transactionSchema.countDocuments(query);

            return {
                data: transactions,
                pagination: {
                    total,
                    page,
                    limit: safeLimit,
                    totalPages: Math.ceil(total / safeLimit),
                    hasNextPage: page < Math.ceil(total / safeLimit)
                }
            };
        } catch (e) {
            console.error("🔥 Error in GetRecentTransaction:", e.message);
            throw e;
        }
    },

    GetAllTransactionByCardId: async function ({ bank_card_id, page = 1, limit = 20 }) {
        try {
            // Giới hạn limit an toàn
            const safeLimit = Math.min(limit, 50);

            // Kiểm tra thẻ
            const bank_card = await bankCardSchema.findById(bank_card_id);
            if (!bank_card) throw createError(404, "Không tìm thấy thẻ ngân hàng này");

            // Build query (theo card_id)
            const query = { bank_card_id: bank_card._id };

            // Lấy danh sách giao dịch có phân trang
            const transactions = await transactionSchema
                .find(query)
                .sort({ date: -1 }) // mới nhất trước
                .skip((page - 1) * safeLimit)
                .limit(safeLimit);

            // Đếm tổng số giao dịch
            const total = await transactionSchema.countDocuments(query);

            return {
                data: transactions,
                pagination: {
                    total,
                    page,
                    limit: safeLimit,
                    totalPages: Math.ceil(total / safeLimit),
                    hasNextPage: page < Math.ceil(total / safeLimit)
                }
            };
        } catch (e) {
            console.error("🔥 Error in GetAllTransactionByCardId:", e.message);
            throw e;
        }
    },


}