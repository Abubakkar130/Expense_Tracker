const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const Expense = require("../models/Expense");

const router = express.Router();

// All expense endpoints require a valid login token.
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    if (!title || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !category || !date) {
      return res.status(400).json({ message: "Please provide valid expense details." });
    }
    const expense = await Expense.create({
      title: title.trim(),
      amount: Number(amount),
      category,
      date,
      user: req.user.id
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!expense) return res.status(404).json({ message: "Expense not found." });
    res.json({ message: "Expense deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
