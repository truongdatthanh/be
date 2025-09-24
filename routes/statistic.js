const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const { getStatistics } = require("../services/statistic");
const { CreateSuccessResponse } = require("../utils/responseHandler");

router.get("/", async (req, res) => {
    try {
        const { cardId, filter , offset} = req.query;
        if (!cardId || !filter) {
            return res.status(400).json({ message: "cardId và filter là bắt buộc" });
        }

        let bankCardObjectId = null;
        if (cardId) {
            if (mongoose.Types.ObjectId.isValid(cardId)) {
                bankCardObjectId = new mongoose.Types.ObjectId(cardId);
            } else {
                return res.status(400).json({ message: "Invalid bank_card_id" });
            }
        }

        const data = await getStatistics(bankCardObjectId, filter, offset);
        CreateSuccessResponse(res, 200, data)
    } catch (err) {
        console.error("Error getStatistics:", err);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
