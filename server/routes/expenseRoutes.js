// ==========================================
// expenseRoutes.js
// Add, list, edit and delete expenses.
// Every route is protected: the user must be logged in,
// and each user can only see and change their own expenses.
// ==========================================

const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// The guard runs before every route in this file
router.use(protect);

// Only these fields can be changed when editing an expense
const EDITABLE_FIELDS = ["title", "amount", "category", "date"];

// ------------------------------------------
// POST /api/expenses
// Add a new expense.
// The user sends: title, amount, category (optional), date (optional)
// ------------------------------------------
router.post("/", async (req, res) => {
  try {
    const { title, amount, category, date } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      amount === undefined ||
      amount === null ||
      amount === ""
    ) {
      return res.status(400).json({ message: "Title and amount are required" });
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount < 0.01) {
      return res.status(400).json({ message: "Amount must be at least 0.01" });
    }

    // req.userId was set by the guard, so the expense belongs to this user
    const expense = await Expense.create({
      user: req.userId,
      title: title.trim(),
      amount: numericAmount,
      category,
      date: date || undefined,
    });

    res.status(201).json(expense);
  } catch (error) {
    // Schema rules broken (wrong category, amount below 0.01, and so on)
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Add expense error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------------------------------
// GET /api/expenses
// List all expenses of the logged-in user, newest first.
// ------------------------------------------
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.userId }).sort({
      date: -1,
    });
    res.json(expenses);
  } catch (error) {
    console.error("List expenses error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------------------------------
// PUT /api/expenses/:id
// Edit one expense. Send only the fields you want to change.
// ------------------------------------------
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Expense not found" });
    }

    // Collect only the allowed fields that were actually sent
    const body = req.body || {};
    const updates = {};
    EDITABLE_FIELDS.forEach((field) => {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    });

    if (updates.title !== undefined) {
      if (typeof updates.title !== "string" || !updates.title.trim()) {
        return res.status(400).json({ message: "Title is required" });
      }
      updates.title = updates.title.trim();
    }

    if (updates.amount !== undefined) {
      const numericAmount = Number(updates.amount);
      if (Number.isNaN(numericAmount) || numericAmount < 0.01) {
        return res
          .status(400)
          .json({ message: "Amount must be at least 0.01" });
      }
      updates.amount = numericAmount;
    }

    if (updates.date === "") {
      return res.status(400).json({ message: "Date is required" });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    // Match the id AND the owner, so users cannot edit other people's expenses
    const expense = await Expense.findOneAndUpdate(
      { _id: id, user: req.userId },
      updates,
      { new: true, runValidators: true },
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Edit expense error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------------------------------
// DELETE /api/expenses/:id
// Delete one expense.
// ------------------------------------------
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const expense = await Expense.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted" });
  } catch (error) {
    console.error("Delete expense error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------------------------------
// DELETE /api/expenses
// Delete many expenses at once.
// The user sends: { "ids": ["id1", "id2", ...] }
// ------------------------------------------
router.delete("/", async (req, res) => {
  try {
    const { ids } = req.body || {};

    // Check 1: we need a list with at least one id
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "Send a list of expense ids" });
    }

    // Keep only valid ids, so one bad id cannot break the whole request
    const validIds = ids.filter((id) => mongoose.isValidObjectId(id));
    if (validIds.length === 0) {
      return res.status(400).json({ message: "No valid expense ids" });
    }

    // Match the ids AND the owner, so users cannot delete other people's expenses
    const result = await Expense.deleteMany({
      _id: { $in: validIds },
      user: req.userId,
    });

    res.json({
      message: "Expenses deleted",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Bulk delete error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
