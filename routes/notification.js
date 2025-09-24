let notificationController = require("../controllers/notification");
var express = require('express');
const { CreateSuccessResponse } = require("../utils/responseHandler");
const { check_authentication } = require("../utils/check_auth");
var router = express.Router();

router.get("/", check_authentication, async function (req, res, next) {
    try {
        const { page, limit } = req.query
        const user_id = req.user._id;
        const queryOptions = {
            page: Number(page) || 1,
            limit: Number(limit) || 20,
            user_id: user_id,
        };
        const notification = await notificationController.GetAllNotificationByUserId(queryOptions);
        CreateSuccessResponse(res, 200, notification)
    } catch (e) {
        next(e)
    }
})

router.get("/has-unread", check_authentication, async function (req, res, next) {
    try {
        const user_id = req.user._id;
        const hasUnread = await notificationController.GetHasUnread(user_id);
        CreateSuccessResponse(res, 200, { hasUnread: !!hasUnread })
    } catch (e) {
        next(e);
    }
})

router.put("/mask-as-read/:id", async function (req, res, next) {
    try {
        const _id = req.params.id;
        const updatedStatus = await notificationController.PutMaskAsRead(_id);
        console.log(_id);
        CreateSuccessResponse(res, 200, updatedStatus)
    } catch (e) {
        next(e);
    }
})



module.exports = router;