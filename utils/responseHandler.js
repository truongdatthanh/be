module.exports = {
    CreateSuccessResponse: function (res, status, data) {
        res.status(status).send({
            success: true,
            data: data,
            status: status
        });
    }, CreateErrorResponse: function (res, status, message) {
        res.status(status).send({
            success: false,
            message: message,
            status: status
        });
    },
    CreateCookieResponse: function (res, key, value, exp) {
        res.cookie(key, value, {
            httpOnly: true,
            expires: new Date(exp),
            signed: true,
        });
    }

}