let notificationSchema = require("../schemas/notification");
let userSchema = require("../schemas/user");
const { sendNotification } = require("../utils/firebase_notification");
const createError = require("http-errors");

module.exports = {
    GetAllNotificationByUserId: async function ({ user_id, page, limit }) {
        try {
            const safeLimit = Math.min(limit, 50);

            const list_notification = await notificationSchema
                .find({ user_id: user_id })
                .sort({ date: -1 })
                .skip((page - 1) * safeLimit)
                .limit(safeLimit)
                .populate("transactionId");

            const total = await notificationSchema.countDocuments({ user_id });

            return {
                data: list_notification || [],
                pagination: {
                    total,
                    page,
                    limit: safeLimit,
                    totalPages: Math.ceil(total / safeLimit),
                    hasNextPage: page < Math.ceil(total / safeLimit)
                }
            };
        } catch (e) {
            throw e;
        }
    },

    CreateNotification: async function ({ userId, title, content, type, transactionId, io }) {
        try {
            console.log()
            const user = await userSchema.findById(userId);

            if (!user) throw createError(404, 'Không tìm thấy tài khoản');

            const notification = await notificationSchema({
                user_id: userId,
                title: title,
                content: content,
                type: type,
                status: "unread",
                transactionId: transactionId,
                date: new Date(),
            });

            const saveNotification = await notification.save();

            //join bảng notification de cho data chuan hơn
            const populatedNotification = await saveNotification.populate("transactionId");

            if (io) {
                io.emit("notification:new", populatedNotification);
            }

            if (user.fcm_token)
                await sendNotification(user.fcm_token, content, title);
            return saveNotification;
        } catch (e) {
            throw e;
        }
    },


    PutMaskAsRead: async function (id) {
        return await notificationSchema.findByIdAndUpdate(id, { status: "read" }
            , {
                new: true
            }
        );
    },

    GetHasUnread: async function (user_id) {
        try {
            const exits = await notificationSchema.exists({ user_id: user_id, status: "unread" });
            return exits;
        } catch (e) {
            throw e;
        }
    }
}