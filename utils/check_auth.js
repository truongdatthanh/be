var userController = require('../controllers/users')
let jwt = require('jsonwebtoken')

module.exports = {
    check_authentication: async function (req, res, next) {
        let token;
        if (!req.headers || !req.headers.authorization) {
            token = req.signedCookies.token;
        } else {
            let authorizedtoken = req.headers.authorization;
            if (authorizedtoken.startsWith("Bearer")) {
                token = authorizedtoken.split(" ")[1];
                console.log("check token-", token);
            }
        }
        if (!token) {
            next(new Error("Bạn chưa đăng nhập!"));
        } else {
            try {
                let result = jwt.verify(token, process.env.SECRET_KEY_ACCESS_TOKEN);
                let user = await userController.GetUserByID(result.id);
                req.user = user;
                next();
            } catch (err) {
                if (err.name === "TokenExpiredError") {
                    next({ status: 401, message: "Token đã hết hạn" });
                } else {
                    next({ status: 401, message: "Token không hợp lệ" });
                }
            }
        }
    },

    check_authorization: function (requiredRole) {
        return function (req, res, next) {
            let userRole = req.user.role.name;
            if (!requiredRole.includes(userRole)) {
                next(new Error("Không có quyền truy cập"));
            } else {
                next()
            }
        }
    }
}