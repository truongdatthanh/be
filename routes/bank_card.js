var express = require('express');
var router = express.Router();
var bankCardController = require("../controllers/bank_card")
let { CreateSuccessResponse } = require('../utils/responseHandler');
const { check_authentication } = require('../utils/check_auth');


router.get("/", check_authentication, async function (req, res, next) {
    try {
        const user_id = req.user._id;
        let list_card = await bankCardController.GetAllCardByUserID(user_id);
        CreateSuccessResponse(res, 200, list_card)
    } catch (e) {
        next(e)
    }
});

router.get("/all", check_authentication, async function (req, res, next) {
    try {
        const user_id = req.user._id;
        let list_card = await bankCardController.GetAllCards(user_id);
        CreateSuccessResponse(res, 200, list_card)
    } catch (e) {
        next(e)
    }
});


router.post("/add", check_authentication, async function (req, res, next) {
    try {
        const email = req.user.email;
        const body = req.body;
        const data = { email, body }
        let newCard = await bankCardController.AddCard(data);
        CreateSuccessResponse(res, 200, newCard)
    } catch (e) {
        next(e)
    }
});

router.get("/search", check_authentication, async (req, res, next) => {
    try {
        const { card_number } = req.query;
        const user_id = req.user._id;
        console.log("card_number", card_number)

        if (!card_number) {
            return CreateErrorResponse(res, 400, "card_number is required");
        }

        const cards = await bankCardController.FindCardByCardNumber({ card_number, user_id });
        CreateSuccessResponse(res, 200, cards);
    } catch (err) {
        next(err);
    }
});

router.get("/:id", check_authentication, async function (req, res, next) {
    try {
        const body = req.params.id;
        const result = await bankCardController.GetDetailsCard(body);
        CreateSuccessResponse(res, 200, result);
    } catch (e) {
        next(e);
    }
});



router.put('/delete', check_authentication, async function (req, res, next) {
    try {
        const card_number = req.body.card_number
        let delete_card = await bankCardController.DeleteCard(card_number, req.user._id);
        CreateSuccessResponse(res, 200, delete_card)
    } catch (e) {
        next(e);
    }
});

module.exports = router;