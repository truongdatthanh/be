const admin = require("firebase-admin");
const serviceAccount = require("../firebase-services.json");

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

async function sendNotification(fcmToken, amount) {
    const message = {
        token: fcmToken,
        notification: {
            title: "Giao dịch mới",
            body: `Bạn vừa nhận ${amount} VND`,
        },
        android: {
            notification: {
                channelId: "default",
            },
        },
        data: {
            type: "transaction",
            amount: String(amount),
        },
    };


    await admin.messaging().send(message);
    console.log("Notification sent!");
}

module.exports = { sendNotification };

