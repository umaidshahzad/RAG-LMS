const express = require("express");
const router = express.Router();

const { SignUp } = require("../auth/register");
const { LogIn } = require("../auth/login");
const { LogOut } = require("../auth/logout");

router.post("/register", SignUp);
router.post("/login", LogIn);
router.post("/logout",LogOut)

module.exports = router;