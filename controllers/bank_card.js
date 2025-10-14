let bankCardSchema = require("../schemas/bank_card");
let userSchema = require("../schemas/user");
let userController = require("../controllers/users");
const createError = require("http-errors");

module.exports = {

    GetAllCards: async function (user_id) {
        try {
            const list_bank = await bankCardSchema.find({ user_id: user_id });
            return list_bank;
        } catch (e) {
            throw e;
        }
    },

    GetAllCardByUserID: async function (user_id) {
        try {
            const list_bank = await bankCardSchema.find({ user_id: user_id, isDelete: false });
            return list_bank;
        } catch (e) {
            throw e;
        }
    },

    GetDetailsCard: async function (id) {
        try {
            const bank_card = await bankCardSchema.findById(id);
            if (!bank_card) throw new Error("Không tìm thấy thẻ**", bank_card);

            return bank_card;
        } catch (e) {
            throw e
        }
    },

    AddCard: async function (data, io) {
        try {
            const { card_number, owner_name, balance = 0, transactions = [], bank_bin, bank_logo, short_name, bank_name } = data.body;

            const existing = await bankCardSchema.findOne({ card_number });
            if (existing) {
                if (!existing.isDelete) {
                    throw createError(400, 'Tài khoản ngân hàng này đã được liên kết');
                } else {
                    existing.isDelete = false;
                    const restoredCard = await existing.save();
                    return restoredCard;
                }
            }


            const user = await userController.GetUserByEmail(data.email);
            if (!user) {
                throw createError(404, 'Email không tồn tại hoặc đã bị vô hiệu hóa');
            }

            const newCard = new bankCardSchema({
                card_number,
                owner_name,
                balance,
                user_id: user._id,
                transactions,
                bank_bin,
                bank_logo,
                short_name,
                bank_name,
            });

            await userSchema.findByIdAndUpdate(user._id, {
                $push: { bankCards: newCard._id }
            }, { new: true });

            const savedCard = await newCard.save();
            return savedCard;
        } catch (err) {
            throw err;
        }
    },

    DeleteCard: async function (card_number, user_id) {
        try {
            const find_card = await bankCardSchema.findOne({ card_number: card_number, user_id: user_id });
            if (!find_card || find_card == null) {
                throw createError(404, "Không tồn tại thẻ ngân hàng với số tài khoản:" + card_number)
            }

            return await bankCardSchema.findByIdAndUpdate(
                find_card._id,
                { isDelete: true },
                { new: true }
            );
        } catch (err) {
            throw err;
        }
    },

    FindCardByCardNumber: async function ({ user_id, card_number }) {
        try {
            const card = await bankCardSchema.findOne({ card_number, user_id });

            if (!card) {
                throw createError(404, `Không tìm thấy số tài khoản ${card_number}`);
            }
            return card;
        } catch (err) {
            throw err;
        }
    }
}
