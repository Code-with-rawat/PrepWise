const express = require("express");
const { Router } = express;
const { GetMe, UserResgistration, Userlogin, Userlogout, refreshAccessToken } = require("../Controllers/auth.controller.js");
const authMiddleware = require("../middleware/auth.middleware.js");

const router = Router();

router.post('/register', UserResgistration);
router.post('/login',Userlogin);
router.post('/refresh', refreshAccessToken);
router.post('/logout', Userlogout);
router.get('/get-me', authMiddleware, GetMe);

module.exports = router;
