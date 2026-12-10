const express = require("express");
const Message = require("../models/Message");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(50);
  res.json(messages.reverse());
});

module.exports = router;