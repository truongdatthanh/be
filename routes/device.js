let deviceController = require("../controllers/device");
var express = require('express');
const { check_authentication } = require("../utils/check_auth");
const { CreateSuccessResponse } = require("../utils/responseHandler");
var router = express.Router();


router.put("/update", check_authentication, async function (req, res, next) {
    let user_id = req.user._id;
    let { deviceId, fcm_token } = req.body;
    console.log("body device", deviceId, user_id, fcm_token);
    let device = await deviceController.UpsertDevice(user_id, deviceId, fcm_token);
    CreateSuccessResponse(res, 200, device)
})


module.exports = router;