var express = require('express');
var router = express.Router();
var userController = require('../controllers/users')
let { CreateSuccessResponse, CreateCookieResponse, CreateErrorResponse } = require('../utils/responseHandler')
let jwt = require('jsonwebtoken')
let { check_authentication } = require('../utils/check_auth')
let mailer = require('../utils/mailer');
const redis = require('../config/redis');
const deviceController = require("../controllers/device");
const userSchema = require("../schemas/user")

router.post('/signup', async function (req, res, next) {
    try {
        const { fullname, email, password } = req.body;
        let newUser = await userController.CreateAnUser(fullname, password, email, 'user')

        let token = jwt.sign(
            {
                id: newUser._id,
                email: newUser.email,
                role: newUser.role,
            },
            process.env.SECRET_KEY_ACCESS_TOKEN,
            { expiresIn: "5m" }
        );

        let refresh_token = jwt.sign(
            {
                id: newUser._id,
            },
            process.env.SECRET_KEY_REFRESH_TOKEN,
            { expiresIn: "7d" }
        );

        CreateSuccessResponse(res, 200, { token, refresh_token });
    } catch (error) {
        next(error)
    }
});

router.post('/login', async function (req, res, next) {
    try {
        const { email, password, deviceId } = req.body;
        console.log(deviceId);
        let user = await userController.CheckLogin(email, password);
        const device = await deviceController.UpsertDevice(user._id, deviceId);
        let token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role,
            },
            process.env.SECRET_KEY_ACCESS_TOKEN,
            { expiresIn: "1h" }
        );

        let refresh_token = jwt.sign(
            {
                id: user._id,
            },
            process.env.SECRET_KEY_REFRESH_TOKEN,
            { expiresIn: "7d" }
        );

        CreateSuccessResponse(res, 200, { token, refresh_token, device });
    } catch (error) {
        next(error);
    }
});

router.post('/refresh-token', async function (req, res, next) {
    try {
        console.log("Token được refresh")
        let refresh_token = req.body.refreshToken;
        if (!refresh_token) CreateErrorResponse(res, 404, "Không tìm thấy refreshToken");
        jwt.verify(refresh_token, process.env.SECRET_KEY_REFRESH_TOKEN, (error, decoded) => {
            if (error) CreateErrorResponse(res, 403, "Refresh Token không hợp lệ");
            const new_token = jwt.sign({
                id: decoded.id
            },
                process.env.SECRET_KEY_ACCESS_TOKEN,
                { expiresIn: "1h" }
            );
            CreateSuccessResponse(res, 200, new_token);
        });
    } catch (e) {
        next(e);
    }
})

router.get('/logout', function (req, res, next) {
    CreateCookieResponse(res, 'token', "", Date.now());
})

router.get('/me', check_authentication, function (req, res, next) {
    CreateSuccessResponse(res, 200, req.user)
})

router.post('/change-password', check_authentication,
    function (req, res, next) {
        try {
            let oldpassword = req.body.oldpassword;
            let newpassword = req.body.newpassword;
            let result = userController.Change_Password(req.user, oldpassword, newpassword)
            CreateSuccessResponse(res, 200, result)
        } catch (error) {
            next(error)
        }
    })


router.post("/send-otp", async function (req, res, next) {
    try {
        const { email, type } = req.body;
        const sendOtp = await userController.SendOtp(email, type);
        CreateSuccessResponse(res, 200, sendOtp);
    } catch (e) {
        next(e)
    }
});

router.post("/resend-otp", async function (req, res, next) {
    try {
        const { email, type } = req.body;
        const resendOtp = await userController.ResendOTP(email, type);
        CreateSuccessResponse(res, 200, resendOtp);
    } catch (e) {
        next(e)
    }
});

router.post("/verify-otp", async function (req, res, next) {
    try {
        const { otp, email, type } = req.body;
        const verifyOtp = await userController.VerifyOtp(email, otp, type);
        CreateSuccessResponse(res, 200, verifyOtp)
    } catch (e) {
        next(e);
    }
})

router.post('/reset-password', async function (req, res, next) {
    try {
        console.log("body resetPassword:", req.body)
        const { token, password, email } = req.body
        const resetPassword = await userController.ChangeForgotPassword(token, password, email);
        CreateSuccessResponse(res, 200, resetPassword)
    } catch (error) {
        next(error)
    }
});





module.exports = router;
