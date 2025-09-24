
var express = require('express');
var router = express.Router();
let userController = require('../controllers/users')
let { CreateSuccessResponse, CreateErrorResponse } = require('../utils/responseHandler')
let { check_authentication, check_authorization } = require('../utils/check_auth');
const constants = require('../utils/constants');


router.get('/', check_authentication, check_authorization(constants.MOD_PERMISSION), async function (req, res, next) {
  console.log(req.headers.authorization);
  let users = await userController.GetAllUser();
  CreateSuccessResponse(res, 200, users)
});

router.post('/', async function (req, res, next) {
  try {
    let body = req.body;
    let newUser = await userController.CreateAnUser(body.fullname, body.password, body.email, body.role);
    CreateSuccessResponse(res, 200, newUser)
  } catch (error) {
    CreateErrorResponse(res, 404, error.message)
  }
});


router.put('/edit', check_authentication, async function (req, res, next) {
  try {
    let body = req.body;
    const user_id = req.user._id;
    console.log("updated", user_id)
    let updatedResult = await userController.UpdateAnUser(user_id, body);
    CreateSuccessResponse(res, 200, updatedResult)
  } catch (error) {
    next(error)
  }
});

router.get("/:id", async function (req, res, next) {
  try {
    let user_id = req.params.id;
    const user = await userController.GetUserByID(user_id);
    CreateSuccessResponse(res, 200, user)
  } catch (error) {
    next(error)
  }
})

module.exports = router;
