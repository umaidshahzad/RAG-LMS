const express = require("express");
const router = express.Router();

const { 
    generateSummary, 
    generateMCQs, 
    generateFlashcards 
} = require("../controllers/studyController");
const { generateLectureSlides } = require("../controllers/lectureController"); 
const { auth } = require("../middlewares/verify");

router.post("/slides", auth, generateLectureSlides);


router.post("/summary", auth, generateSummary);
router.post("/mcqs", auth, generateMCQs);
router.post("/flashcards", auth, generateFlashcards);

module.exports = router;