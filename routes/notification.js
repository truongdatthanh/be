let notificationController = require("../controllers/notification");
var express = require('express');
const { CreateSuccessResponse } = require("../utils/responseHandler");
const { check_authentication } = require("../utils/check_auth");
var router = express.Router();

router.get("/", check_authentication, async function (req, res, next) {
    try {
        const { page, limit, mode } = req.query
        const user_id = req.user._id;
        console.log(mode);

        const queryOptions = {
            page: Number(page) || 1,
            limit: Number(limit) || 20,
            user_id: user_id,
            mode: mode
        };
        
        const notification = await notificationController.GetAllNotificationByUserId(queryOptions);
        console.log("notification", notification)
        CreateSuccessResponse(res, 200, notification)
    } catch (e) {
        next(e)
    }
})

router.post("/add", async function (req, res, next) {
    try {
        const body = req.body;
        const io = req.app.get("io");
        const user_id = body.user_id;
        const title = body.title;
        const content = body.content;
        const type = body.type;
        const newNotification = await notificationController.CreateNotification({
            userId: user_id,
            title: title,
            content: content,
            type: type,
            io: io
        });
        CreateSuccessResponse(res, 200, newNotification)
    } catch (e) {
        next(e)
    }
})

router.get("/has-unread", check_authentication, async function (req, res, next) {
    try {
        const user_id = req.user._id;
        const hasUnread = await notificationController.GetHasUnread(user_id);
        CreateSuccessResponse(res, 200, hasUnread)
    } catch (e) {
        next(e);
    }
});

router.put("/mark-all-read", check_authentication, async function (req, res, next) {
    try {
        const user_id = req.user._id;
        const markAllRead = await notificationController.putMarkAllRead(user_id);
        CreateSuccessResponse(res, 200, markAllRead)
    } catch (e) {
        next(e);
    }
});

router.delete("/delete", async function (req, res, next) {
    try {
        const ids = req.body;
        const deleteNotify = await notificationController.DeleteNotification(ids);
        CreateSuccessResponse(res, 200, deleteNotify)
    } catch (e) {
        next(e)
    }
});

router.put("/:id/read", async function (req, res, next) {
    try {
        const _id = req.params.id;
        const updatedStatus = await notificationController.PutMarkAsRead(_id);
        console.log(_id);
        CreateSuccessResponse(res, 200, updatedStatus)
    } catch (e) {
        next(e);
    }
});





module.exports = router;