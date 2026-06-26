const express = require("express");
const router = express.Router();

const { askQuestion,getChatHistory } = require("../controllers/chatController");
const { auth } = require("../middlewares/verify");

router.post("/ask", auth, askQuestion);
router.get("/history/:documentId", auth, getChatHistory); 
module.exports = router;