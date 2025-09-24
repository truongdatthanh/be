var express = require('express');
var router = express.Router();
var userController = require('../controllers/users')
let { CreateSuccessResponse, CreateCookieResponse, CreateErrorResponse } = require('../utils/responseHandler')
let jwt = require('jsonwebtoken')
let { check_authentication } = require('../utils/check_auth')
let crypto = require('crypto')
let mailer = require('../utils/mailer');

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
        const { email, password } = req.body;
        let user = await userController.CheckLogin(email, password);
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

        CreateSuccessResponse(res, 200, { token, refresh_token });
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

router.post('/forgotpassword', async function (req, res, next) {
    try {
        let email = req.body.email;
        console.log("body**", req.body)
        console.log("email", email)
        let user = await userController.GetUserByEmail(email);
        console.log(user)
        user.resetPasswordToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordTokenExp = (new Date(Date.now() + 10 * 60 * 1000));
        await user.save();
        let url = 'http://localhost:3000/auth/resetpassword/' + user.resetPasswordToken;
        await mailer.sendMailForgotPassword(user.email, url);
        CreateSuccessResponse(res, 200, url)
    } catch (error) {
        next(error)
    }
})

router.post('/resetpassword/:token', async function (req, res, next) {
    try {
        let token = req.params.token;
        let password = req.body.password;
        let user = await userController.GetUserByToken(token);
        user.password = password;
        user.resetPasswordToken = null;
        user.resetPasswordTokenExp = null;
        await user.save();
        CreateSuccessResponse(res, 200, user)
    } catch (error) {
        next(error)
    }
})



module.exports = router;
