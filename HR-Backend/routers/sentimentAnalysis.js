const express = require("express");
const {
  getAllSentimentAnalysis,
} = require("../controllers/sentimentAnalyseController");
const router = express.Router();

// api/sentimentAnalysis
router.get("/", getAllSentimentAnalysis);
module.exports = router;
