let notificationSchema = require("../schemas/notification");
let userSchema = require("../schemas/user");
const { sendNotification } = require("../utils/firebase_notification");
const createError = require("http-errors");
const deviceSchema = require("../schemas/device");
const device = require("./device");

module.exports = {
    GetAllNotificationByUserId: async function ({ user_id, page, limit, mode }) {
        try {
            const safeLimit = Math.min(limit, 50);
            console.log("Mode", mode)
            const list_notification = await notificationSchema
                .find({ user_id: user_id, type: mode })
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
            const user = await userSchema.findById(userId);

            if (!user) throw createError(404, 'Không tìm thấy tài khoản');

            const notification = await notificationSchema({
                user_id: userId,
                title: title,
                content: content,
                type: type,
                status: "unread",
                transactionId: transactionId ? transactionId : null,
                date: new Date(),
            });

            const saveNotification = await notification.save();

            //join bảng notification de cho data chuan hơn
            const populatedNotification = await saveNotification.populate("transactionId");

            if (io) {
                console.log("🚀 Emit to user:", userId);
                const parseStringUserId = userId.toString();
                io.to(parseStringUserId).emit("notification:new", populatedNotification);
            }

            let deviceOf_user = await deviceSchema.findOne({ user_id: user._id });
            if (deviceOf_user.fcm_token)
                await sendNotification(deviceOf_user.fcm_token, content, title);
            return saveNotification;
        } catch (e) {
            throw e;
        }
    },

    putMarkAllRead: async function (user_id) {
        return await notificationSchema.updateMany({ user_id: user_id, status: "unread" }, { $set: { status: "read" } });
    },

    PutMarkAsRead: async function (id) {
        return await notificationSchema.findByIdAndUpdate(id, { status: "read" }
            , {
                new: true
            }
        );
    },

    GetHasUnread: async function (user_id) {
        try {
            const exits = await notificationSchema.exists({ user_id: user_id, status: "unread" });
            return !!exits;
        } catch (e) {
            throw e;
        }
    },

    DeleteNotification: async function (ids) {
        return await notificationSchema.deleteMany({ _id: { $in: ids } });
    },
}