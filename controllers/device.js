let deviceSchema = require("../schemas/device")


module.exports = {
    UpsertDevice: async function (user_id, deviceId, fcm_token) {
        console.log("user_id", user_id);
        console.log("deviceId", deviceId);
        console.log("fcm_token", fcm_token);

        // build object động để chỉ set field nào thực sự được truyền vào
        const updateFields = {
            lastLoginAt: new Date(),
        };

        if (fcm_token !== undefined) updateFields.fcm_token = fcm_token; // cho phép ""
        if (user_id !== undefined) updateFields.user_id = user_id;

        let device = await deviceSchema.findOneAndUpdate(
            { deviceId },
            {
                $set: updateFields,
                $setOnInsert: { isActive: true },
            },
            {
                new: true,
                upsert: true,
            }
        );

        return device;
    },
}   