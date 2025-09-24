let transactionController = require("../controllers/transaction");
var express = require('express');
const { CreateSuccessResponse } = require("../utils/responseHandler");
var router = express.Router();
const mongoose = require("mongoose");

router.post("/add", async function (req, res, next) {
    try {
        const body = req.body;
        console.log(body)
        const io = req.app.get("io");
        let newTransaction = await transactionController.CreateTransaction(body, io);
        CreateSuccessResponse(res, 200, newTransaction);
    } catch (e) {
        next(e);
    }
});

router.get("/all", async function (req, res, next) {
    try {
        const { page, limit, bank_card_id } = req.query;

        let bankCardObjectId = null;
        if (bank_card_id) {
            if (mongoose.Types.ObjectId.isValid(bank_card_id)) {
                bankCardObjectId = new mongoose.Types.ObjectId(bank_card_id);
            } else {
                return res.status(400).json({ message: "Invalid bank_card_id" });
            }
        }

        console.log("route id", bankCardObjectId)

        let list_transaction = await transactionController.GetAllTransactionByCardId({
            page: Number(page),
            limit: Number(limit),
            bank_card_id: bankCardObjectId
        });
        CreateSuccessResponse(res, 200, list_transaction);
    } catch (e) {
        next(e)
    }
})

router.get("/recent", async function (req, res, next) {
    try {
        const { from, to, page, limit, bank_card_id } = req.query;

        let bankCardObjectId = null;
        if (bank_card_id) {
            if (mongoose.Types.ObjectId.isValid(bank_card_id)) {
                bankCardObjectId = new mongoose.Types.ObjectId(bank_card_id);
            } else {
                return res.status(400).json({ message: "Invalid bank_card_id" });
            }
        }

        // chỉ tạo biến khi có from/to
        const queryOptions = {
            page: Number(page) || 1,
            limit: Number(limit) || 20,
            bank_card_id: bankCardObjectId,
        };

        if (from) queryOptions.from = new Date(from);
        if (to) queryOptions.to = new Date(to);

        const result = await transactionController.GetRecentTransaction(queryOptions);

        CreateSuccessResponse(res, 200, result);
    } catch (e) {
        next(e);
    }
});

router.get("/detail/:id", async function (req, res, next) {
    try {
        const transaction_id = req.params.id;
        const transaction = await transactionController.GetTransationById(transaction_id);
        CreateSuccessResponse(res, 200, transaction);
    } catch (e) {
        next(e);
    }
});

module.exports = router;