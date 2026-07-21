const express = require("express");
const Todo = require("../models/Todo");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all Todo routes
router.use(protect);

// CREATE Todo
router.post("/", async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    const todo = await Todo.create({
      title,
      description,
      priority,
      owner: req.userId,
    });

    res.status(201).json(todo);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// GET all Todos of logged-in user
router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find({
      owner: req.userId,
    });

    res.status(200).json(todos);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET one Todo
router.get("/:id", async (req, res) => {
  try {
    const todo = await Todo.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE Todo
router.put("/:id", async (req, res) => {
  try {
    const { title, description, completed, priority } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (completed !== undefined) updates.completed = completed;
    if (priority !== undefined) updates.priority = priority;

    const todo = await Todo.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.userId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE Todo
router.delete("/:id", async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    res.status(200).json({
      message: "Todo deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;